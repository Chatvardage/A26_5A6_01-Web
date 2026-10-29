import { comingSoonLabel, downloadLabel } from '../lib/format';
import type { Release } from '../types/release';

export function DownloadButton({ release }: { release: Release }) {
  if (release.status === 'coming_soon') {
    return (
      <button type="button" className="button" disabled>
        {comingSoonLabel(release)}
      </button>
    );
  }
  return (
    <a
      className="button"
      href={release.url}
      rel="noopener noreferrer"
      {...(release.fileName ? { download: release.fileName } : {})}
    >
      {downloadLabel(release)}
    </a>
  );
}
