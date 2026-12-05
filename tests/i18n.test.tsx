import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import manifeste from '../public/releases.json';
import demo from '../demo/releases.demo.json';
import { TexteRiche } from '../src/components/TexteRiche';
import { InstallSteps } from '../src/components/InstallSteps';
import { Header } from '../src/components/Header';
import {
  chargerTextes,
  formaterDate,
  formaterTaille,
  fr,
  remplir,
  traduireInstallation,
} from '../src/i18n';
import { FournisseurLangue, useLangue } from '../src/i18n/contexte';
import {
  CLE_LANGUE,
  LANGUES,
  estLangue,
  langueDuNavigateur,
  langueInitiale,
  localeDe,
  memoriserLangue,
  type CodeLangue,
} from '../src/i18n/langues';
import type { Textes } from '../src/i18n/types';
import type { Release } from '../src/types/release';

function fenetre(langues: string[], langue = 'fr-CA', stockage?: Partial<Storage>): Window {
  return {
    navigator: { languages: langues, language: langue },
    localStorage: stockage ?? { getItem: () => null, setItem: () => undefined },
  } as unknown as Window;
}

function naviguer(langues: string[]) {
  Object.defineProperty(window.navigator, 'languages', { configurable: true, value: langues });
}

const PHRASES = [
  ...new Set(
    [...manifeste.platforms, ...demo.platforms].flatMap((p) => [
      ...p.installSteps,
      ...p.restrictions,
    ]),
  ),
];

function structure(valeur: unknown): unknown {
  if (Array.isArray(valeur)) return valeur.map(structure);
  if (valeur && typeof valeur === 'object') {
    return Object.fromEntries(
      Object.entries(valeur)
        .filter(([cle]) => cle !== 'installation')
        .map(([cle, v]) => [cle, cle === 'id' || cle === 'type' ? v : structure(v)]),
    );
  }
  return typeof valeur;
}

function chaines(valeur: unknown): string[] {
  if (typeof valeur === 'string') return [valeur];
  if (Array.isArray(valeur)) return valeur.flatMap(chaines);
  if (valeur && typeof valeur === 'object') {
    return Object.entries(valeur)
      .filter(([cle]) => cle !== 'installation' && cle !== 'id' && cle !== 'type')
      .flatMap(([, v]) => chaines(v));
  }
  return [];
}

const marques = (texte: string) =>
  [
    ...(texte.match(/\{\w+\}/g) ?? []),
    `gras:${(texte.match(/\*\*/g) ?? []).length}`,
    ...(texte.match(/[\w.+-]+@[\w-]+\.[\w.]+[\w]/g) ?? []),
  ].sort();

const espaces = (texte: string) => texte.replace(/\s/g, ' ');

afterEach(() => {
  localStorage.clear();
  naviguer(['fr-CA']);
});

describe('langues du site', () => {
  it('choisit la langue du navigateur : étiquette complète, puis langue principale, sinon français', () => {
    expect(langueDuNavigateur(['pt-BR'])).toBe('pt-BR');
    expect(langueDuNavigateur(['pt_PT'])).toBe('pt-BR');
    expect(langueDuNavigateur(['zh-TW', 'en'])).toBe('zh');
    expect(langueDuNavigateur(['xx', 'de-CH'])).toBe('de');
    expect(langueDuNavigateur(['xx'])).toBe('fr');
    expect(langueDuNavigateur([])).toBe('fr');
  });

  it('reconnaît les codes et leur locale', () => {
    expect(estLangue('ko')).toBe(true);
    expect(estLangue('xx')).toBe(false);
    expect(estLangue(3)).toBe(false);
    expect(localeDe('fr')).toBe('fr-CA');
    expect(localeDe('xx' as CodeLangue)).toBe('fr-CA');
    expect(LANGUES).toHaveLength(15);
  });

  it('reprend le choix mémorisé, sinon le navigateur, même quand le stockage est indisponible', () => {
    const choix = fenetre(['en'], 'en', { getItem: () => 'ja', setItem: () => undefined });
    expect(langueInitiale(choix)).toBe('ja');
    const invalide = fenetre(['en'], 'en', { getItem: () => 'xx', setItem: () => undefined });
    expect(langueInitiale(invalide)).toBe('en');
    expect(langueInitiale(fenetre([], 'ru'))).toBe('ru');
    const bloque = fenetre(['en'], 'en', {
      getItem: () => {
        throw new Error('bloqué');
      },
      setItem: () => {
        throw new Error('bloqué');
      },
    });
    expect(langueInitiale(bloque)).toBe('en');
    expect(() => memoriserLangue('de', bloque)).not.toThrow();
    memoriserLangue('it');
    expect(localStorage.getItem(CLE_LANGUE)).toBe('it');
  });
});

