import { remplir } from '../i18n';
import { useLangue } from '../i18n/contexte';
import { PLATFORM_LABELS } from '../lib/format';
import type { Platform, Release } from '../types/release';
import { DownloadButton } from './DownloadButton';

export function Hero({
  detected,
  recommended,
  ready,
}: {
  detected: Platform | null;
  recommended: Release | undefined;
  ready: boolean;
}) {
  const { textes } = useLangue();
  const { accueil } = textes;
  return (
    <section className="hero" aria-labelledby="titre-accueil">
      <img src="/icons/logo-128.png" alt="" width="72" height="72" className="hero__logo" />
      <h1 id="titre-accueil">{accueil.titre}</h1>
      <p className="hero__lead">{accueil.chapeau}</p>

      {recommended && (
        <div className="hero__action">
          <DownloadButton release={recommended} />
          <p className="hero__hint">
            {recommended.status === 'available'
              ? remplir(accueil.versionDetectee, { version: recommended.version })
              : accueil.bientot}
          </p>
        </div>
      )}
      {ready && !recommended && detected && (
        <p className="hero__hint" role="status">
          {remplir(accueil.indisponible, { plateforme: PLATFORM_LABELS[detected] })}
        </p>
      )}

      <ul className="hero__highlights">
        {accueil.points.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
