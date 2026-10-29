export const PLATFORMS = ['android', 'windows', 'macos', 'linux', 'ios'] as const;

export type Platform = (typeof PLATFORMS)[number];

export type ReleaseStatus = 'available' | 'coming_soon';

interface ReleaseBase {
  platform: Platform;
  architecture?: string;
  minOsVersion?: string;
  installSteps: string[];
  restrictions: string[];
}

export interface AvailableRelease extends ReleaseBase {
  status: 'available';
  version: string;
  releaseDate: string;
  url: string;
  fileName?: string;
  fileSize?: number;
  checksum?: string;
}

export interface ComingSoonRelease extends ReleaseBase {
  status: 'coming_soon';
}

export type Release = AvailableRelease | ComingSoonRelease;

export interface Manifest {
  updatedAt?: string;
  releases: Release[];
  issues: string[];
}
