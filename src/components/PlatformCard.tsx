import { formaterDate, formaterTaille } from '../i18n';
import { useLangue } from '../i18n/contexte';
import { PLATFORM_LABELS } from '../lib/format';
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
  const { langue, textes } = useLangue();
  const { carte } = textes;
  const name = PLATFORM_LABELS[release.platform];
  const titleId = `plateforme-${release.platform}`;
  return (
    <article
      className={`card${recommended ? ' card--recommended' : ''}`}
      aria-labelledby={titleId}
      data-platform={release.platform}
    >
      <header className="card__header">
        <PlatformIcon platform={release.platform} />
        <h3 id={titleId}>{name}</h3>
        {recommended && <Badge tone="accent">{carte.recommande}</Badge>}
      </header>
      <dl className="card__meta">
        {release.status === 'available' && (
          <>
            <div>
              <dt>{carte.version}</dt>
              <dd>{release.version}</dd>
            </div>
            <div>
              <dt>{carte.publiee}</dt>
              <dd>
                <time dateTime={release.releaseDate}>
                  {formaterDate(release.releaseDate, langue)}
                </time>
              </dd>
            </div>
          </>
        )}
        {release.architecture && (
          <div>
            <dt>{carte.architecture}</dt>
            <dd>{release.architecture}</dd>
          </div>
        )}
        {release.status === 'available' && release.fileSize !== undefined && (
          <div>
            <dt>{carte.taille}</dt>
            <dd>{formaterTaille(release.fileSize, langue)}</dd>
          </div>
        )}
        {release.minOsVersion && (
          <div>
            <dt>{carte.versionMinimale}</dt>
            <dd>{release.minOsVersion}</dd>
          </div>
        )}
      </dl>
      <DownloadButton release={release} compact />
      {release.status === 'available' && release.checksum && (
        <p className="card__checksum">
          {carte.empreinte} <code>{release.checksum.replace(/^sha256:/i, '')}</code>
        </p>
      )}
      <InstallSteps release={release} />
    </article>
  );
}
