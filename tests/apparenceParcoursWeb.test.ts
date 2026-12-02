import { createRequire } from 'node:module';
import path from 'node:path';

const exiger = createRequire(import.meta.url);
const dossierClient = path.resolve(__dirname, '../client');
const dossierPrincipal = path.join(dossierClient, 'web/principal');
const dossierMain = path.join(dossierClient, 'frontend/src/main');

const CLE_PREFERENCES = 'chatvardage.preferences';
const CLE_SESSION = 'chatvardage.session';
const COULEURS = { base: 'clair', jetons: { main: '#123456' } };

type Etat = {
  themeActuel: string;
  couleursPersoActuelles: unknown;
  langueActuelle: string;
  mainWindow: { webContents: { send: (canal: string, donnees?: unknown) => void } };
};

function remplacer(chemin: string, exports: unknown) {
  exiger.cache[chemin] = { id: chemin, filename: chemin, loaded: true, exports } as never;
}

function demarrerPage() {
  for (const cle of Object.keys(exiger.cache)) {
    if (cle.startsWith(dossierClient)) delete exiger.cache[cle];
  }
  const { etat } = exiger('../client/frontend/src/main/contexte.js') as { etat: Etat };
  const envois: [string, unknown][] = [];
  remplacer(path.join(dossierPrincipal, 'telemetrie-electron.js'), {});
  remplacer(path.join(dossierPrincipal, 'gateway.js'), {
    chatGateway: { on: vi.fn(), obtenirUtilisateurConnecte: () => ({ id: 'u1' }) },
    configurationApi: { baseUrlHttp: 'http://127.0.0.1:23000' },
  });
  remplacer(path.join(dossierPrincipal, 'fenetre.js'), {
    createWindow: () => {
      etat.mainWindow = {
        webContents: { send: (canal: string, donnees?: unknown) => envois.push([canal, donnees]) },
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
  for (const module of ['preferences.js', 'session.js', 'canaux-donnees.js']) {
    remplacer(path.join(dossierMain, module), {});
  }
  const { exposerCanal } = exiger('../client/web/principal/securite.js');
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
  const { demarrer } = exiger('../client/web/principal/principal.js');
  demarrer({});
  return { etat, envois };
}

function annoncer(etat: Etat, preferences: Partial<Etat>) {
  Object.assign(etat, preferences);
  etat.mainWindow.webContents.send('preferences:change', {
    theme: etat.themeActuel,
    couleursPerso: etat.couleursPersoActuelles,
    langue: etat.langueActuelle,
  });
}

function memoire() {
  return JSON.parse(localStorage.getItem(CLE_PREFERENCES) ?? 'null');
}

describe('régression : parcours de l’apparence sur le web', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(CLE_SESSION, JSON.stringify({ jeton: 'j', refreshToken: 'r' }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('personnaliser, changer de langue, recharger la page et tout retrouver', () => {
    const page = demarrerPage();
    annoncer(page.etat, { themeActuel: 'personnalise', couleursPersoActuelles: COULEURS });
    annoncer(page.etat, { langueActuelle: 'de' });
    expect(memoire()).toEqual({ theme: 'personnalise', couleursPerso: COULEURS, langue: 'de' });
    expect(page.envois.map(([canal]) => canal)).toEqual([
      'preferences:change',
      'preferences:change',
    ]);

    const rechargee = demarrerPage();
    expect(rechargee.etat).toMatchObject({
      themeActuel: 'personnalise',
      couleursPersoActuelles: COULEURS,
      langueActuelle: 'de',
    });
  });

  it('garde au rechargement un changement venu d’un autre appareil', () => {
    const page = demarrerPage();
    annoncer(page.etat, {
      themeActuel: 'menthe-clair',
      couleursPersoActuelles: null,
      langueActuelle: 'ja',
    });

    const rechargee = demarrerPage();
    expect(rechargee.etat).toMatchObject({
      themeActuel: 'menthe-clair',
      couleursPersoActuelles: null,
      langueActuelle: 'ja',
    });
  });

  it('ignore au rechargement un thème, des couleurs et une langue inconnus', () => {
    localStorage.setItem(
      CLE_PREFERENCES,
      JSON.stringify({
        theme: 'theme-futur',
        couleursPerso: { base: 'clair', jetons: { main: 'url(x)' } },
        langue: 'klingon',
      }),
    );
    const { etat } = demarrerPage();
    expect(etat).toMatchObject({
      themeActuel: 'sombre',
      couleursPersoActuelles: null,
      langueActuelle: 'fr',
    });
  });

  it('refuse au rechargement des couleurs trop grandes', () => {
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
    const { etat } = demarrerPage();
    expect(etat.couleursPersoActuelles).toBeNull();
    expect(etat.themeActuel).toBe('personnalise');
  });

  it('suit le navigateur tant qu’aucune session n’est mémorisée', () => {
    localStorage.removeItem(CLE_SESSION);
    localStorage.setItem(CLE_PREFERENCES, JSON.stringify({ theme: 'menthe-clair', langue: 'ja' }));
    const { etat } = demarrerPage();
    expect(etat).toMatchObject({ themeActuel: 'sombre', langueActuelle: 'fr' });
  });
});
