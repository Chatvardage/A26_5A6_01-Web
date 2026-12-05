import { readFileSync } from 'node:fs';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { createRequire } from 'node:module';

const exiger = createRequire(import.meta.url);

describe('processus principal web', () => {
  it('relaie les canaux et les événements comme ipcMain', async () => {
    const securite = exiger('../client/web/principal/securite.js');
    securite.exposerCanal('essai:doubler', ({ n }: { n: number }) => n * 2);
    expect(await securite.invoquer('essai:doubler', { n: 4 })).toBe(8);
    sessionStorage.setItem('chatvardage:rechargement-version', 'essai:inconnu');
    await expect(securite.invoquer('essai:inconnu')).rejects.toThrow('Canal inconnu');

    const recus: unknown[] = [];
    const retirer = securite.ecouter('essai:evenement', (donnees: unknown) => recus.push(donnees));
    securite.envoyer('essai:evenement', 1);
    retirer();
    securite.envoyer('essai:evenement', 2);
    securite.ecouter('essai:evenement', (donnees: unknown) => recus.push(donnees));
    securite.oublierEcouteurs();
    securite.envoyer('essai:evenement', 3);
    expect(recus).toEqual([1]);
  });

  it('recharge l’onglet une seule fois quand une page appelle un canal que cet onglet ne connaît pas', () => {
    const { doitRecharger } = exiger('../client/web/principal/securite.js');
    const valeurs = new Map<string, string>();
    const stockage = {
      getItem: (cle: string) => valeurs.get(cle) ?? null,
      setItem: (cle: string, valeur: string) => void valeurs.set(cle, valeur),
    };
    expect(doitRecharger('messages:nouveau-canal', stockage)).toBe(true);
    expect(doitRecharger('messages:nouveau-canal', stockage)).toBe(false);
    expect(doitRecharger('messages:autre-canal', stockage)).toBe(true);
    expect(
      doitRecharger('x', {
        getItem: () => {
          throw new Error('stockage bloqué');
        },
      }),
    ).toBe(false);
  });

  it('copie les données reçues des pages', async () => {
    const securite = exiger('../client/web/principal/securite.js');
    let recu: { liste: number[] } | null = null;
    securite.exposerCanal('essai:copie', (donnees: { liste: number[] }) => {
      recu = donnees;
    });
    const envoye = { liste: [1] };
    await securite.invoquer('essai:copie', envoye);
    envoye.liste.push(2);
    expect(recu).toEqual({ liste: [1] });
  });

  it('persiste la session dans le stockage local et rejette une session invalide', () => {
    const stockage = exiger('../client/web/principal/stockage-session.js');
    stockage.sauvegarderSessionPersiste({ jeton: 'a', refreshToken: 'b' });
    expect(stockage.chargerSessionPersiste()).toEqual({ jeton: 'a', refreshToken: 'b' });
    localStorage.setItem(stockage.CLE_SESSION, JSON.stringify({ jeton: '' }));
    expect(stockage.chargerSessionPersiste()).toBeNull();
    localStorage.setItem(stockage.CLE_SESSION, '{');
    expect(stockage.chargerSessionPersiste()).toBeNull();
    stockage.sauvegarderSessionPersiste(null);
    expect(localStorage.getItem(stockage.CLE_SESSION)).toBeNull();
  });
});

