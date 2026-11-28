import { createRequire } from 'node:module';

const exiger = createRequire(import.meta.url);
const { coordonnerSessions, idDuJeton } = exiger('../client/web/principal/sessions-onglets.js');
const stockage = exiger('../client/web/principal/stockage-session.js');

function jetonPour(id: string) {
  const charge = btoa(JSON.stringify({ sub: id })).replace(/=+$/, '');
  return `entete.${charge}.signature`;
}

type Session = { jeton: string; refreshToken: string | null };

function creerGateway(id = 'ana') {
  const gateway = {
    jeton: jetonPour(id) as string | null,
    refreshToken: 'r1' as string | null,
    utilisateurConnecte: { id } as { id: string } | null,
    renouvellementEnCours: null as Promise<unknown> | null,
    connecterSocket: vi.fn(),
    chargerSessionPersiste: stockage.chargerSessionPersiste as () => Session | null,
    sauvegarderSessionPersiste: stockage.sauvegarderSessionPersiste as (s: Session | null) => void,
    renouvelerSession: vi.fn(async function (this: { refreshToken: string | null }) {
      this.refreshToken = 'r-serveur';
    }),
    profilModifierCompte: vi.fn(async (donnees?: unknown) => (donnees ? 'compte' : 'compte')),
    deconnexionAutres: vi.fn(async () => 'autres'),
  };
  return gateway;
}

function evenementStockage() {
  window.dispatchEvent(new StorageEvent('storage', { key: stockage.CLE_SESSION }));
}