describe('dictionnaires', () => {
  it('écrit les étapes d’installation avec l’apostrophe typographique', () => {
    for (const source of [manifeste, demo]) {
      expect(JSON.stringify(source)).not.toMatch(/\p{L}'\p{L}/u);
    }
  });

  it('tutoie en français, comme les clients', () => {
    const vouvoiement = /\b(vous|votre|vos|vôtres?)\b|\b(?!chez\b|assez\b)[a-zéèêç]+ez\b/i;
    expect(chaines(fr).filter((texte) => vouvoiement.test(texte))).toEqual([]);
  });

  it.each(LANGUES.map((langue) => langue.code))(
    'donne en %s la même structure, les mêmes marques et toutes les phrases d’installation',
    async (code) => {
      const textes = await chargerTextes(code);
      expect(structure(textes)).toEqual(structure(fr));
      const source = chaines(fr);
      const cible = chaines(textes);
      expect(cible).toHaveLength(source.length);
      cible.forEach((texte, indice) => {
        expect(texte.trim()).not.toBe('');
        expect(marques(texte)).toEqual(marques(source[indice] as string));
      });
      if (code !== 'fr') {
        expect(Object.keys(textes.installation).sort()).toEqual([...PHRASES].sort());
        for (const [phrase, traduction] of Object.entries(textes.installation)) {
          expect(traduction.trim()).not.toBe('');
          for (const commande of phrase.match(/(chmod|\.\/)\S*( \S+)?/g) ?? []) {
            expect(traduction).toContain(commande.trim());
          }
        }
      }
    },
  );

  it('retombe sur le français pour un code inconnu', async () => {
    expect(await chargerTextes('xx' as CodeLangue)).toBe(fr);
  });
});

describe('outils de traduction', () => {
  it('remplit les modèles et garde une clé absente', () => {
    expect(remplir('Version {version} {autre}', { version: '1.2' })).toBe('Version 1.2 {autre}');
  });

  it('formate les dates et les tailles selon la langue', () => {
    expect(espaces(formaterDate('2026-10-20', 'fr'))).toBe('20 octobre 2026');
    expect(espaces(formaterDate('2026-10-20', 'en'))).toBe('October 20, 2026');
    expect(formaterDate('pas une date', 'fr')).toBe('pas une date');
    expect(espaces(formaterTaille(512, 'fr'))).toBe('512 o');
    expect(espaces(formaterTaille(48_234_567, 'fr'))).toBe('48,2 Mo');
    expect(espaces(formaterTaille(150_000_000, 'fr'))).toBe('150 Mo');
    expect(espaces(formaterTaille(1_500_000_000, 'fr'))).toBe('1,5 Go');
    expect(espaces(formaterTaille(48_234_567, 'en'))).toBe('48.2 MB');
  });

  it('traduit une phrase d’installation connue et signale une phrase restée en français', async () => {
    const en = await chargerTextes('en');
    const phrase = PHRASES[0] as string;
    expect(traduireInstallation(phrase, fr)).toEqual({ texte: phrase });
    expect(traduireInstallation(phrase, en)).toEqual({ texte: en.installation[phrase] });
    expect(traduireInstallation('Phrase ajoutée plus tard.', en)).toEqual({
      texte: 'Phrase ajoutée plus tard.',
      langue: 'fr',
    });
  });

  it('met en gras et transforme les courriels en liens', () => {
    render(
      <p data-testid="riche">
        <TexteRiche texte="Choisissez **Copier** ou écrivez à equipe@exemple.test." />
      </p>,
    );
    expect(screen.getByText('Copier').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: 'equipe@exemple.test' })).toHaveAttribute(
      'href',
      'mailto:equipe@exemple.test',
    );
  });
});

