'use strict';

const { etat, THEMES_SUPPORTEES } = require('../../frontend/src/main/contexte');
const { LANGUES_SUPPORTEES } = require('../../frontend/src/i18n/i18n.js');
require('./telemetrie-electron');
const { chatGateway, configurationApi } = require('./gateway');
const { invoquer, ecouter } = require('./securite');
const { createWindow, afficherPageConnexion } = require('./fenetre');
const { coordonnerSessions } = require('./sessions-onglets');
const { demanderPermissionNotifications } = require('./notifications');
require('../../frontend/src/main/preferences');
require('../../frontend/src/main/session');
require('../../frontend/src/main/canaux-donnees');
const { surveillerReseauSysteme } = require('./reseau');

const CLE_PREFERENCES = 'chatvardage.preferences';

function restaurerPreferencesLocales() {
  try {
    const sauvegarde = JSON.parse(window.localStorage.getItem(CLE_PREFERENCES) ?? 'null');
    if (THEMES_SUPPORTEES.includes(sauvegarde?.theme)) {
      etat.themeActuel = sauvegarde.theme;
    }
    if (LANGUES_SUPPORTEES.includes(sauvegarde?.langue)) {
      etat.langueActuelle = sauvegarde.langue;
    }
  } catch {
    return;
  }
}

function memoriserPreferencesLocales() {
  try {
    window.localStorage.setItem(
      CLE_PREFERENCES,
      JSON.stringify({ theme: etat.themeActuel, langue: etat.langueActuelle }),
    );
  } catch {
    return;
  }
}

function demarrer(cadre) {
  restaurerPreferencesLocales();
  window.chatvardagePont = Object.freeze({
    invoquer,
    ecouter,
    demanderPermissionNotifications,
  });
  createWindow(cadre);
  const fenetre = etat.mainWindow;
  const envoyerOrigine = fenetre.webContents.send;
  fenetre.webContents.send = (canal, donnees) => {
    if (canal === 'preferences:change') memoriserPreferencesLocales();
    envoyerOrigine(canal, donnees);
  };
  surveillerReseauSysteme();
  coordonnerSessions(chatGateway, {
    quandDeconnecte: () => {
      invoquer('session:deconnexion')
        .catch(() => undefined)
        .finally(afficherPageConnexion);
    },
    quandAutreCompte: () => window.location.reload(),
    quandConnecte: () => window.location.reload(),
  });
  console.log(`[ChatVardage] Gateway actif : ${configurationApi.baseUrlHttp}`);
  return chatGateway;
}

module.exports = { demarrer };