describe('canaux vocaux et superposition', () => {
  it('relaie la voix vers la passerelle et laisse le navigateur choisir l’écran partagé', async () => {
    const chemin = exiger.resolve('../client/web/principal/gateway.js');
    const chatGateway = {
      obtenirJetonVocal: vi.fn().mockResolvedValue({ jeton: 'j' }),
      presenceVocale: vi.fn().mockResolvedValue([]),
      cleAppareilVocal: vi.fn().mockResolvedValue('cle'),
      scellerCleSalonVocal: vi.fn().mockResolvedValue('scellee'),
      ouvrirCleSalonVocal: vi.fn().mockResolvedValue('ouverte'),
    };
    exiger.cache[chemin] = {
      id: chemin,
      filename: chemin,
      loaded: true,
      exports: { chatGateway },
    } as never;
    exiger('../client/web/principal/vocal.js');
    const { invoquer } = exiger('../client/web/principal/securite.js');
    expect(await invoquer('vocal:jeton', { salonId: 's1', autre: 1 })).toEqual({ jeton: 'j' });
    expect(chatGateway.obtenirJetonVocal).toHaveBeenCalledWith({ salonId: 's1' });
    await invoquer('vocal:presence', { serveurId: 'v1' });
    expect(chatGateway.presenceVocale).toHaveBeenCalledWith({ serveurId: 'v1' });
    expect(await invoquer('vocal:cle-appareil')).toBe('cle');
    expect(await invoquer('vocal:sceller-cle-salon', { a: 1 })).toBe('scellee');
    expect(await invoquer('vocal:ouvrir-cle-salon', { b: 2 })).toBe('ouverte');
    expect(await invoquer('vocal:sources-ecran')).toBeNull();
    expect(await invoquer('vocal:choisir-source', { sourceId: 'ecran' })).toBe(true);
    expect(await invoquer('vocal:choisir-source', { sourceId: 3 })).toBe(false);
  });

  it('ouvre une page autorisée dans la superposition et refuse les autres', async () => {
    exiger('../client/web/principal/fenetre.js');
    const { invoquer, ecouter } = exiger('../client/web/principal/securite.js');
    const pages: unknown[] = [];
    const retirer = ecouter('navigation:superposition', (page: unknown) => pages.push(page));
    await invoquer('navigation:superposition-demande', 'message-prive.html');
    await expect(invoquer('navigation:superposition-demande', 'connexion.html')).rejects.toThrow(
      'Page de navigation invalide',
    );
    await expect(invoquer('navigation:superposition-demande', { page: 'x' })).rejects.toThrow();
    retirer();
    expect(pages).toEqual(['message-prive.html']);
  });

  it('retient la cible de navigation vers un serveur ou un message, et la rend une seule fois', async () => {
    exiger('../client/web/principal/fenetre.js');
    const { invoquer } = exiger('../client/web/principal/securite.js');
    expect(
      await invoquer('navigation:definir-cible', { type: 'salon', id: 'r1', messageId: 'm1' }),
    ).toBe(true);
    expect(await invoquer('navigation:prendre-cible', { types: ['salon'] })).toEqual({
      type: 'salon',
      id: 'r1',
      messageId: 'm1',
    });
    expect(await invoquer('navigation:prendre-cible', { types: ['salon'] })).toBeNull();
    expect(await invoquer('navigation:definir-cible', { type: 'serveur', id: 's1' })).toBe(true);
    expect(await invoquer('navigation:prendre-cible', { types: ['serveur'] })).toEqual({
      type: 'serveur',
      id: 's1',
      messageId: null,
    });
    expect(await invoquer('navigation:definir-cible', { type: 'inconnu', id: 'x' })).toBe(false);
  });
});

