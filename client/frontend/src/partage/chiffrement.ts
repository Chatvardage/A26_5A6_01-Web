import nacl from 'tweetnacl';
import util from 'tweetnacl-util';

const { decodeBase64, decodeUTF8, encodeBase64, encodeUTF8 } = util;

export type PaireCles = { publique: string; privee: string };

type Enveloppe = {
  v: 1;
  e: string;
  n: string;
  c: string;
  k: Record<string, string>;
};

const GROUPES_NUMERO_SECURITE = 12;
const OCTETS_PAR_GROUPE = 5;

export function genererPaireCles(): PaireCles {
  const paire = nacl.box.keyPair();
  return {
    publique: encodeBase64(paire.publicKey),
    privee: encodeBase64(paire.secretKey),
  };
}

export function chiffrerMessage(
  texte: string,
  emetteur: PaireCles,
  destinataires: readonly string[]
): string {
  const cleMessage = nacl.randomBytes(nacl.secretbox.keyLength);
  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
  const privee = decodeBase64(emetteur.privee);
  const copies: Record<string, string> = {};
  for (const destinataire of new Set(destinataires)) {
    const nonceCle = nacl.randomBytes(nacl.box.nonceLength);
    const scellee = nacl.box(
      cleMessage,
      nonceCle,
      decodeBase64(destinataire),
      privee
    );
    copies[destinataire] = `${encodeBase64(nonceCle)}.${encodeBase64(scellee)}`;
  }
  const enveloppe: Enveloppe = {
    v: 1,
    e: emetteur.publique,
    n: encodeBase64(nonce),
    c: encodeBase64(nacl.secretbox(decodeUTF8(texte), nonce, cleMessage)),
    k: copies,
  };
  return JSON.stringify(enveloppe);
}

function lireEnveloppe(contenu: string): Enveloppe | null {
  try {
    const valeur = JSON.parse(contenu) as Partial<Enveloppe> | null;
    return valeur?.v === 1 &&
      typeof valeur.e === 'string' &&
      typeof valeur.n === 'string' &&
      typeof valeur.c === 'string' &&
      typeof valeur.k === 'object' &&
      valeur.k !== null
      ? (valeur as Enveloppe)
      : null;
  } catch {
    return null;
  }
}

function ouvrirEnveloppe(
  contenu: string,
  destinataire: PaireCles,
  clesExpediteur: readonly string[]
): { cle: Uint8Array; texte: string } | null {
  const enveloppe = lireEnveloppe(contenu);
  if (!enveloppe || !clesExpediteur.includes(enveloppe.e)) return null;
  const copie = enveloppe.k[destinataire.publique];
  if (typeof copie !== 'string') return null;
  const [nonceCle, scellee] = copie.split('.');
  try {
    const cle = nacl.box.open(
      decodeBase64(scellee),
      decodeBase64(nonceCle),
      decodeBase64(enveloppe.e),
      decodeBase64(destinataire.privee)
    );
    if (!cle) return null;
    const texte = nacl.secretbox.open(
      decodeBase64(enveloppe.c),
      decodeBase64(enveloppe.n),
      cle
    );
    return texte ? { cle, texte: encodeUTF8(texte) } : null;
  } catch {
    return null;
  }
}

export function dechiffrerMessage(
  contenu: string,
  destinataire: PaireCles,
  clesExpediteur: readonly string[]
): string | null {
  return ouvrirEnveloppe(contenu, destinataire, clesExpediteur)?.texte ?? null;
}

export function cleDuMessage(
  contenu: string,
  destinataire: PaireCles,
  clesExpediteur: readonly string[]
): string | null {
  const ouvert = ouvrirEnveloppe(contenu, destinataire, clesExpediteur);
  return ouvert ? encodeBase64(ouvert.cle) : null;
}

function empreinte(cles: readonly string[]): string {
  return encodeBase64(
    nacl.hash(decodeUTF8(JSON.stringify([...new Set(cles)].sort())))
  );
}

export function numeroSecurite(
  clesA: readonly string[],
  clesB: readonly string[]
): string {
  const empreintes = [empreinte(clesA), empreinte(clesB)].sort();
  const octets = nacl.hash(decodeUTF8(empreintes.join('|')));
  const groupes: string[] = [];
  for (let i = 0; i < GROUPES_NUMERO_SECURITE; i++) {
    let valeur = 0;
    for (let j = 0; j < OCTETS_PAR_GROUPE; j++) {
      valeur = valeur * 256 + octets[i * OCTETS_PAR_GROUPE + j];
    }
    groupes.push(String(valeur % 100000).padStart(5, '0'));
  }
  return groupes.join(' ');
}

