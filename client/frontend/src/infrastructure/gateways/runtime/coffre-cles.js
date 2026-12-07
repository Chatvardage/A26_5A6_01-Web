'use strict';

const fs = require('fs');
const path = require('path');
const { randomUUID } = require('node:crypto');
const { coffreJeton } = require('./jeton');

const CLE_VALIDE = /^[A-Za-z0-9+/]{43}=$/;
const enMemoire = new Map();
const archivesEnMemoire = new Map();

function cheminCles(idUtilisateur) {
  const { app } = require('electron');
  const nom = String(idUtilisateur).replace(/[^A-Za-z0-9_-]/g, '_');
  return path.join(app.getPath('userData'), `cles-appareil-${nom}.json`);
}

function estPaire(valeur) {
  return (
    typeof valeur?.publique === 'string' &&
    CLE_VALIDE.test(valeur.publique) &&
    typeof valeur.privee === 'string' &&
    CLE_VALIDE.test(valeur.privee)
  );
}

function cheminClePublique(idUtilisateur) {
  return cheminCles(idUtilisateur).replace(/\.json$/, '.publique.json');
}

function lireClePublique(idUtilisateur) {
  try {
    const { publique } = JSON.parse(
      fs.readFileSync(cheminClePublique(idUtilisateur), 'utf8')
    );
    return typeof publique === 'string' && CLE_VALIDE.test(publique)
      ? publique
      : null;
  } catch {
    return null;
  }
}

function coffreClesAppareil(idUtilisateur) {
  let aRetirer = null;
  return {
    cleARetirer() {
      const cle = aRetirer;
      aRetirer = null;
      return cle;
    },
    async lire() {
      const memoire = enMemoire.get(idUtilisateur);
      if (memoire) return memoire;
      const coffre = coffreJeton();
      if (!coffre) return null;
      let contenu;
      try {
        contenu = fs.readFileSync(cheminCles(idUtilisateur), 'utf8');
      } catch (erreur) {
        if (erreur?.code === 'ENOENT') return null;
        throw new Error('ERR_COFFRE_ILLISIBLE');
      }
      let paireChiffree;
      try {
        ({ paireChiffree } = JSON.parse(contenu));
      } catch {
        throw new Error('ERR_COFFRE_ILLISIBLE');
      }
      if (typeof paireChiffree !== 'string') {
        throw new Error('ERR_COFFRE_ILLISIBLE');
      }
      let clair;
      try {
        clair = coffre.decryptString(Buffer.from(paireChiffree, 'base64'));
      } catch {
        throw new Error('ERR_COFFRE_ILLISIBLE');
      }
      let paire;
      try {
        paire = JSON.parse(clair);
      } catch {
        throw new Error('ERR_COFFRE_ILLISIBLE');
      }
      if (!estPaire(paire)) throw new Error('ERR_COFFRE_ILLISIBLE');
      return paire;
    },
    async lireArchives() {
      const coffre = coffreJeton();
      if (!coffre) return archivesEnMemoire.get(idUtilisateur) ?? [];
      const chemin = cheminCles(idUtilisateur).replace(
        /\.json$/,
        '.archives.json'
      );
      try {
        const chiffre = fs.readFileSync(chemin);
        const paires = JSON.parse(coffre.decryptString(chiffre));
        if (!Array.isArray(paires) || !paires.every(estPaire)) {
          throw new Error('RECOVERY_STORAGE_UNAVAILABLE');
        }
        return paires;
      } catch (erreur) {
        if (erreur?.code === 'ENOENT') return [];
        throw erreur;
      }
    },
    async ecrireArchives(paires) {
      const coffre = coffreJeton();
      if (!coffre) {
        archivesEnMemoire.set(idUtilisateur, paires);
        return;
      }
      const chemin = cheminCles(idUtilisateur).replace(
        /\.json$/,
        '.archives.json'
      );
      const temporaire = `${chemin}.${randomUUID()}`;
      try {
        fs.writeFileSync(
          temporaire,
          coffre.encryptString(JSON.stringify(paires)),
          {
            mode: 0o600,
            flag: 'wx',
          }
        );
        fs.renameSync(temporaire, chemin);
      } finally {
        fs.rmSync(temporaire, { force: true });
      }
    },
    async ecrire(paire) {
      const coffre = coffreJeton();
      if (!coffre) {
        aRetirer = lireClePublique(idUtilisateur);
        enMemoire.set(idUtilisateur, paire);
        fs.writeFileSync(
          cheminClePublique(idUtilisateur),
          JSON.stringify({ publique: paire.publique }),
          { encoding: 'utf8', mode: 0o600 }
        );
        return;
      }
      aRetirer = lireClePublique(idUtilisateur);
      const chemin = cheminCles(idUtilisateur);
      const temporaire = `${chemin}.${randomUUID()}`;
      try {
        fs.writeFileSync(
          temporaire,
          JSON.stringify({
            paireChiffree: coffre
              .encryptString(JSON.stringify(paire))
              .toString('base64'),
          }),
          { encoding: 'utf8', mode: 0o600, flag: 'wx' }
        );
        fs.renameSync(temporaire, chemin);
      } finally {
        fs.rmSync(temporaire, { force: true });
      }
      fs.chmodSync(chemin, 0o600);
      fs.rmSync(cheminClePublique(idUtilisateur), { force: true });
    },
  };
}

function memoireAppareils(idUtilisateur) {
  const chemin = () =>
    cheminCles(idUtilisateur).replace(/\.json$/, '.contacts.json');
  const lireTout = () => {
    try {
      const contenu = JSON.parse(fs.readFileSync(chemin(), 'utf8'));
      return contenu && typeof contenu === 'object' ? contenu : {};
    } catch {
      return {};
    }
  };
  return {
    async lire(contact) {
      const cles = lireTout()[contact];
      return Array.isArray(cles) && cles.every((cle) => CLE_VALIDE.test(cle))
        ? cles
        : null;
    },
    async ecrire(contact, cles) {
      fs.writeFileSync(
        chemin(),
        JSON.stringify({ ...lireTout(), [contact]: cles }),
        { encoding: 'utf8', mode: 0o600 }
      );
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
            if (annuaire.compteConnecte() !== idUtilisateur)
              throw new Error('ERR_SESSION_EXPIREE');
          }
          await annuaire.publier(cle);
        },
      },
      idUtilisateur,
      memoireAppareils(idUtilisateur)
    );
  };
}

function oublierClesEnMemoire(idUtilisateur) {
  enMemoire.delete(idUtilisateur);
  archivesEnMemoire.delete(idUtilisateur);
}

module.exports = {
  coffreClesAppareil,
  memoireAppareils,
  creerFabriqueChiffrement,
  oublierClesEnMemoire,
};