function Sonde() {
  const { langue, textes } = useLangue();
  return (
    <p data-testid="sonde">
      {langue}|{textes.commun.telechargements}
    </p>
  );
}

describe('en-tête sans fournisseur', () => {
  it('reste en français et ignore le choix d’une autre langue', () => {
    render(<Header />);
    const choix = screen.getByRole('combobox', { name: fr.commun.langue });
    fireEvent.change(choix, { target: { value: 'en' } });
    expect(screen.getByRole('link', { name: fr.commun.guide })).toBeInTheDocument();
    expect(localStorage.getItem(CLE_LANGUE)).toBeNull();
  });
});

describe('fournisseur de langue', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="description" content="" />';
    document.documentElement.lang = 'fr';
  });

  it('suit la langue du navigateur et met à jour la langue, le titre et la description', async () => {
    naviguer(['en-US']);
    const en = await chargerTextes('en');
    render(
      <FournisseurLangue page="telechargement">
        <Sonde />
      </FournisseurLangue>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('sonde')).toHaveTextContent(`en|${en.commun.telechargements}`);
      expect(document.documentElement.lang).toBe('en');
      expect(document.title).toBe(en.pages.titreTelechargement);
    });
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      en.pages.descriptionTelechargement,
    );
  });

  it('change de langue depuis l’en-tête et mémorise le choix', async () => {
    render(
      <FournisseurLangue page="guide">
        <Header />
        <Sonde />
      </FournisseurLangue>,
    );
    expect(document.title).toBe(fr.pages.titreGuide);
    const choix = screen.getByRole('combobox', { name: fr.commun.langue });
    expect(choix).toHaveValue('fr');
    fireEvent.change(choix, { target: { value: 'de' } });
    const de = await chargerTextes('de');
    await waitFor(() => {
      expect(screen.getByTestId('sonde')).toHaveTextContent(`de|${de.commun.telechargements}`);
      expect(document.title).toBe(de.pages.titreGuide);
    });
    expect(localStorage.getItem(CLE_LANGUE)).toBe('de');
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      de.pages.descriptionGuide,
    );
    fireEvent.change(screen.getByRole('combobox', { name: de.commun.langue }), {
      target: { value: 'xx' },
    });
    expect(screen.getByTestId('sonde')).toHaveTextContent('de|');
  });

  it('n’affiche rien tant que la langue choisie n’est pas chargée et ignore un chargement abandonné', async () => {
    naviguer(['ja']);
    const { container, unmount } = render(
      <FournisseurLangue page="telechargement">
        <Sonde />
      </FournisseurLangue>,
    );
    expect(container).toBeEmptyDOMElement();
    unmount();
    await act(async () => {
      await chargerTextes('ja');
    });
  });

  it('marque en français une étape d’installation sans traduction', async () => {
    naviguer(['en']);
    const release: Release = {
      platform: 'linux',
      status: 'coming_soon',
      installSteps: ['Étape inconnue.', PHRASES[0] as string],
      restrictions: ['Restriction inconnue.'],
    };
    render(
      <FournisseurLangue page="telechargement">
        <InstallSteps release={release} />
      </FournisseurLangue>,
    );
    const en: Textes = await chargerTextes('en');
    await waitFor(() => expect(screen.getByText(en.carte.instructions)).toBeInTheDocument());
    expect(screen.getByText('Étape inconnue.')).toHaveAttribute('lang', 'fr');
    expect(screen.getByText('Restriction inconnue.')).toHaveAttribute('lang', 'fr');
    expect(screen.getByText(en.installation[PHRASES[0] as string] as string)).not.toHaveAttribute(
      'lang',
    );
  });
});
