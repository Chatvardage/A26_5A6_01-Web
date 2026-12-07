import { useLangue } from '../i18n/contexte';
import {
  comingSoonLabel,
  downloadLabel,
  versionDownloadLabel,
  versionDownloadName,
} from '../lib/format';
import type { Release } from '../types/release';

export function DownloadButton({
  release,
  compact = false,
}: {
  release: Release;
  compact?: boolean;
}) {
  const { textes } = useLangue();
  if (release.status === 'coming_soon') {
    return (
      <button type="button" className="button" disabled>
        {comingSoonLabel(release, textes)}
      </button>
    );
  }
  return (
    <a
      className="button"
      href={release.url}
      rel="noopener noreferrer"
      aria-label={compact ? versionDownloadName(release, textes) : undefined}
      {...(release.fileName ? { download: release.fileName } : {})}
    >
      {compact ? versionDownloadLabel(release, textes) : downloadLabel(release, textes)}
    </a>
  );
}
