'use strict';

const translations = require('./translations.json');
const personnalisation = require('../partage/personnalisation.json');
const {
  LANGUES,
  LANGUE_PAR_DEFAUT,
  resoudreLangue,
} = require('../partage/langues.ts');

const LANGUES_SUPPORTEES = Object.freeze([...LANGUES]);
const LANGUES_DISPONIBLES = Object.freeze(
  LANGUES_SUPPORTEES.filter((code) => Object.hasOwn(translations, code))
);

function chercher(dictionnaire, cle) {
  const brut = cle
    .split('.')
    .reduce(
      (acc, partie) =>
        acc && typeof acc === 'object' ? acc[partie] : undefined,
      dictionnaire
    );
  return typeof brut === 'string' ? brut : undefined;
}

function t(langue, cle, params) {
  let texte =
    chercher(translations[langue], cle) ??
    chercher(translations[LANGUE_PAR_DEFAUT], cle) ??
    cle;

  if (params) {
    for (const cleParam of Object.keys(params)) {
      texte = texte.split(`{${cleParam}}`).join(String(params[cleParam]));
    }
  }

  return texte;
}

function dictionnairesPour(langue) {
  const resolue = resoudreLangue(langue);
  const resultat = {
    [LANGUE_PAR_DEFAUT]: translations[LANGUE_PAR_DEFAUT],
  };
  if (Object.hasOwn(translations, resolue)) {
    resultat[resolue] = translations[resolue];
  }
  return resultat;
}

function descriptionsLangues() {
  return personnalisation.langues.map((langue) => ({
    code: langue.code,
    nomNatif: langue.nomNatif,
    localeIntl: langue.localeIntl,
    direction: langue.direction,
    disponible: LANGUES_DISPONIBLES.includes(langue.code),
  }));
}

module.exports = {
  t,
  LANGUE_PAR_DEFAUT,
  LANGUES_SUPPORTEES,
  LANGUES_DISPONIBLES,
  resoudreLangue,
  dictionnairesPour,
  descriptionsLangues,
};
