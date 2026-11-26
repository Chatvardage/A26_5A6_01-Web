import allowedHosts from '../../config/allowed-hosts.json';
import { PLATFORMS, type Manifest, type Platform, type Release } from '../types/release';

const { ownHosts, fileExtensions } = allowedHosts;

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const CHECKSUM = /^sha256:[0-9a-f]{64}$/i;

type Raw = Record<string, unknown>;

const isRecord = (value: unknown): value is Raw =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPlatform = (value: unknown): value is Platform =>
  typeof value === 'string' && (PLATFORMS as readonly string[]).includes(value);

const isAllowedUrl = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.username === '' &&
      url.password === '' &&
      url.port === '' &&
      allowedHosts.downloadHosts.includes(url.hostname)
    );
  } catch {
    return false;
  }
};

const isIsoDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) && !Number.isNaN(Date.parse(value));

const stringList = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    : [];

const optionalString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;

const hasAllowedExtension = (platform: Platform, name: string): boolean =>
  (fileExtensions[platform] ?? []).some((extension) => name.toLowerCase().endsWith(extension));

const isOwnDirectFile = (platform: Platform, url: unknown): boolean => {
  try {
    const parsed = new URL(String(url));
    return ownHosts.includes(parsed.hostname) && !hasAllowedExtension(platform, parsed.pathname);
  } catch {
    return false;
  }
};

function checkAvailable(entry: Raw, platform: Platform): string[] {
  const problems: string[] = [];
  if (typeof entry.version !== 'string' || !SEMVER.test(entry.version)) {
    problems.push('version invalide');
  }
  if (!isIsoDate(entry.releaseDate)) problems.push('releaseDate invalide');
  if (!isAllowedUrl(entry.url)) problems.push('url absente, non HTTPS ou hôte non autorisé');
  if (isOwnDirectFile(platform, entry.url)) problems.push('extension du fichier non autorisée');
  if (
    entry.fileName !== undefined &&
    !(typeof entry.fileName === 'string' && hasAllowedExtension(platform, entry.fileName))
  ) {
    problems.push('fileName invalide ou extension non autorisée');
  }
  if (entry.fileSize !== undefined && !(typeof entry.fileSize === 'number' && entry.fileSize > 0)) {
    problems.push('fileSize invalide');
  }
  if (
    entry.checksum !== undefined &&
    !(typeof entry.checksum === 'string' && CHECKSUM.test(entry.checksum))
  ) {
    problems.push('checksum invalide');
  }
  if (stringList(entry.installSteps).length === 0) problems.push('installSteps manquantes');
  return problems;
}

function parseEntry(entry: unknown, issues: string[]): Release | null {
  if (!isRecord(entry) || !isPlatform(entry.platform)) {
    issues.push('entrée ignorée : plateforme inconnue');
    return null;
  }
  const { platform } = entry;
  const base = {
    platform,
    architecture: optionalString(entry.architecture),
    minOsVersion: optionalString(entry.minOsVersion),
    installSteps: stringList(entry.installSteps),
    restrictions: stringList(entry.restrictions),
  };

  if (entry.status !== 'available') {
    if (entry.status !== 'coming_soon') issues.push(`${platform} : statut inconnu`);
    return { ...base, status: 'coming_soon' };
  }

  const problems = checkAvailable(entry, platform);
  if (problems.length > 0) {
    issues.push(`${platform} : ${problems.join(', ')}`);
    return { ...base, status: 'coming_soon' };
  }

  return {
    ...base,
    status: 'available',
    version: entry.version as string,
    releaseDate: entry.releaseDate as string,
    url: entry.url as string,
    fileName: optionalString(entry.fileName),
    fileSize: typeof entry.fileSize === 'number' ? entry.fileSize : undefined,
    checksum: optionalString(entry.checksum),
  };
}

export function parseManifest(raw: unknown): Manifest {
  const issues: string[] = [];
  if (!isRecord(raw) || !Array.isArray(raw.platforms)) {
    return { releases: [], issues: ['manifeste illisible'] };
  }
  const seen = new Set<Platform>();
  const releases: Release[] = [];
  for (const entry of raw.platforms) {
    const release = parseEntry(entry, issues);
    if (!release) continue;
    if (seen.has(release.platform)) {
      issues.push(`${release.platform} : doublon ignoré`);
      continue;
    }
    seen.add(release.platform);
    releases.push(release);
  }
  const order = (platform: Platform) => PLATFORMS.indexOf(platform);
  releases.sort((a, b) => order(a.platform) - order(b.platform));
  return { updatedAt: optionalString(raw.updatedAt), releases, issues };
}