describe('notifications du navigateur', () => {
  it('ne redemande pas la permission pendant la visite après un refus ou une fermeture', async () => {
    const requestPermission = vi.fn().mockResolvedValue('default');
    vi.stubGlobal('Notification', { permission: 'default', requestPermission });
    const { demanderPermissionNotifications } = exiger('../client/web/principal/notifications.js');
    demanderPermissionNotifications();
    demanderPermissionNotifications();
    expect(requestPermission).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it('attend un geste qui active la page avant de demander, sans perdre son unique essai', () => {
    const chemin = exiger.resolve('../client/web/principal/notifications.js');
    delete exiger.cache[chemin];
    const requestPermission = vi.fn().mockResolvedValue('default');
    vi.stubGlobal('Notification', { permission: 'default', requestPermission });
    const activation = { isActive: false };
    vi.stubGlobal('navigator', { ...navigator, userActivation: activation });
    const { demanderPermissionNotifications } = exiger(chemin);
    demanderPermissionNotifications();
    expect(requestPermission).not.toHaveBeenCalled();
    activation.isActive = true;
    demanderPermissionNotifications();
    expect(requestPermission).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it('repli sans permission : dit à la page que l’aperçu est masqué', async () => {
    vi.stubGlobal('Notification', { permission: 'denied' });
    const securite = exiger('../client/web/principal/securite.js');
    const contexte = exiger('../client/frontend/src/main/contexte');
    const envoyerAvant = contexte.envoyerVersRenderer;
    const replis: unknown[] = [];
    contexte.envoyerVersRenderer = (canal: string, donnees: unknown) =>
      canal === 'notifications:repli' && replis.push(donnees);
    const chemin = exiger.resolve('../client/web/principal/notifications.js');
    delete exiger.cache[chemin];
    exiger(chemin);
    contexte.etat.modeNotificationActuel = 'systeme';
    await securite.invoquer('notification:message-received', {
      type: 'prive',
      conversationId: 'c1',
      contenu: '',
      apercuMasque: true,
    });
    await securite.invoquer('notification:message-received', {
      type: 'salon',
      conversationId: 's1',
      contenu: 'Bonjour',
    });
    contexte.envoyerVersRenderer = envoyerAvant;
    delete exiger.cache[chemin];
    expect(replis).toEqual([
      expect.objectContaining({ conversationId: 'c1', apercuMasque: true }),
      { type: 'salon', conversationId: 's1', contenu: 'Bonjour', apercuMasque: false },
    ]);
    vi.unstubAllGlobals();
  });

  it('demande la permission au clic comme au clavier, depuis chaque page du client', () => {
    const ecouteurs = new Map<string, () => void>();
    const hote = { demanderPermissionNotifications: vi.fn() };
    const fenetre: Record<string, unknown> = {
      addEventListener: (nom: string, rappel: () => void) => ecouteurs.set(nom, rappel),
      location: { replace: vi.fn() },
      structuredClone,
    };
    const parent = { chatvardagePont: hote };
    Object.assign(fenetre, { window: fenetre, top: parent, parent });
    runInNewContext(
      readFileSync(path.resolve(__dirname, '../client/web/cadre/pont.js'), 'utf8'),
      fenetre,
    );
    expect([...ecouteurs.keys()]).toEqual(expect.arrayContaining(['click', 'keydown']));
    ecouteurs.get('keydown')!();
    ecouteurs.get('click')!();
    expect(hote.demanderPermissionNotifications).toHaveBeenCalledTimes(2);
  });
});

describe('apparence', () => {
  it('peint le fond de la fenêtre avec la couleur de la palette choisie', () => {
    const { etat } = exiger('../client/frontend/src/main/contexte.js');
    const { couleurFond } = exiger('../client/frontend/src/main/apparence.js');
    const { couleurFondFenetre } = exiger('../client/web/principal/fenetre.js');
    for (const theme of ['sombre', 'clair', 'violet-clair']) {
      etat.themeActuel = theme;
      expect(couleurFondFenetre()).toBe(couleurFond(theme, null));
    }
    expect(couleurFond('sombre', null)).not.toBe(couleurFond('violet-sombre', null));
  });
});

describe('coffre de clés sans IndexedDB', () => {
  it('garde en mémoire les appareils connus des contacts', async () => {
    const { memoireAppareils, oublierClesEnMemoire } = exiger(
      '../client/web/principal/coffre-cles.js',
    );
    const cle = `${'A'.repeat(43)}=`;
    const memoire = memoireAppareils('ana');
    expect(await memoire.lire('bruno')).toBeNull();
    await memoire.ecrire('bruno', [cle]);
    expect(await memoireAppareils('ana').lire('bruno')).toEqual([cle]);
    expect(await memoireAppareils('carla').lire('bruno')).toBeNull();
    await Promise.all([memoire.ecrire('dina', [cle]), memoire.ecrire('eli', [cle])]);
    expect(await memoire.lire('dina')).toEqual([cle]);
    expect(await memoire.lire('eli')).toEqual([cle]);
    expect(await memoire.lire('bruno')).toEqual([cle]);
    oublierClesEnMemoire('ana');
    expect(await memoire.lire('bruno')).toBeNull();
  });

  it('transmet l’annuaire tel quel : aucune ancienne clé à retirer dans le navigateur', () => {
    const { creerFabriqueChiffrement } = exiger('../client/web/principal/coffre-cles.js');
    const creer = vi.fn(() => 'service');
    const annuaire = { lister: vi.fn(), publier: vi.fn(), retirer: vi.fn() };
    expect(creerFabriqueChiffrement(creer)('ana', annuaire)).toBe('service');
    const [coffre, transmis, id] = creer.mock.calls[0] as unknown as [
      Record<string, unknown>,
      Record<string, unknown>,
      string,
    ];
    expect(coffre).not.toHaveProperty('cleARetirer');
    expect(transmis).toEqual({ lister: annuaire.lister, publier: annuaire.publier });
    expect(id).toBe('ana');
  });

  it('signale des clés gardées en mémoire seulement, pour annoncer une restauration temporaire', async () => {
    const { memoireAppareils } = exiger('../client/web/principal/coffre-cles.js');
    await memoireAppareils('ana').lire('bruno');
    const { safeStorage } = exiger('../client/web/principal/electron.js');
    expect(safeStorage.isEncryptionAvailable()).toBe(false);
  });
});

describe('fenêtre du navigateur', () => {
  it('n’imite de BrowserWindow que ce que le processus principal emploie', () => {
    const { createWindow } = exiger('../client/web/principal/fenetre.js');
    const { etat } = exiger('../client/frontend/src/main/contexte');
    const cadre = {
      addEventListener: vi.fn(),
      contentWindow: { location: { replace: vi.fn() } },
    };
    createWindow(cadre);
    expect(Object.keys(etat.mainWindow).sort()).toEqual([
      'isDestroyed',
      'setBackgroundColor',
      'webContents',
    ]);
  });
});

describe('assistant IA', () => {
  it('ne lance aucun serveur MCP dans le navigateur', async () => {
    const assistant = exiger('../client/web/principal/assistant-mcp-canaux.js');
    await expect(assistant.deconnecterAssistantMcp()).resolves.toBeUndefined();
    const securite = exiger('../client/web/principal/securite.js');
    expect(await securite.invoquer('mcp:etat')).toEqual({
      disponible: false,
      bureau: { telechargement: '/telechargement/', guide: '/guide-beta.html#assistant' },
    });
    for (const canal of ['mcp:connecter', 'mcp:deconnecter', 'mcp:configurer-claude-desktop']) {
      expect(await securite.invoquer(canal, {})).toEqual({ ok: false });
    }
  });
});

describe('module electron du navigateur', () => {
  it('relaie le retour au premier plan de la fenêtre', () => {
    const { app } = exiger('../client/web/principal/electron.js');
    const rappel = vi.fn();
    app.on('browser-window-focus', rappel);
    app.on('autre-evenement', rappel);
    window.dispatchEvent(new Event('focus'));
    expect(rappel).toHaveBeenCalledTimes(1);
    const visibilite = vi.spyOn(document, 'visibilityState', 'get');
    visibilite.mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(rappel).toHaveBeenCalledTimes(1);
    visibilite.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(rappel).toHaveBeenCalledTimes(2);
    visibilite.mockRestore();
  });
});
