import Module, { createRequire } from 'node:module';
import path from 'node:path';

type Config = { theme: string; couleursPerso: unknown; langue: string };
type Etat = {
  themeActuel: string;
  couleursPersoActuelles: unknown;
  langueActuelle: string;
};
type Charger = (
  requete: string,
  parent: { filename?: string } | undefined,
  ...reste: unknown[]
) => unknown;
type Resoudre = (
  requete: string,
  parent: { filename?: string } | undefined,
  ...reste: unknown[]
) => string;

const exiger = createRequire(import.meta.url);
const dossierClient = path.resolve(__dirname, '../client');
const dossierPrincipal = path.join(dossierClient, 'web/principal');
const dossierMain = path.join(dossierClient, 'frontend/src/main');
const MODULES_REMPLACES = [
  'gateway',
  'securite',
  'fenetre',
  'telemetrie-electron',
  'notifications',
  'menu',
  'assistant-mcp-canaux',
];
const MODULES_VIDES = ['fs', 'path', 'node:fs', 'node:path', 'node:crypto'];

const CLE_PREFERENCES = 'chatvardage.preferences';
const CLE_SESSION = 'chatvardage.session';
const COULEURS = { base: 'clair', jetons: { main: '#123456' } };

const serveur: { config: Config; panne: Error | null } = {
  config: { theme: 'sombre', couleursPerso: null, langue: 'fr' },
  panne: null,
};
const ecouteurs = new Map<string, () => void>();
const gateway = {
  on: (nom: string, ecouteur: () => void) => ecouteurs.set(nom, ecouteur),
  obtenirUtilisateurConnecte: () => ({ id: 'u1' }),
  chargerServeurs: async () => undefined,
  configObtenir: async () => {
    if (serveur.panne) throw serveur.panne;
    return structuredClone(serveur.config);
  },
  configModifier: async (modifications: Partial<Config>) => {
    if (serveur.panne) throw serveur.panne;
    serveur.config = { ...serveur.config, ...modifications };
    return structuredClone(serveur.config);
  },
};

const moduleNode = Module as unknown as { _resolveFilename: Resoudre; _load: Charger };
let resoudreOrigine: Resoudre;
let chargerOrigine: Charger;

