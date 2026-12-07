'use strict';

const canaux = new Map();
const ecouteurs = new Map();

function isAppUrl(url) {
  try {
    const analysee = new URL(url, window.location.href);
    return analysee.origin === window.location.origin && analysee.pathname.startsWith('/app/');
  } catch {
    return false;
  }
}

function exposerCanal(nom, action) {
  canaux.set(nom, action);
}

const CLE_RECHARGEMENT = 'chatvardage:rechargement-version';

function doitRecharger(nom, stockage = window.sessionStorage) {
  try {
    if (stockage.getItem(CLE_RECHARGEMENT) === nom) return false;
    stockage.setItem(CLE_RECHARGEMENT, nom);
    return true;
  } catch {
    return false;
  }
}

async function invoquer(nom, donnees) {
  const action = canaux.get(nom);
  if (!action) {
    if (doitRecharger(nom)) window.location.reload();
    throw new Error(`Canal inconnu : ${nom}`);
  }
  return action(donnees === undefined ? {} : structuredClone(donnees));
}

function ecouter(canal, rappel) {
  const liste = ecouteurs.get(canal) ?? new Set();
  liste.add(rappel);
  ecouteurs.set(canal, liste);
  return () => liste.delete(rappel);
}

function envoyer(canal, donnees) {
  for (const rappel of [...(ecouteurs.get(canal) ?? [])]) {
    try {
      rappel(donnees);
    } catch (erreur) {
      console.error(`[Chatvardage] écouteur ${canal} :`, erreur);
    }
  }
}

function envelopperCanal(nom, enveloppe) {
  const action = canaux.get(nom);
  if (!action) throw new Error(`Canal inconnu : ${nom}`);
  canaux.set(nom, enveloppe(action));
}

function oublierEcouteurs() {
  ecouteurs.clear();
}

module.exports = {
  exposerCanal,
  isAppUrl,
  envelopperCanal,
  invoquer,
  ecouter,
  envoyer,
  oublierEcouteurs,
  doitRecharger,
};
