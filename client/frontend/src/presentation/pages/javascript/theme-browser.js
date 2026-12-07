'use strict';

(function (global) {
  let themeActuel = 'sombre';
  let numeroDemande = 0;
  let variablesPosees = [];
  let cleAppliquee = null;

  const MODES = ['sombre', 'clair'];
  const THEME_PERSONNALISE = 'personnalise';
  const CLEF_CACHE = 'chatvardage:theme';
  const racine = global.document.documentElement;

  function modeDuTheme(theme, couleursPerso) {
    if (theme === THEME_PERSONNALISE) {
      return couleursPerso?.base === 'clair' ? 'clair' : 'sombre';
    }
    return /(^|-)clair$/.test(theme) ? 'clair' : 'sombre';
  }

  function poserBase(base) {
    racine.dataset.theme = base;
    racine.style.colorScheme = base === 'clair' ? 'light' : 'dark';
  }

  function poserVariables(variables) {
    for (const variable of variablesPosees) {
      racine.style.removeProperty(variable);
    }
    variablesPosees = [];
    for (const [variable, valeur] of Object.entries(variables)) {
      if (!variable.startsWith('--') || typeof valeur !== 'string') continue;
      racine.style.setProperty(variable, valeur);
      variablesPosees.push(variable);
    }
  }

  function estApparenceValide(apparence) {
    return (
      MODES.includes(apparence?.base) &&
      typeof apparence.variables === 'object' &&
      apparence.variables !== null
    );
  }

  function cleTheme(theme, couleursPerso) {
    return JSON.stringify([theme, couleursPerso ?? null]);
  }

  function appliquerApparence(apparence) {
    cleAppliquee = cleTheme(apparence.theme, apparence.couleursPerso);
    poserBase(apparence.base);
    poserVariables(apparence.variables);
    try {
      global.localStorage.setItem(
        CLEF_CACHE,
        JSON.stringify({ base: apparence.base, variables: apparence.variables })
      );
    } catch {}
  }

  async function chargerThemeComplet(theme) {
    const numero = ++numeroDemande;
    try {
      const complet = await global.electronAPI.obtenirThemeComplet();
      if (
        numero === numeroDemande &&
        complet?.theme === theme &&
        estApparenceValide(complet)
      ) {
        appliquerApparence(complet);
      }
    } catch {}
  }

  function appliquerTheme(theme, couleursPerso) {
    if (typeof theme !== 'string' || theme === '') return Promise.resolve();
    themeActuel = theme;
    poserBase(modeDuTheme(theme, couleursPerso));
    if (cleTheme(theme, couleursPerso) === cleAppliquee) {
      numeroDemande += 1;
      return Promise.resolve();
    }
    return chargerThemeComplet(theme);
  }

  racine.classList.add('i18n-en-attente');
  global.setTimeout(() => racine.classList.remove('i18n-en-attente'), 1500);

  racine.classList.add('page-en-chargement');
  function pagePrete() {
    racine.classList.remove('page-en-chargement');
  }
  global.setTimeout(pagePrete, 2000);

  try {
    const cache = JSON.parse(global.localStorage.getItem(CLEF_CACHE));
    if (estApparenceValide(cache)) {
      poserBase(cache.base);
      poserVariables(cache.variables);
    }
  } catch {}

  function obtenirTheme() {
    return themeActuel;
  }

  async function initialiserDepuisElectronAPI(electronAPI) {
    const numero = ++numeroDemande;
    try {
      const complet = await electronAPI.obtenirThemeComplet();
      if (numero === numeroDemande && estApparenceValide(complet)) {
        themeActuel = complet.theme;
        appliquerApparence(complet);
      }
    } catch {}
    return themeActuel;
  }

  function apercu(complet) {
    if (!estApparenceValide(complet)) return false;
    numeroDemande += 1;
    cleAppliquee = null;
    poserBase(complet.base);
    poserVariables(complet.variables);
    return true;
  }

  function annulerApercu() {
    return initialiserDepuisElectronAPI(global.electronAPI);
  }

  global.ThemeManager = Object.freeze({
    appliquerTheme,
    apercu,
    annulerApercu,
    obtenirTheme,
    initialiserDepuisElectronAPI,
    pagePrete,
  });
})(window);