beforeAll(() => {
  resoudreOrigine = moduleNode._resolveFilename;
  chargerOrigine = moduleNode._load;
  moduleNode._load = function (requete, parent, ...reste) {
    if (MODULES_VIDES.includes(requete) && parent?.filename?.startsWith(dossierClient)) {
      return {};
    }
    return chargerOrigine.call(this, requete, parent, ...reste);
  };
  moduleNode._resolveFilename = function (requete, parent, ...reste) {
    const depuisMain = parent?.filename && path.dirname(parent.filename) === dossierMain;
    if (requete === 'electron') return path.join(dossierPrincipal, 'electron.js');
    if (MODULES_VIDES.includes(requete)) return path.join(dossierPrincipal, 'vide.js');
    const nom = requete.replace(/^\.\//, '');
    if (depuisMain && requete.startsWith('./') && MODULES_REMPLACES.includes(nom)) {
      return path.join(dossierPrincipal, `${nom}.js`);
    }
    return resoudreOrigine.call(this, requete, parent, ...reste);
  };
});

afterAll(() => {
  moduleNode._resolveFilename = resoudreOrigine;
  moduleNode._load = chargerOrigine;
});

function remplacer(chemin: string, exports: unknown) {
  exiger.cache[chemin] = { id: chemin, filename: chemin, loaded: true, exports } as never;
}

function demarrerPage() {
  for (const cle of Object.keys(exiger.cache)) {
    if (cle.startsWith(dossierClient)) delete exiger.cache[cle];
  }
  ecouteurs.clear();
  const envois: [string, unknown][] = [];
  const { etat } = exiger('../client/frontend/src/main/contexte.js') as {
    etat: Etat & { mainWindow: unknown };
  };
  remplacer(path.join(dossierPrincipal, 'telemetrie-electron.js'), {});
  remplacer(path.join(dossierPrincipal, 'fichiers.js'), {});
  remplacer(path.join(dossierPrincipal, 'gateway.js'), {
    chatGateway: gateway,
    configurationApi: { baseUrlHttp: 'http://127.0.0.1:23000' },
  });
  remplacer(path.join(dossierPrincipal, 'fenetre.js'), {
    couleurFondFenetre: () => '#000000',
    createWindow: () => {
      etat.mainWindow = {
        isDestroyed: () => false,
        setBackgroundColor: vi.fn(),
        webContents: {
          send: (canal: string, donnees?: unknown) => envois.push([canal, donnees]),
        },
      };
    },
    afficherPageConnexion: vi.fn(),
  });
  remplacer(path.join(dossierPrincipal, 'sessions-onglets.js'), { coordonnerSessions: vi.fn() });
  remplacer(path.join(dossierPrincipal, 'notifications.js'), {
    demanderPermissionNotifications: vi.fn(),
  });
  remplacer(path.join(dossierPrincipal, 'vocal.js'), {});
  remplacer(path.join(dossierPrincipal, 'reseau.js'), { surveillerReseauSysteme: vi.fn() });
  for (const module of ['session.js', 'canaux-donnees.js']) {
    remplacer(path.join(dossierMain, module), {});
  }
  const { exposerCanal, invoquer } = exiger('../client/web/principal/securite.js');
  for (const canal of [
    'session:inscription',
    'session:authentifier',
    'session:deconnexion',
    'session:deconnexion-partout',
    'profil:supprimer-compte',
  ]) {
    exposerCanal(canal, async () => ({ ok: true }));
  }
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const { demarrer } = exiger('../client/web/principal/principal.js');
  demarrer({});
  const preferences = exiger('../client/frontend/src/main/preferences.js') as {
    apresOuvertureSession: (resultat: unknown) => Promise<unknown>;
  };
  return { etat, envois, invoquer, preferences };
}

function memoire() {
  return JSON.parse(localStorage.getItem(CLE_PREFERENCES) ?? 'null');
}

describe('régression : parcours de l’apparence sur le web', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(CLE_SESSION, JSON.stringify({ jeton: 'j', refreshToken: 'r' }));
    serveur.config = { theme: 'sombre', couleursPerso: null, langue: 'fr' };
    serveur.panne = null;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('personnaliser, changer de langue, recharger la page et tout retrouver', async () => {
    const page = demarrerPage();
    await page.preferences.apresOuvertureSession(true);
    await page.invoquer('preferences:modifier', {
      theme: 'personnalise',
      couleursPerso: COULEURS,
    });
    await page.invoquer('preferences:modifier', { langue: 'de' });
    await vi.waitFor(() =>
      expect(serveur.config).toEqual({
        theme: 'personnalise',
        couleursPerso: COULEURS,
        langue: 'de',
      }),
    );
    expect(page.envois.some(([canal]) => canal === 'preferences:change')).toBe(true);
    expect(memoire()).toEqual({ theme: 'personnalise', couleursPerso: COULEURS, langue: 'de' });
    expect(document.documentElement.lang).toBe('de');

    document.documentElement.lang = 'fr';
    const rechargee = demarrerPage();
    expect(document.documentElement.lang).toBe('de');
    expect(rechargee.etat).toMatchObject({
      themeActuel: 'personnalise',
      couleursPersoActuelles: COULEURS,
      langueActuelle: 'de',
    });
    await rechargee.preferences.apresOuvertureSession(true);
    expect(await rechargee.invoquer('preferences:obtenir')).toMatchObject({
      theme: 'personnalise',
      couleursPerso: COULEURS,
      langue: 'de',
    });
  });

  it('applique et mémorise un changement annoncé par un autre appareil', async () => {
    const page = demarrerPage();
    await page.preferences.apresOuvertureSession(true);
    serveur.config = { theme: 'menthe-clair', couleursPerso: null, langue: 'ja' };
    ecouteurs.get('preferences-modifiees')?.();
    await vi.waitFor(() =>
      expect(memoire()).toMatchObject({ theme: 'menthe-clair', langue: 'ja' }),
    );
    expect(page.envois).toContainEqual([
      'preferences:change',
      expect.objectContaining({ theme: 'menthe-clair', langue: 'ja' }),
    ]);

    const rechargee = demarrerPage();
    expect(rechargee.etat).toMatchObject({ themeActuel: 'menthe-clair', langueActuelle: 'ja' });
  });

  it('ignore un thème, des couleurs et une langue inconnus, du serveur ou du stockage', async () => {
    serveur.config = { theme: 'menthe-sombre', couleursPerso: null, langue: 'ja' };
    const page = demarrerPage();
    await page.preferences.apresOuvertureSession(true);
    serveur.config = {
      theme: 'theme-futur',
      couleursPerso: { base: 'clair', jetons: { main: 'url(x)' } },
      langue: 'klingon',
    };
    await page.preferences.apresOuvertureSession(true);
    expect(await page.invoquer('preferences:obtenir')).toMatchObject({
      theme: 'menthe-sombre',
      couleursPerso: null,
      langue: 'ja',
    });

    localStorage.setItem(CLE_PREFERENCES, JSON.stringify(serveur.config));
    const rechargee = demarrerPage();
    expect(rechargee.etat).toMatchObject({
      themeActuel: 'sombre',
      couleursPersoActuelles: null,
      langueActuelle: 'fr',
    });
  });

  it.each([
    ['les couleurs sont trop grandes', new Error('ERR_COULEURS_PERSO_TROP_GRAND')],
    ['le serveur refuse', new Error('ERR_COULEURS_PERSO_COULEUR_INVALIDE')],
    ['le réseau est coupé', new Error('ERR_RESEAU_INDISPONIBLE')],
  ])('garde le thème mémorisé quand %s', async (_cas, panne) => {
    serveur.config = { theme: 'or-sombre', couleursPerso: null, langue: 'fr' };
    const page = demarrerPage();
    await page.preferences.apresOuvertureSession(true);
    await vi.waitFor(() => expect(memoire()?.theme).toBe('or-sombre'));
    serveur.panne = panne;
    await expect(
      page.invoquer('preferences:modifier', { theme: 'personnalise', couleursPerso: COULEURS }),
    ).rejects.toThrow(panne.message);
    expect(memoire()?.theme).toBe('or-sombre');
    expect(demarrerPage().etat.themeActuel).toBe('or-sombre');
  });

  it('refuse au rechargement des couleurs trop grandes dans le stockage', () => {
    const jetons = Object.fromEntries(
      Array.from({ length: 200 }, (_, i) => [`jeton-${'x'.repeat(40)}-${i}`, '#123456']),
    );
    localStorage.setItem(
      CLE_PREFERENCES,
      JSON.stringify({
        theme: 'personnalise',
        couleursPerso: { base: 'sombre', jetons },
        langue: 'fr',
      }),
    );
    expect(demarrerPage().etat.couleursPersoActuelles).toBeNull();
  });

  it('suit le navigateur tant qu’aucune session n’est mémorisée', () => {
    localStorage.removeItem(CLE_SESSION);
    localStorage.setItem(CLE_PREFERENCES, JSON.stringify({ theme: 'menthe-clair', langue: 'ja' }));
    expect(demarrerPage().etat).toMatchObject({ themeActuel: 'sombre', langueActuelle: 'fr' });
  });
});