const MAX_CLES_SAUVEGARDE = 12;
const FORMAT_CLE = /^[A-Za-z0-9+/]{43}=$/;

const TYPE_CLE_SALON = 'cle-salon';
const INDEX_CLE_SALON_MAX = 255;

export type CleSalon = { index: number; cle: string };

type ContenuCleSalon = { t?: unknown; s?: unknown; i?: unknown; k?: unknown };

function indexCleSalonValide(index: unknown): index is number {
  return (
    typeof index === 'number' &&
    Number.isInteger(index) &&
    index >= 0 &&
    index <= INDEX_CLE_SALON_MAX
  );
}

function cleSalonValide(cleSalon: CleSalon): boolean {
  return indexCleSalonValide(cleSalon.index) && FORMAT_CLE.test(cleSalon.cle);
}

export function genererCleSalon(index: number): CleSalon {
  if (!indexCleSalonValide(index)) {
    throw new RangeError('Index de clé de salon invalide');
  }
  return {
    index,
    cle: encodeBase64(nacl.randomBytes(nacl.secretbox.keyLength)),
  };
}

export function scellerCleSalon(
  cleSalon: CleSalon,
  salonId: string,
  emetteur: PaireCles,
  destinataires: readonly string[]
): string {
  if (!cleSalonValide(cleSalon)) {
    throw new RangeError('Clé de salon invalide');
  }
  return chiffrerMessage(
    JSON.stringify({
      t: TYPE_CLE_SALON,
      s: salonId,
      i: cleSalon.index,
      k: cleSalon.cle,
    }),
    emetteur,
    destinataires
  );
}

export function ouvrirCleSalon(
  contenu: string,
  salonId: string,
  destinataire: PaireCles,
  clesEmetteur: readonly string[]
): CleSalon | null {
  const texte = dechiffrerMessage(contenu, destinataire, clesEmetteur);
  if (texte === null) return null;
  let valeur: ContenuCleSalon | null;
  try {
    valeur = JSON.parse(texte) as ContenuCleSalon | null;
  } catch {
    return null;
  }
  if (
    valeur?.t !== TYPE_CLE_SALON ||
    valeur.s !== salonId ||
    typeof valeur.k !== 'string' ||
    !indexCleSalonValide(valeur.i)
  ) {
    return null;
  }
  const cleSalon = { index: valeur.i, cle: valeur.k };
  return cleSalonValide(cleSalon) ? cleSalon : null;
}

export class CodeRecuperationInvalide extends Error {
  constructor() {
    super('RECOVERY_CODE_INVALID');
  }
}

function hexadecimal(octets: Uint8Array): string {
  return Array.from(octets, (octet) =>
    octet.toString(16).padStart(2, '0')
  ).join('');
}

export function genererCodeRecuperation(): string {
  return hexadecimal(nacl.randomBytes(nacl.secretbox.keyLength));
}

function cleRecuperation(code: string): Uint8Array {
  const normalise = code.replace(/[\s-]/g, '').toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(normalise)) throw new CodeRecuperationInvalide();
  return Uint8Array.from({ length: 32 }, (_, index) =>
    Number.parseInt(normalise.slice(2 * index, 2 * index + 2), 16)
  );
}

export function idSauvegardeDm(code: string): string {
  return hexadecimal(nacl.hash(cleRecuperation(code)).subarray(0, 16));
}

function validerPaires(valeur: unknown): PaireCles[] {
  if (
    !Array.isArray(valeur) ||
    !valeur.length ||
    valeur.length > MAX_CLES_SAUVEGARDE
  ) {
    throw new CodeRecuperationInvalide();
  }
  return valeur.map((paire: Partial<PaireCles> | null) => {
    if (
      typeof paire?.publique !== 'string' ||
      typeof paire.privee !== 'string' ||
      !FORMAT_CLE.test(paire.publique) ||
      !FORMAT_CLE.test(paire.privee) ||
      encodeBase64(
        nacl.box.keyPair.fromSecretKey(decodeBase64(paire.privee)).publicKey
      ) !== paire.publique
    )
      throw new CodeRecuperationInvalide();
    return { publique: paire.publique, privee: paire.privee };
  });
}

function scellerSauvegardeDm(
  idUtilisateur: string,
  paires: PaireCles[],
  code: string
): string {
  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
  const secret = JSON.stringify({ v: 1, idUtilisateur, paires });
  const boite = nacl.secretbox(
    decodeUTF8(secret),
    nonce,
    cleRecuperation(code)
  );
  return `${encodeBase64(nonce)}.${encodeBase64(boite)}`;
}