describe('coordination des sessions entre onglets', () => {
  beforeEach(() => localStorage.clear());

  it('lit l’identifiant du compte dans le jeton', () => {
    expect(idDuJeton(jetonPour('ana'))).toBe('ana');
    expect(idDuJeton('pas-un-jeton')).toBeNull();
  });

  it('reprend les jetons d’un autre onglet au lieu de renouveler avec un jeton consommé', async () => {
    const gateway = creerGateway();
    const original = gateway.renouvelerSession;
    coordonnerSessions(gateway, {});
    stockage.sauvegarderSessionPersiste({ jeton: jetonPour('ana'), refreshToken: 'r2' });
    await gateway.renouvelerSession();
    expect(original).not.toHaveBeenCalled();
    expect(gateway.refreshToken).toBe('r2');
    expect(gateway.connecterSocket).toHaveBeenCalled();
    expect(gateway.renouvellementEnCours).toBeNull();
  });

  it('renouvelle normalement quand le stockage n’a rien de plus récent', async () => {
    const gateway = creerGateway();
    const original = gateway.renouvelerSession;
    coordonnerSessions(gateway, {});
    stockage.sauvegarderSessionPersiste({ jeton: jetonPour('ana'), refreshToken: 'r1' });
    const premiere = gateway.renouvelerSession();
    expect(gateway.renouvelerSession()).toBe(premiere);
    await premiere;
    expect(original).toHaveBeenCalledTimes(1);
  });

  it('n’efface pas la session plus récente d’un autre onglet', () => {
    const gateway = creerGateway();
    coordonnerSessions(gateway, {});
    gateway.chargerSessionPersiste();
    stockage.sauvegarderSessionPersiste({ jeton: jetonPour('ana'), refreshToken: 'r-autre' });
    gateway.sauvegarderSessionPersiste(null);
    expect(stockage.chargerSessionPersiste()?.refreshToken).toBe('r-autre');
    gateway.sauvegarderSessionPersiste({ jeton: jetonPour('ana'), refreshToken: 'r3' });
    gateway.sauvegarderSessionPersiste(null);
    expect(stockage.chargerSessionPersiste()).toBeNull();
  });

  it('suit les autres onglets : nouveaux jetons, déconnexion, autre compte, connexion', () => {
    const rappels = {
      quandDeconnecte: vi.fn(),
      quandAutreCompte: vi.fn(),
      quandConnecte: vi.fn(),
    };
    const gateway = creerGateway();
    coordonnerSessions(gateway, rappels);

    localStorage.setItem(
      stockage.CLE_SESSION,
      JSON.stringify({ jeton: jetonPour('ana'), refreshToken: 'r9' }),
    );
    evenementStockage();
    expect(gateway.refreshToken).toBe('r9');

    localStorage.setItem(
      stockage.CLE_SESSION,
      JSON.stringify({ jeton: jetonPour('bob'), refreshToken: 'rb' }),
    );
    evenementStockage();
    expect(rappels.quandAutreCompte).toHaveBeenCalled();

    localStorage.removeItem(stockage.CLE_SESSION);
    evenementStockage();
    expect(rappels.quandDeconnecte).toHaveBeenCalled();

    gateway.utilisateurConnecte = null;
    localStorage.setItem(
      stockage.CLE_SESSION,
      JSON.stringify({ jeton: jetonPour('ana'), refreshToken: 'r10' }),
    );
    evenementStockage();
    expect(rappels.quandConnecte).toHaveBeenCalled();

    window.dispatchEvent(new StorageEvent('storage', { key: 'autre' }));
    expect(rappels.quandConnecte).toHaveBeenCalledTimes(1);
  });

  it('fait passer le changement de mot de passe et la déconnexion des autres sous le verrou', async () => {
    const gateway = creerGateway();
    const compte = gateway.profilModifierCompte;
    const autres = gateway.deconnexionAutres;
    coordonnerSessions(gateway, {});
    let fini = false;
    gateway.renouvellementEnCours = new Promise((resoudre) =>
      setTimeout(() => {
        fini = true;
        resoudre(undefined);
      }, 5),
    );
    await expect(gateway.profilModifierCompte({ motDePasse: 'x' })).resolves.toBe('compte');
    expect(fini).toBe(true);
    await gateway.profilModifierCompte({ motDePasseActuel: 'y' });
    expect(compte).toHaveBeenCalledTimes(2);
    gateway.renouvellementEnCours = null;
    await expect(gateway.deconnexionAutres()).resolves.toBe('autres');
    expect(autres).toHaveBeenCalled();
  });

  it('renouvelle sans se bloquer quand une opération sous verrou reçoit un 401', async () => {
    let file = Promise.resolve();
    const locks = {
      request: (_nom: string, action: () => Promise<unknown>) => {
        const resultat = file.then(action);
        file = resultat.then(
          () => undefined,
          () => undefined,
        );
        return resultat;
      },
    };
    vi.stubGlobal('navigator', { ...navigator, locks });
    try {
      const gateway = creerGateway();
      const renouveler = gateway.renouvelerSession;
      gateway.deconnexionAutres = vi.fn(async () => {
        await gateway.renouvelerSession();
        return 'autres';
      });
      coordonnerSessions(gateway, {});
      const delai = new Promise((_, rejeter) =>
        setTimeout(() => rejeter(new Error('bloqué')), 200),
      );
      await expect(Promise.race([gateway.deconnexionAutres(), delai])).resolves.toBe('autres');
      expect(renouveler).toHaveBeenCalledTimes(1);
      await expect(Promise.race([gateway.renouvelerSession(), delai])).resolves.toBeUndefined();
      expect(renouveler).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reprend la session d’un autre onglet avant une opération sous verrou', async () => {
    const gateway = creerGateway();
    let refreshUtilise: string | null = null;
    gateway.deconnexionAutres = vi.fn(async () => {
      refreshUtilise = gateway.refreshToken;
      return 'autres';
    });
    coordonnerSessions(gateway, {});
    stockage.sauvegarderSessionPersiste({ jeton: jetonPour('ana'), refreshToken: 'r-onglet' });
    await gateway.deconnexionAutres();
    expect(refreshUtilise).toBe('r-onglet');
    expect(gateway.connecterSocket).toHaveBeenCalled();
  });

  it('reprend les jetons d’un autre onglet pendant la restauration de la session', async () => {
    const gateway = creerGateway();
    gateway.utilisateurConnecte = null;
    const original = gateway.renouvelerSession;
    coordonnerSessions(gateway, {});
    stockage.sauvegarderSessionPersiste({ jeton: jetonPour('ana'), refreshToken: 'r2' });
    await gateway.renouvelerSession();
    expect(original).not.toHaveBeenCalled();
    expect(gateway.refreshToken).toBe('r2');
    stockage.sauvegarderSessionPersiste({ jeton: jetonPour('autre'), refreshToken: 'r3' });
    await gateway.renouvelerSession();
    expect(original).toHaveBeenCalledTimes(1);
  });
});
