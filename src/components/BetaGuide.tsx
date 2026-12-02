import { useReleases } from '../hooks/useReleases';
import { remplir } from '../i18n';
import { useLangue } from '../i18n/contexte';
import type { Bloc } from '../i18n/types';
import { isDemoMode } from '../lib/demo';
import { PLATFORM_LABELS } from '../lib/format';
import { DemoBanner } from './DemoBanner';
import { Footer } from './Footer';
import { Header } from './Header';
import { InstallSteps } from './InstallSteps';
import { TexteRiche } from './TexteRiche';

function Versions({ state }: { state: ReturnType<typeof useReleases> }) {
  const { textes } = useLangue();
  if (state.status === 'loading') return <p role="status">{textes.liste.chargement}</p>;
  if (state.status === 'error') return <p role="alert">{textes.guide.erreur}</p>;
  return (
    <div className="guide__platforms">
      {state.manifest.releases.map((release) => (
        <article
          className="card"
          key={release.platform}
          aria-label={remplir(textes.guide.carte, {
            plateforme: PLATFORM_LABELS[release.platform],
          })}
        >
          <h3>{PLATFORM_LABELS[release.platform]}</h3>
          <p>
            {release.status === 'available'
              ? remplir(textes.guide.version, { version: release.version })
              : textes.guide.bientot}
          </p>
          <InstallSteps release={release} />
        </article>
      ))}
    </div>
  );
}

function BlocGuide({ bloc, state }: { bloc: Bloc; state: ReturnType<typeof useReleases> }) {
  switch (bloc.type) {
    case 'p':
      return (
        <p>
          <TexteRiche texte={bloc.texte} />
        </p>
      );
    case 'h3':
      return <h3>{bloc.texte}</h3>;
    case 'ol':
    case 'ul': {
      const Liste = bloc.type;
      return (
        <Liste>
          {bloc.items.map((item) => (
            <li key={item}>
              <TexteRiche texte={item} />
            </li>
          ))}
        </Liste>
      );
    }
    case 'roles':
      return (
        <dl className="guide__roles">
          {bloc.items.map((role) => (
            <div key={role.terme}>
              <dt>{role.terme}</dt>
              <dd>{role.definition}</dd>
            </div>
          ))}
        </dl>
      );
    case 'faq':
      return (
        <>
          {bloc.items.map((question) => (
            <details className="guide__question" key={question.question}>
              <summary>{question.question}</summary>
              <p>
                <TexteRiche texte={question.reponse} />
              </p>
            </details>
          ))}
        </>
      );
    case 'versions':
      return <Versions state={state} />;
  }
}

export function BetaGuide() {
  const { textes } = useLangue();
  const state = useReleases();
  const { guide } = textes;
  return (
    <>
      {isDemoMode() && <DemoBanner />}
      <a className="skip-link" href="#contenu">
        {textes.commun.allerAuContenu}
      </a>
      <Header />
      <main id="contenu" className="guide">
        <header className="hero">
          <h1>{guide.titre}</h1>
          <p className="hero__lead">{guide.chapeau}</p>
          <a className="button" href="/telechargement/#telechargements">
            {guide.bouton}
          </a>
        </header>
        <nav className="guide__contents" aria-label={guide.sommaire}>
          {guide.sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.sommaire}
            </a>
          ))}
        </nav>
        {guide.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className={`guide__section${section.id === 'contact' ? ' guide__contact' : ''}`}
            aria-labelledby={`titre-${section.id}`}
          >
            <h2 id={`titre-${section.id}`}>{section.titre}</h2>
            {section.blocs.map((bloc, indice) => (
              <BlocGuide key={indice} bloc={bloc} state={state} />
            ))}
          </section>
        ))}
      </main>
      <Footer updatedAt={state.status === 'ready' ? state.manifest.updatedAt : undefined} />
    </>
  );
}
