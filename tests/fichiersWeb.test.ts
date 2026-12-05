import { createRequire } from 'node:module';

const exiger = createRequire(import.meta.url);

type Fichiers = {
  enregistrerFichier: (donnees?: { nom?: unknown; donnees?: unknown }) => { enregistre: boolean };
  envoyerAvecProgression: (
    url: string,
    init: RequestInit,
    progression: (envoyes: number, total: number) => void,
  ) => Promise<Response>;
  nomSur: (nom: unknown) => string;
  suivreEnvoisMultipart: (passerelle: Passerelle, portee: { fetch: typeof fetch }) => void;
};

type Passerelle = {
  appelHttp: (chemin: string, options?: Record<string, unknown>, ...reste: unknown[]) => unknown;
};

class FausseRequete extends EventTarget {
  static derniere: FausseRequete;
  upload = new EventTarget();
  entetes: Record<string, string> = {};
  responseType = '';
  status = 0;
  statusText = '';
  response: ArrayBuffer | null = null;
  reponseEntetes = '';
  methode = '';
  url = '';
  corps: unknown;
  abort = vi.fn(() => this.dispatchEvent(new Event('abort')));

  constructor() {
    super();
    FausseRequete.derniere = this;
  }

  open(methode: string, url: string) {
    this.methode = methode;
    this.url = url;
  }

  setRequestHeader(nom: string, valeur: string) {
    this.entetes[nom] = valeur;
  }

  getAllResponseHeaders() {
    return this.reponseEntetes;
  }

  send(corps: unknown) {
    this.corps = corps;
  }

  repondre(status: number, texte: string | null, entetes = '') {
    this.status = status;
    this.statusText = status === 200 ? 'OK' : '';
    this.response = texte === null ? null : new TextEncoder().encode(texte).buffer;
    this.reponseEntetes = entetes;
    this.dispatchEvent(new Event('load'));
  }

  progresser(loaded: number, total: number, lengthComputable = true) {
    this.upload.dispatchEvent(
      Object.assign(new Event('progress'), { loaded, total, lengthComputable }),
    );
  }
}

let chatGateway: Record<string, ReturnType<typeof vi.fn>> & Passerelle;
let ecouteursPasserelle: Map<string, (evenement: unknown) => void>;
let fichiers: Fichiers;
let fetchOrigine: typeof fetch;

beforeAll(() => {
  ecouteursPasserelle = new Map();
  chatGateway = {
    appelHttp: vi.fn(),
    envoyerFichiers: vi.fn().mockResolvedValue({ id: 'm1' }),
    lireFichier: vi.fn().mockResolvedValue(new ArrayBuffer(3)),
    on: vi.fn((type: string, rappel: (evenement: unknown) => void) =>
      ecouteursPasserelle.set(type, rappel),
    ),
  } as never;
  const chemin = exiger.resolve('../client/web/principal/gateway.js');
  exiger.cache[chemin] = {
    id: chemin,
    filename: chemin,
    loaded: true,
    exports: { chatGateway },
  } as never;
  fetchOrigine = globalThis.fetch;
  fichiers = exiger('../client/web/principal/fichiers.js');
});

afterAll(() => {
  globalThis.fetch = fetchOrigine;
});

describe('noms des pièces enregistrées', () => {
  it('ne garde aucun séparateur, caractère de contrôle ou d’inversion de sens', () => {
    expect(fichiers.nomSur('rapport final.pdf')).toBe('rapport final.pdf');
    expect(fichiers.nomSur('../a/b\\c:d*e?"f<g>h|i\u0001\u0085.txt')).toBe(
      '.._a_b_c_d_e__f_g_h_i__.txt',
    );
    expect(fichiers.nomSur('facture‮fdp.exe')).toBe('facture_fdp.exe');
    expect(fichiers.nomSur('a‎‏‪⁦⁩b')).toBe('a_____b');
    expect(fichiers.nomSur('nom.  ')).toBe('nom');
  });

  it('remplace un nom vide ou fait de points, et coupe sans casser un emoji', () => {
    for (const vide of [undefined, null, '', '.', '..', '...', '///', '  ', '._.']) {
      expect(fichiers.nomSur(vide)).toBe('fichier');
    }
    expect(fichiers.nomSur('x'.repeat(300))).toHaveLength(200);
    const emojis = fichiers.nomSur('😀'.repeat(250));
    expect([...emojis]).toHaveLength(200);
    expect(emojis).toBe('😀'.repeat(200));
  });
});

