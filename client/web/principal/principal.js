'use strict';

const { etat, THEMES_SUPPORTEES } = require('../../frontend/src/main/contexte');
const { LANGUES_DISPONIBLES, LANGUE_PAR_DEFAUT } = require('../../frontend/src/i18n/i18n.js');
require('./telemetrie-electron');
const { chatGateway, configurationApi } = require('./gateway');
const { invoquer, ecouter, envelopperCanal } = require('./securite');
const { createWindow, afficherPageConnexion } = require('./fenetre');
const { coordonnerSessions } = require('./sessions-onglets');
const { demanderPermissionNotifications } = require('./notifications');
const { sontCouleursPersoAcceptees } = require('../../frontend/src/main/apparence');
require('../../frontend/src/main/preferences');
require('../../frontend/src/main/session');
require('../../frontend/src/main/canaux-donnees');
require('./vocal');
require('./fichiers');
const { surveillerReseauSysteme } = require('./reseau');
const { CLE_SESSION } = require('./stockage-session');
const { appliquerAuxNouveauxComptes, preferencesNavigateur } = require('./preferences-navigateur');

const CLE_PREFERENCES = 'chatvardage.preferences';

function restaurerPreferencesLocales() {
  try {
    const sauvegarde = JSON.parse(window.localStorage.getItem(CLE_PREFERENCES) ?? 'null');
    if (THEMES_SUPPORTEES.includes(sauvegarde?.theme)) {
      etat.themeActuel = sauvegarde.theme;
    }
    if (
      sauvegarde?.couleursPerso !== undefined &&
      sontCouleursPersoAcceptees(sauvegarde.couleursPerso)
    ) {
      etat.couleursPersoActuelles = sauvegarde.couleursPerso;
    }
    if (LANGUES_DISPONIBLES.includes(sauvegarde?.langue)) {
      etat.langueActuelle = sauvegarde.langue;
    }
  } catch {
    return;
  }
}

function preferencesVisiteur() {
  return preferencesNavigateur({
    supportees: LANGUES_DISPONIBLES,
    parDefaut: LANGUE_PAR_DEFAUT,
  });
}

function sessionMemorisee() {
  try {
    return Boolean(window.localStorage.getItem(CLE_SESSION));
  } catch {
    return false;
  }
}

function initialiserPreferences() {
  if (sessionMemorisee()) {
    restaurerPreferencesLocales();
    return;
  }
  const { langue, theme } = preferencesVisiteur();
  etat.langueActuelle = langue;
  etat.themeActuel = theme;
}

function revenirAuxPreferencesVisiteur() {
  const { langue, theme } = preferencesVisiteur();
  etat.langueChoisieAvantConnexion = null;
  invoquer('preferences:modifier', { langue, theme }).catch(() => undefined);
}

function suivreLesDeconnexions() {
  for (const canal of [
    'session:deconnexion',
    'session:deconnexion-partout',
    'profil:supprimer-compte',
  ]) {
    envelopperCanal(canal, (action) => async (donnees) => {
      const resultat = await action(donnees);
      if (!chatGateway.obtenirUtilisateurConnecte()) {
        revenirAuxPreferencesVisiteur();
      }
      return resultat;
    });
  }
  chatGateway.on('session-expiree', revenirAuxPreferencesVisiteur);
}

function memoriserPreferencesLocales() {
  try {
    window.localStorage.setItem(
      CLE_PREFERENCES,
      JSON.stringify({
        theme: etat.themeActuel,
        couleursPerso: etat.couleursPersoActuelles,
        langue: etat.langueActuelle,
      }),
    );
  } catch {
    return;
  }
}

function suivreLangueDeLaPage() {
  document.documentElement.lang = etat.langueActuelle;
}

function demarrer(cadre) {
  initialiserPreferences();
  suivreLangueDeLaPage();
  appliquerAuxNouveauxComptes({ envelopperCanal, invoquer, etat });
  suivreLesDeconnexions();
  window.chatvardagePont = Object.freeze({
    invoquer,
    ecouter,
    demanderPermissionNotifications,
  });
  createWindow(cadre);
  const fenetre = etat.mainWindow;
  const envoyerOrigine = fenetre.webContents.send;
  fenetre.webContents.send = (canal, donnees) => {
    if (canal === 'preferences:change') {
      memoriserPreferencesLocales();
      suivreLangueDeLaPage();
    }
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
  console.log(`[Chatvardage] Gateway actif : ${configurationApi.baseUrlHttp}`);
  return chatGateway;
}

module.exports = { demarrer };
