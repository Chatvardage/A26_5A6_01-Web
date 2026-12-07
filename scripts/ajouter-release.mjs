import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import allowedHosts from '../config/allowed-hosts.json' with { type: 'json' };

const { downloadHosts, ownHosts, fileExtensions } = allowedHosts;

const hasAllowedExtension = (platform, name) =>
  (fileExtensions[platform] ?? []).some((extension) => name.toLowerCase().endsWith(extension));

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

const PLATFORMS = ['android', 'windows', 'macos', 'linux', 'ios'];

const STORE_CHANNELS = {
  'testflight.apple.com': 'testflight',
  'apps.apple.com': 'appstore',
  'play.google.com': 'playstore',
};

export function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function formatOf(url) {
  const { hostname, pathname } = new URL(url);
  if (!ownHosts.includes(hostname)) return STORE_CHANNELS[hostname] ?? 'boutique';
  return pathname.slice(pathname.lastIndexOf('.') + 1).toLowerCase();
}

export async function sha256File(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

export function applyRelease(manifest, update, now = new Date()) {
  if (!PLATFORMS.includes(update.platform)) {
    throw new Error(`Plateforme inconnue : ${update.platform}`);
  }
  if (!SEMVER.test(update.version ?? '')) {
    throw new Error('Version invalide (SemVer attendu, ex. 1.0.2)');
  }
  if (update.releaseDate !== undefined && !isValidDate(update.releaseDate)) {
    throw new Error(`--date invalide : ${update.releaseDate} (format AAAA-MM-JJ, date réelle)`);
  }
  let url;
  try {
    url = new URL(update.url);
  } catch {
    throw new Error('--url invalide');
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) {
    throw new Error('--url doit être une adresse HTTPS sans identifiants ni port');
  }
  if (!downloadHosts.includes(url.hostname)) {
    throw new Error(`Hôte non autorisé : ${url.hostname} (voir config/allowed-hosts.json)`);
  }
  if (update.fileName !== undefined) {
    if (!/^[A-Za-z0-9._-]+$/.test(update.fileName)) {
      throw new Error(`Nom de fichier invalide : ${update.fileName}`);
    }
    if (!hasAllowedExtension(update.platform, update.fileName)) {
      throw new Error(
        `Extension non autorisée pour ${update.platform} : ${update.fileName} (attendu : ${(fileExtensions[update.platform] ?? []).join(', ') || 'aucune'})`,
      );
    }
  }
  if (ownHosts.includes(url.hostname) && !hasAllowedExtension(update.platform, url.pathname)) {
    throw new Error(
      `L'URL doit se terminer par ${(fileExtensions[update.platform] ?? []).join(' ou ') || 'aucun fichier direct'} pour ${update.platform}`,
    );
  }
  const platforms = [...manifest.platforms];
  const index = platforms.findIndex((entry) => entry.platform === update.platform);
  const previous = index >= 0 ? platforms[index] : {};
  const format = formatOf(update.url);
  const formatChanged = previous.installFormat !== undefined && previous.installFormat !== format;
  if (formatChanged && !update.installSteps?.length) {
    throw new Error(
      `Le format de ${update.platform} change (${previous.installFormat} → ${format}) : les instructions d'installation actuelles ne correspondent plus. Fournir --install-step (une fois par étape) et, si besoin, --restriction ou --no-restrictions.`,
    );
  }
  const installSteps = update.installSteps?.length ? update.installSteps : previous.installSteps;
  if (!installSteps?.length) {
    throw new Error(
      `Aucune instruction d'installation pour ${update.platform} : fournir --install-step.`,
    );
  }
  const restrictions =
    update.restrictions !== undefined
      ? update.restrictions
      : formatChanged
        ? []
        : (previous.restrictions ?? []);
  const entry = {
    ...previous,
    platform: update.platform,
    status: 'available',
    version: update.version,
    releaseDate: update.releaseDate ?? now.toISOString().slice(0, 10),
    url: update.url,
    installFormat: format,
    installSteps,
    restrictions,
    ...(update.fileName ? { fileName: update.fileName } : {}),
    ...(update.fileSize ? { fileSize: update.fileSize } : {}),
    ...(update.checksum ? { checksum: `sha256:${update.checksum}` } : {}),
    ...(update.architecture ? { architecture: update.architecture } : {}),
    ...(update.minOsVersion ? { minOsVersion: update.minOsVersion } : {}),
  };
  for (const stale of ['fileName', 'fileSize', 'checksum']) {
    if (!(stale in update) || !update[stale]) delete entry[stale];
  }
  if (index >= 0) platforms[index] = entry;
  else platforms.push(entry);
  return { ...manifest, updatedAt: now.toISOString(), platforms };
}

async function main() {
  const { values } = parseArgs({
    options: {
      platform: { type: 'string' },
      version: { type: 'string' },
      url: { type: 'string' },
      file: { type: 'string' },
      'file-name': { type: 'string' },
      date: { type: 'string' },
      arch: { type: 'string' },
      'min-os': { type: 'string' },
      'install-step': { type: 'string', multiple: true },
      restriction: { type: 'string', multiple: true },
      'no-restrictions': { type: 'boolean' },
      manifest: { type: 'string', default: 'public/releases.json' },
    },
  });
  if (!values.platform || !values.version || !values.url) {
    throw new Error(
      'Usage : npm run release:add -- --platform android --version 1.0.2 --url https://… [--file ./app.apk [--file-name app.apk]] [--arch universal] [--min-os "Android 9"] [--date 2026-10-20] [--install-step "…" …] [--restriction "…" …] [--no-restrictions]',
    );
  }
  const manifest = JSON.parse(await readFile(values.manifest, 'utf8'));
  const update = {
    platform: values.platform,
    version: values.version,
    url: values.url,
    releaseDate: values.date,
    architecture: values.arch,
    minOsVersion: values['min-os'],
    installSteps: values['install-step'],
    restrictions: values['no-restrictions'] ? [] : values.restriction,
  };
  if (values.file) {
    update.fileName = values['file-name'] ?? basename(values.file);
    update.fileSize = (await stat(values.file)).size;
    update.checksum = await sha256File(values.file);
  }
  const next = applyRelease(manifest, update);
  await writeFile(values.manifest, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`${values.platform} ${values.version} : manifeste mis à jour.`);
  if (update.checksum) console.log(`sha256:${update.checksum}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