describe('téléchargement par le navigateur', () => {
  it('télécharge les octets sous un nom sûr, puis libère l’adresse', () => {
    vi.useFakeTimers();
    const creer = vi.fn(() => 'blob:essai');
    const liberer = vi.fn();
    Object.assign(URL, { createObjectURL: creer, revokeObjectURL: liberer });
    const clics: Array<{ href: string; download: string; dansLaPage: boolean }> = [];
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clics.push({
        href: this.href,
        download: this.download,
        dansLaPage: document.body.contains(this),
      });
    });
    try {
      expect(
        fichiers.enregistrerFichier({ nom: '../../.bashrc', donnees: new ArrayBuffer(4) }),
      ).toEqual({ enregistre: true });
      expect(clics).toEqual([{ href: 'blob:essai', download: '.._.._.bashrc', dansLaPage: true }]);
      expect((creer.mock.calls[0] as unknown[])[0]).toBeInstanceOf(Blob);
      expect(document.querySelector('a[download]')).toBeNull();
      expect(liberer).not.toHaveBeenCalled();
      vi.advanceTimersByTime(60_000);
      expect(liberer).toHaveBeenCalledWith('blob:essai');
    } finally {
      clic.mockRestore();
      vi.useRealTimers();
    }
  });

  it('refuse des données qui ne sont pas des octets', () => {
    expect(() => fichiers.enregistrerFichier({ nom: 'a', donnees: 'texte' })).toThrow(
      'ERR_FICHIERS_INVALIDES',
    );
    expect(() => fichiers.enregistrerFichier()).toThrow('ERR_FICHIERS_INVALIDES');
  });
});

describe('canaux des pièces jointes', () => {
  it('relaie l’envoi, la lecture, l’enregistrement et la progression', async () => {
    const { invoquer, ecouter } = exiger('../client/web/principal/securite.js');
    const envoyer = { type: 'salon', cibleId: 's1', fichiers: [] };
    expect(await invoquer('messages:envoyer-fichiers', envoyer)).toEqual({ id: 'm1' });
    expect(chatGateway.envoyerFichiers).toHaveBeenCalledWith(envoyer);
    const lecture = { messageId: 'm1', fichierId: 'f1', chiffre: false };
    expect(await invoquer('messages:lire-fichier', lecture)).toBeInstanceOf(ArrayBuffer);
    expect(chatGateway.lireFichier).toHaveBeenCalledWith(lecture);
    await expect(invoquer('fichiers:enregistrer', { nom: 'a' })).rejects.toThrow(
      'ERR_FICHIERS_INVALIDES',
    );

    const recus: unknown[] = [];
    const retirer = ecouter('messages:progression-fichiers', (evenement: unknown) =>
      recus.push(evenement),
    );
    ecouteursPasserelle.get('progression-fichiers')?.({ idEnvoi: 'e1', envoyes: 1, total: 2 });
    retirer();
    expect(recus).toEqual([{ idEnvoi: 'e1', envoyes: 1, total: 2 }]);
  });
});

