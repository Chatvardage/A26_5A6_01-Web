'use strict';

const { etat, cleanText, envoyerVersRenderer } = require('../../frontend/src/main/contexte');
const { couleurFond } = require('../../frontend/src/main/apparence');
const { exposerCanal, envoyer, oublierEcouteurs } = require('./securite');

const RACINE_PAGES = '/app/src/presentation/pages/';
const PAGE_CONNEXION = '/app/connexion/';
const PAGES_AUTORISEES = new Set(['index.html', 'message-prive.html', 'profil.html']);
function couleurFondFenetre() {
  return couleurFond(etat.themeActuel, etat.couleursPersoActuelles);
}

let cadre = null;

function naviguerVers(url) {
  if (!cadre) return;
  oublierEcouteurs();
  cadre.contentWindow.location.replace(url);
}

function fenetreEstFocusee() {
  return document.visibilityState === 'visible' && document.hasFocus();
}

function createWindow(element) {
  cadre = element;
  const fenetre = {
    isDestroyed: () => false,
    isFocused: fenetreEstFocusee,
    isMinimized: () => document.visibilityState !== 'visible',
    focus: () => window.focus(),
    show: () => window.focus(),
    flashFrame() {},
    setBackgroundColor(couleur) {
      document.documentElement.style.backgroundColor = couleur;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', couleur);
    },
    webContents: { send: envoyer },
  };
  fenetre.setBackgroundColor(couleurFondFenetre());
  etat.mainWindow = fenetre;
  etat.fenetreEstFocusee = fenetreEstFocusee();

  const actualiserFocus = () =>
    setTimeout(() => {
      const focusee = fenetreEstFocusee();
      if (focusee === etat.fenetreEstFocusee) return;
      etat.fenetreEstFocusee = focusee;
      envoyerVersRenderer('window:focus-changed', focusee);
    }, 0);
  window.addEventListener('focus', actualiserFocus);
  window.addEventListener('blur', actualiserFocus);
  document.addEventListener('visibilitychange', actualiserFocus);
  cadre.addEventListener('load', () => {
    try {
      cadre.contentWindow.addEventListener('focus', actualiserFocus);
      cadre.contentWindow.addEventListener('blur', actualiserFocus);
    } catch {
      return;
    }
    actualiserFocus();
  });

  afficherPageConnexion();
  return fenetre;
}

function afficherPageConnexion() {
  naviguerVers(PAGE_CONNEXION);
}

exposerCanal('navigation:tableau-de-bord', () => {
  naviguerVers(`${RACINE_PAGES}index.html`);
});

exposerCanal('navigation:connexion', () => {
  afficherPageConnexion();
});

exposerCanal('navigate', (page) => {
  if (typeof page !== 'string' || !PAGES_AUTORISEES.has(page)) {
    throw new Error('Page de navigation invalide');
  }
  naviguerVers(`${RACINE_PAGES}${page}`);
});

const TYPES_CIBLE_NAVIGATION = new Set([
  'salon',
  'serveur',
  'prive',
  'ajout-serveur',
  'invitations',
]);

exposerCanal('navigation:superposition-demande', (page) => {
  if (typeof page !== 'string' || !PAGES_AUTORISEES.has(page)) {
    throw new Error('Page de navigation invalide');
  }
  envoyer('navigation:superposition', page);
});

exposerCanal('navigation:definir-cible', ({ type, id, messageId }) => {
  if (!TYPES_CIBLE_NAVIGATION.has(type)) {
    etat.cibleNavigation = null;
    return false;
  }
  etat.cibleNavigation = {
    type,
    id: cleanText(id, 120) || null,
    messageId: cleanText(messageId, 120) || null,
  };
  return true;
});

exposerCanal('navigation:prendre-cible', ({ types }) => {
  const cible = etat.cibleNavigation;
  if (!cible || !Array.isArray(types) || !types.includes(cible.type)) {
    return null;
  }
  etat.cibleNavigation = null;
  return cible;
});

exposerCanal('fenetre:reduire', () => undefined);
exposerCanal('fenetre:agrandir', () => false);
exposerCanal('fenetre:fermer', () => undefined);
exposerCanal('fenetre:est-maximisee', () => false);

module.exports = {
  PAGE_CONNEXION,
  RACINE_PAGES,
  couleurFondFenetre,
  createWindow,
  afficherPageConnexion,
};
