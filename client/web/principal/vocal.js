'use strict';

const { chatGateway } = require('./gateway');
const { exposerCanal } = require('./securite');

exposerCanal('vocal:jeton', ({ salonId }) => chatGateway.obtenirJetonVocal({ salonId }));
exposerCanal('vocal:presence', ({ serveurId }) => chatGateway.presenceVocale({ serveurId }));
exposerCanal('vocal:cle-appareil', () => chatGateway.cleAppareilVocal());
exposerCanal('vocal:sceller-cle-salon', (donnees) => chatGateway.scellerCleSalonVocal(donnees));
exposerCanal('vocal:ouvrir-cle-salon', (donnees) => chatGateway.ouvrirCleSalonVocal(donnees));
exposerCanal('vocal:sources-ecran', () => null);
exposerCanal('vocal:choisir-source', ({ sourceId }) => typeof sourceId === 'string');