describe('envoi multipart suivi dans le navigateur', () => {
  let XhrOrigine: typeof XMLHttpRequest;

  beforeEach(() => {
    XhrOrigine = globalThis.XMLHttpRequest;
    globalThis.XMLHttpRequest = FausseRequete as never;
  });

  afterEach(() => {
    globalThis.XMLHttpRequest = XhrOrigine;
  });

  function installer() {
    const appelHttp = vi.fn(function (
      this: unknown,
      chemin: string,
      options: Record<string, unknown> = {},
    ) {
      return portee.fetch(`https://api${chemin}`, {
        method: 'POST',
        body: options.corps as BodyInit,
        headers: { Authorization: 'Bearer j' },
      });
    });
    const portee = { fetch: vi.fn().mockResolvedValue(new Response('direct')) as typeof fetch };
    const fetchDirect = portee.fetch;
    const passerelle: Passerelle = { appelHttp };
    fichiers.suivreEnvoisMultipart(passerelle, portee);
    return { passerelle, appelHttp, fetchDirect };
  }

  it('passe un envoi multipart suivi par XMLHttpRequest et rapporte la progression', async () => {
    const { passerelle, appelHttp, fetchDirect } = installer();
    const corps = new FormData();
    const progression = vi.fn();
    const appel = passerelle.appelHttp('/fichiers', { multipart: true, corps, progression }, true);
    expect(appelHttp).toHaveBeenCalledWith(
      '/fichiers',
      { multipart: true, corps, progression: undefined },
      true,
    );
    const requete = FausseRequete.derniere;
    expect(requete.methode).toBe('POST');
    expect(requete.url).toBe('https://api/fichiers');
    expect(requete.corps).toBe(corps);
    expect(requete.entetes).toEqual({ authorization: 'Bearer j' });
    expect(requete.responseType).toBe('arraybuffer');
    requete.progresser(5, 10);
    requete.progresser(7, 0, false);
    expect(progression.mock.calls).toEqual([[5, 10]]);
    requete.repondre(201, '{"id":"m1"}', 'Content-Type: application/json\r\nX-Essai: a: b\r\n');
    const reponse = (await appel) as Response;
    expect(reponse.status).toBe(201);
    expect(reponse.headers.get('x-essai')).toBe('a: b');
    expect(await reponse.json()).toEqual({ id: 'm1' });
    expect(fetchDirect).not.toHaveBeenCalled();
  });

  it('rejoue la même progression quand la passerelle réessaie après un 401', async () => {
    const { passerelle } = installer();
    const corps = new FormData();
    const progression = vi.fn();
    const premier = passerelle.appelHttp('/fichiers', { multipart: true, corps, progression });
    FausseRequete.derniere.repondre(401, '{}');
    expect(((await premier) as Response).status).toBe(401);
    const second = passerelle.appelHttp('/fichiers', { multipart: true, corps });
    FausseRequete.derniere.progresser(10, 10);
    FausseRequete.derniere.repondre(204, null);
    const reponse = (await second) as Response;
    expect(reponse.status).toBe(204);
    expect(await reponse.text()).toBe('');
    expect(progression).toHaveBeenCalledWith(10, 10);
  });

  it('laisse fetch traiter les autres appels', async () => {
    const { passerelle, fetchDirect } = installer();
    await passerelle.appelHttp('/messages', { corps: { a: 1 } });
    await passerelle.appelHttp('/fichiers', { multipart: true, corps: new FormData() });
    await passerelle.appelHttp('/vide');
    expect(fetchDirect).toHaveBeenCalledTimes(3);
  });

  it('échoue comme fetch sur une erreur réseau, un abandon ou un délai dépassé', async () => {
    const progression = vi.fn();
    for (const evenement of ['error', 'abort', 'timeout']) {
      const envoi = fichiers.envoyerAvecProgression(
        'https://api/x',
        { method: 'POST' },
        progression,
      );
      FausseRequete.derniere.dispatchEvent(new Event(evenement));
      await expect(envoi).rejects.toThrow(TypeError);
    }

    const controleur = new AbortController();
    const envoi = fichiers.envoyerAvecProgression(
      'https://api/x',
      { signal: controleur.signal },
      progression,
    );
    expect(FausseRequete.derniere.methode).toBe('GET');
    controleur.abort();
    await expect(envoi).rejects.toThrow(TypeError);
    expect(FausseRequete.derniere.abort).toHaveBeenCalled();

    const dejaAbandonne = fichiers.envoyerAvecProgression(
      'https://api/x',
      { signal: AbortSignal.abort() },
      progression,
    );
    await expect(dejaAbandonne).rejects.toThrow(TypeError);
    expect(FausseRequete.derniere.corps).toBeUndefined();
  });

  it('cesse d’écouter le signal une fois la réponse reçue', async () => {
    const controleur = new AbortController();
    const envoi = fichiers.envoyerAvecProgression(
      'https://api/x',
      { method: 'POST', signal: controleur.signal },
      vi.fn(),
    );
    const requete = FausseRequete.derniere;
    requete.repondre(200, 'ok');
    expect(await (await envoi).text()).toBe('ok');
    controleur.abort();
    expect(requete.abort).not.toHaveBeenCalled();
  });
});
