import type { MouseEvent } from 'react';
import { DemoBanner } from './components/DemoBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PlatformCard } from './components/PlatformCard';
import { useDetectedPlatform } from './hooks/useDetectedPlatform';
import { useReleases } from './hooks/useReleases';
import { useLangue } from './i18n/contexte';
import { isDemoMode } from './lib/demo';

export function App() {
  const { textes } = useLangue();
  const state = useReleases();
  const detected = useDetectedPlatform();
  const releases = state.status === 'ready' ? state.manifest.releases : [];
  const demo = isDemoMode();
  const recommended = releases.find((release) => release.platform === detected);

  const blockDemoDownloads = (event: MouseEvent<HTMLElement>) => {
    if (demo && (event.target as HTMLElement).closest('a[download], a.button')) {
      event.preventDefault();
    }
  };

  return (
    <div onClickCapture={blockDemoDownloads}>
      {demo && <DemoBanner />}
      <a className="skip-link" href="#contenu">
        {textes.commun.allerAuContenu}
      </a>
      <Header />
      <main id="contenu">
        <Hero detected={detected} recommended={recommended} ready={state.status === 'ready'} />
        <section id="telechargements" className="downloads" aria-labelledby="titre-telechargements">
          <h2 id="titre-telechargements">{textes.commun.telechargements}</h2>
          {state.status === 'loading' && <p role="status">{textes.liste.chargement}</p>}
          {state.status === 'error' && <p role="alert">{textes.liste.erreur}</p>}
          {state.status === 'ready' && releases.length === 0 && (
            <p role="status">{textes.liste.aucune}</p>
          )}
          <div className="downloads__grid">
            {releases.map((release) => (
              <PlatformCard
                key={release.platform}
                release={release}
                recommended={release.platform === detected}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer updatedAt={state.status === 'ready' ? state.manifest.updatedAt : undefined} />
    </div>
  );
}
