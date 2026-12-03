'use strict';

const { exposerCanal } = require('./securite');

const ETAT_NAVIGATEUR = Object.freeze({
  disponible: false,
  bureau: Object.freeze({
    telechargement: '/telechargement/',
    guide: '/guide-beta.html#assistant',
  }),
});
const REFUS = Object.freeze({ ok: false });

exposerCanal('mcp:etat', () => ETAT_NAVIGATEUR);
exposerCanal('mcp:connecter', () => REFUS);
exposerCanal('mcp:deconnecter', () => REFUS);
exposerCanal('mcp:configurer-claude-desktop', () => REFUS);

function deconnecterAssistantMcp() {
  return Promise.resolve();
}

module.exports = { deconnecterAssistantMcp };
