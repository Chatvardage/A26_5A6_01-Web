import type { AvailableRelease, Platform, Release } from '../types/release';

export const PLATFORM_LABELS: Record<Platform, string> = {
  android: 'Android',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  ios: 'iOS',
};

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('fr-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatSize(bytes: number): string {
  const units = ['o', 'Ko', 'Mo', 'Go'];
  let value = bytes;
  let index = 0;
  while (value >= 1000 && index < units.length - 1) {
    value /= 1000;
    index += 1;
  }
  const rounded = index === 0 ? String(value) : value.toFixed(value >= 100 ? 0 : 1);
  return `${rounded.replace('.', ',')} ${units[index]}`;
}

export function downloadLabel(release: AvailableRelease): string {
  const target = PLATFORM_LABELS[release.platform];
  const arch = release.architecture ? ` (${release.architecture})` : '';
  return `Télécharger Chatvardage ${release.version} pour ${target}${arch}`;
}

export function versionDownloadLabel(release: AvailableRelease): string {
  return `Télécharger la version ${release.version}`;
}

export function versionDownloadName(release: AvailableRelease): string {
  const arch = release.architecture ? ` (${release.architecture})` : '';
  return `${versionDownloadLabel(release)} pour ${PLATFORM_LABELS[release.platform]}${arch}`;
}

export function comingSoonLabel(release: Release): string {
  return `Bientôt disponible sur ${PLATFORM_LABELS[release.platform]}`;
}
