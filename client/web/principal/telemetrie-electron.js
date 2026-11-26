'use strict';

const { exposerCanal } = require('./securite');

function effacerContexte() {}

exposerCanal('telemetrie:erreur-page', (donnees) => {
  console.error('[ChatVardage] erreur de page :', donnees);
  return false;
});

module.exports = { effacerContexte };
