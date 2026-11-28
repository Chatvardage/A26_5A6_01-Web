import { PLATFORM_LABELS, formatDate, formatSize } from '../lib/format';
import type { Release } from '../types/release';
import { Badge } from './Badge';
import { DownloadButton } from './DownloadButton';
import { InstallSteps } from './InstallSteps';
import { PlatformIcon } from './PlatformIcon';

export function PlatformCard({
  release,
  recommended = false,
}: {
  release: Release;
  recommended?: boolean;
}) {
  const name = PLATFORM_LABELS[release.platform];
  const titleId = `plateforme-${release.platform}`;
  const available = release.status === 'available';

  return (
    <article
      className={`card${recommended ? ' card--recommended' : ''}`}
      aria-labelledby={titleId}
      data-platform={release.platform}
    >
      <header className="card__header">
        <PlatformIcon platform={release.platform} />
        <h3 id={titleId}>{name}</h3>
        {recommended && <Badge tone="accent">Recommandé pour votre appareil</Badge>}
        {!available && <Badge>Bientôt disponible</Badge>}
      </header>

      <dl className="card__meta">
        {release.status === 'available' && (
          <>
            <div>
              <dt>Version</dt>
              <dd>{release.version}</dd>
            </div>
            <div>
              <dt>Publiée le</dt>
              <dd>
                <time dateTime={release.releaseDate}>{formatDate(release.releaseDate)}</time>
              </dd>
            </div>
          </>
        )}
        {release.architecture && (
          <div>
            <dt>Architecture</dt>
            <dd>{release.architecture}</dd>
          </div>
        )}
        {release.status === 'available' && release.fileSize !== undefined && (
          <div>
            <dt>Taille</dt>
            <dd>{formatSize(release.fileSize)}</dd>
          </div>
        )}
        {release.minOsVersion && (
          <div>
            <dt>Version minimale</dt>
            <dd>{release.minOsVersion}</dd>
          </div>
        )}
      </dl>

      <DownloadButton release={release} compact />

      {release.status === 'available' && release.checksum && (
        <p className="card__checksum">
          Empreinte SHA-256 : <code>{release.checksum.replace(/^sha256:/i, '')}</code>
        </p>
      )}

      <InstallSteps release={release} />
    </article>
  );
}
