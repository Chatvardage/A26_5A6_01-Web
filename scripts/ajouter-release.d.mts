export interface ReleaseUpdate {
  platform: string;
  version: string;
  url: string;
  releaseDate?: string;
  fileName?: string;
  fileSize?: number;
  checksum?: string;
  architecture?: string;
  minOsVersion?: string;
  installSteps?: string[];
  restrictions?: string[];
}
export function formatOf(url: string): string;
export function isValidDate(value: string): boolean;
export function applyRelease(
  manifest: { platforms: Record<string, unknown>[]; updatedAt?: string },
  update: ReleaseUpdate,
  now?: Date,
): { platforms: Record<string, unknown>[]; updatedAt?: string };
export function sha256File(path: string): Promise<string>;
