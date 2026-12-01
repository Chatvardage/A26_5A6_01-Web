import { createRequire } from 'node:module';

const exiger = createRequire(import.meta.url);
const prefs = exiger('../client/web/principal/preferences-navigateur.js');

type Action = (donnees: Record<string, unknown>) => Promise<unknown>;

function faux(langues: string[], clair: boolean) {
  const stockage = new Map<string, string>();
  return {
    stockage,
    navigator: { languages: langues, language: langues[0] },
    matchMedia: (requete: string) => ({
      matches: requete.includes('light') ? clair : !clair,
    }),
    localStorage: {
      getItem: (cle: string) => stockage.get(cle) ?? null,
      setItem: (cle: string, valeur: string) => stockage.set(cle, valeur),
      removeItem: (cle: string) => stockage.delete(cle),
    },
  };
}

function brancher(
  fenetre: ReturnType<typeof faux>,
  actions: { inscription: Action; authentifier: Action },
  etat = { langueActuelle: 'en', themeActuel: 'clair' },
) {
  const canaux = new Map<string, Action>([
    ['session:inscription', actions.inscription],
    ['session:authentifier', actions.authentifier],
  ]);
  const invoquer = vi.fn().mockResolvedValue(undefined);
  prefs.appliquerAuxNouveauxComptes({
    envelopperCanal: (nom: string, enveloppe: (a: Action) => Action) =>
      canaux.set(nom, enveloppe(canaux.get(nom)!)),
    invoquer,
    etat,
    fenetre,
  });
  return {
    inscrire: canaux.get('session:inscription')!,
    authentifier: canaux.get('session:authentifier')!,
    invoquer,
  };
}

const session = (courriel: string) => ({ utilisateur: { courriel } });

describe('préférences du navigateur', () => {
  it('prend la première langue prise en charge du navigateur', () => {
    expect(prefs.langueNavigateur(['es-MX', 'en-CA', 'fr'], ['fr', 'en'], 'fr')).toBe('en');
    expect(prefs.langueNavigateur(['FR-ca'], ['fr', 'en'], 'en')).toBe('fr');
    expect(prefs.langueNavigateur(['de'], ['fr', 'en'], 'fr')).toBe('fr');
    expect(prefs.langueNavigateur(undefined, ['fr', 'en'], 'fr')).toBe('fr');
  });

  it('suit les langues du Frontend et passe celles qui n’ont pas de dictionnaire', () => {
    const { LANGUES_DISPONIBLES } = exiger('../client/frontend/src/i18n/i18n.js');
    const langue = (langues: string[]) =>
      prefs.preferencesNavigateur({
        supportees: LANGUES_DISPONIBLES,
        parDefaut: 'fr',
        fenetre: faux(langues, false),
      }).langue;
    expect(langue(['es-ES', 'en-US'])).toBe('es');
    expect(langue(['pt-BR', 'ja'])).toBe('pt-BR');
    expect(langue(['pt_PT', 'ja'])).toBe('pt-BR');
    expect(langue(['zh-Hant-TW'])).toBe('zh');
    expect(langue(['sv-SE', 'ja'])).toBe('ja');
    expect(langue(['sv-SE', 'fi'])).toBe('fr');
  });

  it('suit le thème clair ou sombre du système', () => {
    expect(prefs.themeNavigateur(() => true)).toBe('clair');
    expect(prefs.themeNavigateur(() => false)).toBe('sombre');
    const options = { supportees: ['fr', 'en'], parDefaut: 'fr' };
    expect(prefs.preferencesNavigateur({ ...options, fenetre: faux(['en-US'], true) })).toEqual({
      langue: 'en',
      theme: 'clair',
    });
    expect(prefs.preferencesNavigateur({ ...options, fenetre: faux(['fr-CA'], false) })).toEqual({
      langue: 'fr',
      theme: 'sombre',
    });
  });

  it('enregistre la langue et le thème du visiteur sur le compte qu’il crée', async () => {
    const fenetre = faux(['en'], true);
    const { inscrire, invoquer } = brancher(fenetre, {
      inscription: vi.fn().mockResolvedValue(session('Nouvelle@Example.test')),
      authentifier: vi.fn(),
    });
    await inscrire({ courriel: ' nouvelle@example.test ' });
    expect(invoquer).toHaveBeenCalledWith('preferences:modifier', {
      langue: 'en',
      theme: 'clair',
    });
    expect(fenetre.stockage.has(prefs.CLE_INSCRIPTION)).toBe(false);
  });

  it('attend la première connexion quand le courriel doit être vérifié', async () => {
    const fenetre = faux(['en'], true);
    const etat = { langueActuelle: 'fr', themeActuel: 'sombre' };
    const { inscrire, authentifier, invoquer } = brancher(
      fenetre,
      {
        inscription: vi.fn().mockResolvedValue({ verificationRequise: true }),
        authentifier: vi
          .fn()
          .mockResolvedValueOnce(session('autre@example.test'))
          .mockResolvedValue(session('nouvelle@example.test')),
      },
      etat,
    );
    await inscrire({ courriel: 'nouvelle@example.test' });
    expect(invoquer).not.toHaveBeenCalled();
    await authentifier({});
    expect(invoquer).not.toHaveBeenCalled();
    await authentifier({});
    expect(invoquer).toHaveBeenCalledWith('preferences:modifier', {
      langue: 'fr',
      theme: 'sombre',
    });
    await authentifier({});
    expect(invoquer).toHaveBeenCalledTimes(1);
  });

  it('oublie l’inscription qui a échoué pour ne pas toucher au compte existant', async () => {
    const fenetre = faux(['en'], true);
    const { inscrire, authentifier, invoquer } = brancher(fenetre, {
      inscription: vi.fn().mockRejectedValue(new Error('ERR_COURRIEL_DEJA_UTILISE')),
      authentifier: vi.fn().mockResolvedValue(session('existant@example.test')),
    });
    await expect(inscrire({ courriel: 'existant@example.test' })).rejects.toThrow(
      'ERR_COURRIEL_DEJA_UTILISE',
    );
    await authentifier({});
    expect(invoquer).not.toHaveBeenCalled();
  });

  it('ignore un courriel absent ou une mémoire illisible', async () => {
    const fenetre = faux(['en'], true);
    prefs.memoriserInscription(fenetre, '', { langue: 'en', theme: 'clair' });
    expect(fenetre.stockage.size).toBe(0);
    fenetre.stockage.set(prefs.CLE_INSCRIPTION, '{');
    expect(prefs.prendreInscription(fenetre, 'a@b.c')).toBeNull();
    expect(fenetre.stockage.size).toBe(0);
  });

  it('inscrit quand même si le stockage local refuse l’écriture', async () => {
    const fenetre = faux(['en'], true);
    fenetre.localStorage.setItem = () => {
      throw new DOMException('plein', 'QuotaExceededError');
    };
    const inscription = vi.fn().mockResolvedValue(session('a@b.c'));
    const { inscrire } = brancher(fenetre, { inscription, authentifier: vi.fn() });
    await expect(inscrire({ courriel: 'a@b.c' })).resolves.toEqual(session('a@b.c'));
    expect(inscription).toHaveBeenCalled();
  });
});
