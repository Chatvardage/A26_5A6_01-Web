'use strict';

const canaux = new Map();
const ecouteurs = new Map();

function exposerCanal(nom, action) {
  canaux.set(nom, action);
}

async function invoquer(nom, donnees) {
  const action = canaux.get(nom);
  if (!action) throw new Error(`Canal inconnu : ${nom}`);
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
      console.error(`[ChatVardage] écouteur ${canal} :`, erreur);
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
  envelopperCanal,
  invoquer,
  ecouter,
  envoyer,
  oublierEcouteurs,
};