function ouvrirSauvegardeDm(
  idUtilisateur: string,
  enveloppe: string,
  code: string
): PaireCles[] {
  try {
    if (typeof enveloppe !== 'string' || enveloppe.length > 4096)
      throw new CodeRecuperationInvalide();
    const morceaux = enveloppe.split('.');
    if (morceaux.length !== 2) throw new CodeRecuperationInvalide();
    const [nonce, boite] = morceaux;
    const ouvert = nacl.secretbox.open(
      decodeBase64(boite),
      decodeBase64(nonce),
      cleRecuperation(code)
    );
    if (!ouvert) throw new CodeRecuperationInvalide();
    const sauvegarde = JSON.parse(encodeUTF8(ouvert));
    if (sauvegarde?.v !== 1 || sauvegarde.idUtilisateur !== idUtilisateur)
      throw new CodeRecuperationInvalide();
    return validerPaires(sauvegarde.paires);
  } catch {
    throw new CodeRecuperationInvalide();
  }
}

export type CoffreCles = {
  lire(): Promise<PaireCles | null>;
  ecrire(paire: PaireCles): Promise<void>;
  lireArchives?(): Promise<PaireCles[]>;
  ecrireArchives?(paires: PaireCles[]): Promise<void>;
};

export type Appareil = { cle: string; creeLe: string };

export type FicheCles = {
  cles: string[];
  historiques: string[];
  appareils: Appareil[];
};

export type AnnuaireCles = {
  lister(idUtilisateur: string): Promise<FicheCles>;
  publier(cle: string): Promise<void>;
};

export type MemoireAppareils = {
  lire(idUtilisateur: string): Promise<string[] | null>;
  ecrire(idUtilisateur: string, cles: string[]): Promise<void>;
};

export type MessageChiffrable = {
  senderId: string;
  content: string;
  chiffre?: boolean;
};

export class DestinataireSansCle extends Error {
  readonly idUtilisateur: string;

  constructor(idUtilisateur: string) {
    super('Destinataire sans clé de chiffrement publiée');
    this.name = 'DestinataireSansCle';
    this.idUtilisateur = idUtilisateur;
  }
}

export type ChiffrementDm = {
  chiffrer(
    monId: string,
    destinataireId: string,
    texte: string
  ): Promise<{ content: string; chiffre: true }>;
  chiffrerPour(
    monId: string,
    destinataires: string[],
    texte: string
  ): Promise<{ content: string; chiffre: true }>;
  dechiffrer(message: MessageChiffrable): Promise<string | null>;
  preuveSignalement(message: MessageChiffrable): Promise<string | null>;
  numeroSecurite(monId: string, autreId: string): Promise<string | null>;
  appareils(idUtilisateur: string): Promise<Appareil[]>;
  appareilsChanges(idUtilisateur: string): Promise<boolean>;
  accepterAppareils(idUtilisateur: string): Promise<void>;
  preparer(): Promise<void>;
  sauvegarder(
    idUtilisateur: string
  ): Promise<{ code: string; id: string; enveloppe: string }>;
  restaurer(
    idUtilisateur: string,
    enveloppe: string,
    code: string
  ): Promise<void>;
  oublier(): void;
  cleAppareil(): Promise<string>;
  scellerCleSalon(
    salonId: string,
    cleSalon: CleSalon,
    destinataires: readonly AppareilSalon[]
  ): Promise<{ contenu: string | null; refuses: string[] }>;
  ouvrirCleSalon(
    salonId: string,
    contenu: string,
    emetteurId: string
  ): Promise<CleSalon | null>;
};

export type AppareilSalon = { idUtilisateur: string; cle: string };

