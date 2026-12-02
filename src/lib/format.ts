import { remplir } from '../i18n';
import type { Textes } from '../i18n/types';
import type { AvailableRelease, Platform, Release } from '../types/release';

export const PLATFORM_LABELS: Record<Platform, string> = {
  android: 'Android',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  ios: 'iOS',
};

function plateforme(release: Release): string {
  const arch = release.architecture ? ` (${release.architecture})` : '';
  return `${PLATFORM_LABELS[release.platform]}${arch}`;
}

export function downloadLabel(release: AvailableRelease, textes: Textes): string {
  return remplir(textes.boutons.telecharger, {
    version: release.version,
    plateforme: plateforme(release),
  });
}

export function versionDownloadLabel(release: AvailableRelease, textes: Textes): string {
  return remplir(textes.boutons.telechargerVersion, { version: release.version });
}

export function versionDownloadName(release: AvailableRelease, textes: Textes): string {
  return remplir(textes.boutons.pourPlateforme, {
    action: versionDownloadLabel(release, textes),
    plateforme: plateforme(release),
  });
}

export function comingSoonLabel(release: Release, textes: Textes): string {
  return remplir(textes.boutons.bientotSur, { plateforme: PLATFORM_LABELS[release.platform] });
}
