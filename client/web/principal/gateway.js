'use strict';

const {
  RealGatewayRuntime,
} = require('../../frontend/src/infrastructure/gateways/RealGatewayRuntime.js');
const {
  obtenirConfiguration,
} = require('../../frontend/src/infrastructure/config/ConfigurationApi.js');
const { creerChiffrementDm } = require('../../frontend/src/partage/chiffrement.ts');
const { creerFabriqueChiffrement, oublierClesEnMemoire } = require('./coffre-cles');
const { chargerSessionPersiste, sauvegarderSessionPersiste } = require('./stockage-session');

const configurationApi = obtenirConfiguration({ empaquetee: true });
const chatGateway = new RealGatewayRuntime(configurationApi, {
  fabriqueChiffrement: creerFabriqueChiffrement(creerChiffrementDm),
  oublierClesAppareil: oublierClesEnMemoire,
  chargerSessionPersiste,
  sauvegarderSessionPersiste,
});

module.exports = { chatGateway, configurationApi };
