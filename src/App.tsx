import type { MouseEvent } from 'react';
import { DemoBanner } from './components/DemoBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PlatformCard } from './components/PlatformCard';
import { useDetectedPlatform } from './hooks/useDetectedPlatform';
import { useReleases } from './hooks/useReleases';
import { isDemoMode } from './lib/demo';

export function App() {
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
        Aller au contenu
      </a>
      <Header />
      <main id="contenu">
        <Hero detected={detected} recommended={recommended} ready={state.status === 'ready'} />
        <section id="telechargements" className="downloads" aria-labelledby="titre-telechargements">
          <h2 id="titre-telechargements">Téléchargements</h2>
          {state.status === 'loading' && <p role="status">Chargement des versions…</p>}
          {state.status === 'error' && (
            <p role="alert">
              Impossible de charger la liste des versions. Rechargez la page ou réessayez plus tard.
            </p>
          )}
          {state.status === 'ready' && releases.length === 0 && (
            <p role="status">Aucune version n&apos;est disponible pour le moment.</p>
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
