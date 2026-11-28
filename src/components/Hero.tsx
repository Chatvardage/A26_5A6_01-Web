import { PLATFORM_LABELS } from '../lib/format';
import type { Platform, Release } from '../types/release';
import { DownloadButton } from './DownloadButton';

const HIGHLIGHTS = [
  'Des salons et des messages privés pour clavarder en équipe.',
  'La même expérience sur ordinateur, sur téléphone et dans le navigateur.',
  'Vingt-sept palettes, en clair ou en sombre, ou vos propres couleurs.',
];

export function Hero({
  detected,
  recommended,
  ready,
}: {
  detected: Platform | null;
  recommended: Release | undefined;
  ready: boolean;
}) {
  return (
    <section className="hero" aria-labelledby="titre-accueil">
      <img src="/icons/logo-128.png" alt="" width="72" height="72" className="hero__logo" />
      <h1 id="titre-accueil">Chatvardage, le clavardage qui vous suit partout</h1>
      <p className="hero__lead">
        Téléchargez la dernière version de Chatvardage adaptée à votre appareil.
      </p>

      {recommended && (
        <div className="hero__action">
          <DownloadButton release={recommended} />
          <p className="hero__hint">
            {recommended.status === 'available'
              ? `Version ${recommended.version}, détectée pour votre appareil.`
              : 'Cette version arrive bientôt.'}
          </p>
        </div>
      )}
      {ready && !recommended && detected && (
        <p className="hero__hint" role="status">
          Chatvardage n&apos;est pas encore disponible sur {PLATFORM_LABELS[detected]}. Les autres
          plateformes sont listées ci-dessous.
        </p>
      )}

      <ul className="hero__highlights">
        {HIGHLIGHTS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