export function creerChiffrementDm(
  coffre: CoffreCles,
  annuaire: AnnuaireCles,
  idCompte?: string,
  memoire?: MemoireAppareils
): ChiffrementDm {
  let paire: Promise<PaireCles> | null = null;
  const cles = new Map<string, Promise<FicheCles>>();
  let archives: Promise<PaireCles[]> | null = null;
  let restauration = Promise.resolve();
  const clesArchivees = (): Promise<PaireCles[]> => {
    archives ??= (coffre.lireArchives?.() ?? Promise.resolve([])).catch(
      (erreur: unknown) => {
        archives = null;
        throw erreur;
      }
    );
    return archives;
  };

  let epoque = 0;
  const preparerPaire = async (): Promise<PaireCles> => {
    const debut = epoque;
    const existante = await coffre.lire();
    if (debut !== epoque) throw new Error('ERR_SESSION_EXPIREE');
    const retenue = existante ?? genererPaireCles();
    if (!existante) await coffre.ecrire(retenue);
    if (debut !== epoque) throw new Error('ERR_SESSION_EXPIREE');
    await annuaire.publier(retenue.publique);
    return retenue;
  };

  const maPaire = (): Promise<PaireCles> => {
    paire ??= preparerPaire().catch((erreur: unknown) => {
      paire = null;
      throw erreur;
    });
    return paire;
  };

  const maPaireOuAucune = async (): Promise<PaireCles | null> => {
    try {
      return await maPaire();
    } catch (erreur) {
      const illisible = await coffre.lire().then(
        () => false,
        () => true
      );
      if (!illisible) throw erreur;
      return null;
    }
  };

  const ficheDe = (idUtilisateur: string): Promise<FicheCles> => {
    let liste = cles.get(idUtilisateur);
    if (!liste) {
      liste = annuaire.lister(idUtilisateur).then(
        (resultat) => {
          if (resultat.cles.length === 0) cles.delete(idUtilisateur);
          return resultat;
        },
        (erreur: unknown) => {
          cles.delete(idUtilisateur);
          throw erreur;
        }
      );
      cles.set(idUtilisateur, liste);
    }
    return liste;
  };
  const clesDe = async (idUtilisateur: string): Promise<string[]> =>
    (await ficheDe(idUtilisateur)).cles;
  const clesConnuesDe = async (idUtilisateur: string): Promise<string[]> => {
    const fiche = await ficheDe(idUtilisateur);
    return [...fiche.cles, ...fiche.historiques];
  };
  const nouveauxAppareils = async (
    idUtilisateur: string
  ): Promise<{ actuelles: string[]; nouvelles: string[] }> => {
    cles.delete(idUtilisateur);
    const [actuelles, connues, moi] = await Promise.all([
      clesDe(idUtilisateur),
      memoire?.lire(idUtilisateur) ?? Promise.resolve(null),
      idUtilisateur === idCompte ? maPaireOuAucune() : Promise.resolve(null),
    ]);
    if (!connues) {
      await memoire?.ecrire(idUtilisateur, actuelles);
      return { actuelles, nouvelles: [] };
    }
    return {
      actuelles,
      nouvelles: actuelles.filter(
        (cle) => !connues.includes(cle) && cle !== moi?.publique
      ),
    };
  };

  const ouvrirAvecAnnuaire = async (
    message: MessageChiffrable,
    ouvrir: typeof dechiffrerMessage
  ): Promise<string | null> => {
    const moi = await maPaireOuAucune();
    const enveloppe = lireEnveloppe(message.content);
    if (!enveloppe) return null;
    const disponibles =
      moi &&
      typeof enveloppe.k[moi.publique] === 'string' &&
      idCompte !== message.senderId
        ? []
        : await clesArchivees();
    const appareils = moi ? [moi, ...disponibles] : disponibles;
    const destinataire = appareils.find(
      (appareil) => typeof enveloppe.k[appareil.publique] === 'string'
    );
    if (!destinataire) return null;
    const clesLocales =
      idCompte === message.senderId
        ? appareils.map((appareil) => appareil.publique)
        : [];
    const tenter = async () =>
      ouvrir(message.content, destinataire, [
        ...clesLocales,
        ...(await clesConnuesDe(message.senderId)),
      ]);
    const essai = await tenter();
    if (essai !== null) return essai;
    cles.delete(message.senderId);
    return tenter();
  };

  return {
    async chiffrer(monId, destinataireId, texte) {
      cles.delete(monId);
      cles.delete(destinataireId);
      const [moi, siennes, miennes] = await Promise.all([
        maPaire(),
        clesDe(destinataireId),
        clesDe(monId),
      ]);
      if (siennes.length === 0) throw new DestinataireSansCle(destinataireId);
      return {
        content: chiffrerMessage(texte, moi, [
          ...siennes,
          ...miennes,
          moi.publique,
        ]),
        chiffre: true,
      };
    },

    async chiffrerPour(monId, destinataires, texte) {
      const ids = [...new Set(destinataires)].filter((id) => id !== monId);
      const [moi, miennes, ...listes] = await Promise.all([
        maPaire(),
        annuaire.lister(monId).then((fiche) => fiche.cles),
        ...ids.map((id) => annuaire.lister(id).then((fiche) => fiche.cles)),
      ]);
      const absent = listes.findIndex((liste) => liste.length === 0);
      if (absent !== -1) throw new DestinataireSansCle(ids[absent]);
      const appareils = [
        ...new Set([moi.publique, ...miennes, ...listes.flat()]),
      ];
      if (appareils.length > 20) throw new Error('ERR_GROUP_TOO_MANY_DEVICES');
      return { content: chiffrerMessage(texte, moi, appareils), chiffre: true };
    },

    async dechiffrer(message) {
      if (!message.chiffre) return message.content;
      return ouvrirAvecAnnuaire(message, dechiffrerMessage);
    },

    async preuveSignalement(message) {
      if (!message.chiffre) return null;
      return ouvrirAvecAnnuaire(message, cleDuMessage);
    },

    async cleAppareil() {
      return (await maPaire()).publique;
    },

    async scellerCleSalon(salonId, cleSalon, destinataires) {
      const moi = await maPaire();
      const verifiees: string[] = [];
      const refuses: string[] = [];
      for (const { idUtilisateur, cle } of destinataires) {
        let connues = await clesDe(idUtilisateur);
        if (!connues.includes(cle)) {
          cles.delete(idUtilisateur);
          connues = await clesDe(idUtilisateur);
        }
        if (connues.includes(cle)) verifiees.push(cle);
        else refuses.push(idUtilisateur);
      }
      return {
        contenu: verifiees.length
          ? scellerCleSalon(cleSalon, salonId, moi, verifiees)
          : null,
        refuses,
      };
    },

    async ouvrirCleSalon(salonId, contenu, emetteurId) {
      const moi = await maPaire();
      const tenter = async () =>
        ouvrirCleSalon(contenu, salonId, moi, await clesDe(emetteurId));
      const essai = await tenter();
      if (essai !== null) return essai;
      cles.delete(emetteurId);
      return tenter();
    },

    async numeroSecurite(monId, autreId) {
      const moi = await maPaire();
      cles.delete(monId);
      cles.delete(autreId);
      const [miennes, siennes] = await Promise.all([
        clesDe(monId),
        clesDe(autreId),
      ]);
      if (siennes.length === 0) return null;
      return numeroSecurite([...miennes, moi.publique], siennes);
    },

    async appareils(idUtilisateur) {
      cles.delete(idUtilisateur);
      return (await ficheDe(idUtilisateur)).appareils;
    },

    async appareilsChanges(idUtilisateur) {
      return (await nouveauxAppareils(idUtilisateur)).nouvelles.length > 0;
    },

    async accepterAppareils(idUtilisateur) {
      const { actuelles } = await nouveauxAppareils(idUtilisateur);
      await memoire?.ecrire(idUtilisateur, actuelles);
    },

    async preparer() {
      await maPaire();
      if (idCompte) await nouveauxAppareils(idCompte).catch(() => undefined);
    },

    async sauvegarder(idUtilisateur) {
      const moi = await maPaire();
      const paires = validerPaires([
        moi,
        ...(await clesArchivees()).filter(
          (appareil) => appareil.publique !== moi.publique
        ),
      ]);
      const code = genererCodeRecuperation();
      return {
        code,
        id: idSauvegardeDm(code),
        enveloppe: scellerSauvegardeDm(idUtilisateur, paires, code),
      };
    },

    async restaurer(idUtilisateur, enveloppe, code) {
      const recues = ouvrirSauvegardeDm(idUtilisateur, enveloppe, code);
      const debut = epoque;
      const operation = restauration.then(async () => {
        if (!coffre.ecrireArchives)
          throw new Error('RECOVERY_STORAGE_UNAVAILABLE');
        let illisible = false;
        const moi = await coffre.lire().catch(() => {
          illisible = true;
          return null;
        });
        const uniques = new Map(
          [...(await clesArchivees()), ...recues].map((appareil) => [
            appareil.publique,
            appareil,
          ])
        );
        if (moi) uniques.delete(moi.publique);
        const paires = [...uniques.values()];
        if (paires.length + (moi || illisible ? 1 : 0) > MAX_CLES_SAUVEGARDE)
          throw new Error('RECOVERY_KEY_LIMIT');
        if (debut !== epoque) throw new Error('ERR_SESSION_EXPIREE');
        await coffre.ecrireArchives(paires);
        if (debut !== epoque) throw new Error('ERR_SESSION_EXPIREE');
        archives = Promise.resolve(paires);
        if (illisible) {
          await coffre.ecrire(genererPaireCles());
          paire = null;
        }
      });
      restauration = operation.catch(() => undefined);
      return operation;
    },

    oublier() {
      epoque += 1;
      paire = null;
      archives = null;
      cles.clear();
    },
  };
}
