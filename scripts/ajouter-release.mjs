import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import allowedHosts from '../config/allowed-hosts.json' with { type: 'json' };

const { downloadHosts } = allowedHosts;

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

const PLATFORMS = ['android', 'windows', 'macos', 'linux', 'ios'];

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
  const platforms = [...manifest.platforms];
  const index = platforms.findIndex((entry) => entry.platform === update.platform);
  const previous = index >= 0 ? platforms[index] : {};
  const entry = {
    ...previous,
    platform: update.platform,
    status: 'available',
    version: update.version,
    releaseDate: update.releaseDate ?? now.toISOString().slice(0, 10),
    url: update.url,
    ...(update.fileName ? { fileName: update.fileName } : {}),
    ...(update.fileSize ? { fileSize: update.fileSize } : {}),
    ...(update.checksum ? { checksum: `sha256:${update.checksum}` } : {}),
    ...(update.architecture ? { architecture: update.architecture } : {}),
    ...(update.minOsVersion ? { minOsVersion: update.minOsVersion } : {}),
  };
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
      date: { type: 'string' },
      arch: { type: 'string' },
      'min-os': { type: 'string' },
      manifest: { type: 'string', default: 'public/releases.json' },
    },
  });
  if (!values.platform || !values.version || !values.url) {
    throw new Error(
      'Usage : npm run release:add -- --platform android --version 1.0.2 --url https://… [--file ./app.apk] [--arch universal] [--min-os "Android 9"] [--date 2026-10-20]',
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
  };
  if (values.file) {
    update.fileName = basename(values.file);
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
