'use strict';

const NOM_BASE = 'chatvardage-coffre';
const MAGASIN = 'cles';
const CLE_ENVELOPPE = 'enveloppe';
const CLE_VALIDE = /^[A-Za-z0-9+/]{43}=$/;

const enMemoire = new Map();
const archivesEnMemoire = new Map();
const contactsEnMemoire = new Map();
let baseOuverte = null;
let coffreActif = true;

function estPaire(valeur) {
  return (
    typeof valeur?.publique === 'string' &&
    CLE_VALIDE.test(valeur.publique) &&
    typeof valeur.privee === 'string' &&
    CLE_VALIDE.test(valeur.privee)
  );
}

function requete(demande) {
  return new Promise((resoudre, rejeter) => {
    demande.onsuccess = () => resoudre(demande.result);
    demande.onerror = () => rejeter(demande.error);
  });
}

function ouvrirBase() {
  baseOuverte ??= new Promise((resoudre, rejeter) => {
    if (typeof indexedDB === 'undefined' || !globalThis.crypto?.subtle) {
      rejeter(new Error('ERR_COFFRE_INDISPONIBLE'));
      return;
    }
    const demande = indexedDB.open(NOM_BASE, 1);
    demande.onupgradeneeded = () => demande.result.createObjectStore(MAGASIN);
    demande.onsuccess = () => resoudre(demande.result);
    demande.onerror = () => rejeter(demande.error);
  }).catch((erreur) => {
    baseOuverte = null;
    throw erreur;
  });
  return baseOuverte;
}

async function lireValeur(cle) {
  const base = await ouvrirBase();
  return requete(base.transaction(MAGASIN, 'readonly').objectStore(MAGASIN).get(cle));
}

async function ecrireValeur(cle, valeur) {
  const base = await ouvrirBase();
  return requete(base.transaction(MAGASIN, 'readwrite').objectStore(MAGASIN).put(valeur, cle));
}

async function ajouterValeur(cle, valeur) {
  const base = await ouvrirBase();
  return requete(base.transaction(MAGASIN, 'readwrite').objectStore(MAGASIN).add(valeur, cle));
}

async function obtenirOuCreerCleEnveloppe() {
  const existante = await lireValeur(CLE_ENVELOPPE);
  if (existante) return existante;
  const nouvelle = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ]);
  try {
    await ajouterValeur(CLE_ENVELOPPE, nouvelle);
    return nouvelle;
  } catch (erreur) {
    if (erreur?.name !== 'ConstraintError') throw erreur;
    return lireValeur(CLE_ENVELOPPE);
  }
}

let enveloppeEnCours = null;

function cleEnveloppe() {
  enveloppeEnCours ??= obtenirOuCreerCleEnveloppe().catch((erreur) => {
    enveloppeEnCours = null;
    throw erreur;
  });
  return enveloppeEnCours;
}

async function chiffrer(valeur) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const donnees = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await cleEnveloppe(),
    new TextEncoder().encode(JSON.stringify(valeur)),
  );
  return { iv, donnees };
}

async function dechiffrer(enveloppe) {
  const clair = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: enveloppe.iv },
    await cleEnveloppe(),
    enveloppe.donnees,
  );
  return JSON.parse(new TextDecoder().decode(clair));
}

async function coffreDisponible() {
  try {
    await ouvrirBase();
    coffreActif = true;
  } catch {
    coffreActif = false;
  }
  return coffreActif;
}

function coffrePersistant() {
  return coffreActif;
}

function nomCle(prefixe, idUtilisateur) {
  return `${prefixe}:${idUtilisateur}`;
}

function coffreClesAppareil(idUtilisateur) {
  return {
    cleARetirer() {
      return null;
    },
    async lire() {
      const memoire = enMemoire.get(idUtilisateur);
      if (memoire) return memoire;
      if (!(await coffreDisponible())) return null;
      const enveloppe = await lireValeur(nomCle('paire', idUtilisateur));
      if (!enveloppe) return null;
      let paire;
      try {
        paire = await dechiffrer(enveloppe);
      } catch {
        throw new Error('ERR_COFFRE_ILLISIBLE');
      }
      if (!estPaire(paire)) throw new Error('ERR_COFFRE_ILLISIBLE');
      return paire;
    },
    async ecrire(paire) {
      if (!(await coffreDisponible())) {
        enMemoire.set(idUtilisateur, paire);
        return;
      }
      await ecrireValeur(nomCle('paire', idUtilisateur), await chiffrer(paire));
    },
    async lireArchives() {
      if (!(await coffreDisponible())) return archivesEnMemoire.get(idUtilisateur) ?? [];
      const enveloppe = await lireValeur(nomCle('archives', idUtilisateur));
      if (!enveloppe) return [];
      const paires = await dechiffrer(enveloppe).catch(() => null);
      if (!Array.isArray(paires) || !paires.every(estPaire)) {
        throw new Error('RECOVERY_STORAGE_UNAVAILABLE');
      }
      return paires;
    },
    async ecrireArchives(paires) {
      if (!(await coffreDisponible())) {
        archivesEnMemoire.set(idUtilisateur, paires);
        return;
      }
      await ecrireValeur(nomCle('archives', idUtilisateur), await chiffrer(paires));
    },
  };
}

function memoireAppareils(idUtilisateur) {
  const nom = (contact) => nomCle('contacts', `${idUtilisateur}:${contact}`);
  const contactsMemoire = () => {
    if (!contactsEnMemoire.has(idUtilisateur)) contactsEnMemoire.set(idUtilisateur, new Map());
    return contactsEnMemoire.get(idUtilisateur);
  };
  return {
    async lire(contact) {
      let cles;
      if (await coffreDisponible()) {
        cles = await lireValeur(nom(contact)).catch(() => null);
      } else {
        cles = contactsMemoire().get(contact);
      }
      return Array.isArray(cles) && cles.every((cle) => CLE_VALIDE.test(cle)) ? cles : null;
    },
    async ecrire(contact, cles) {
      if (!(await coffreDisponible())) {
        contactsMemoire().set(contact, cles);
        return;
      }
      await ecrireValeur(nom(contact), cles);
    },
  };
}

function creerFabriqueChiffrement(creerChiffrementDm) {
  return (idUtilisateur, annuaire) => {
    const coffre = coffreClesAppareil(idUtilisateur);
    return creerChiffrementDm(
      coffre,
      {
        lister: annuaire.lister,
        publier: async (cle) => {
          const ancienne = coffre.cleARetirer();
          if (ancienne && ancienne !== cle) {
            await annuaire.retirer(ancienne).catch(() => undefined);
            if (annuaire.compteConnecte() !== idUtilisateur) throw new Error('ERR_SESSION_EXPIREE');
          }
          await annuaire.publier(cle);
        },
      },
      idUtilisateur,
      memoireAppareils(idUtilisateur),
    );
  };
}

function oublierClesEnMemoire(idUtilisateur) {
  enMemoire.delete(idUtilisateur);
  archivesEnMemoire.delete(idUtilisateur);
  contactsEnMemoire.delete(idUtilisateur);
}

module.exports = {
  coffrePersistant,
  memoireAppareils,
  creerFabriqueChiffrement,
  oublierClesEnMemoire,
};
