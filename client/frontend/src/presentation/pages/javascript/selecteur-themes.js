'use strict';

(function (global) {
  const THEME_PERSONNALISE = 'personnalise';
  const MODES = ['sombre', 'clair'];

  function modeDuTheme(theme, couleursPerso) {
    if (theme === THEME_PERSONNALISE) {
      return couleursPerso?.base === 'clair' ? 'clair' : 'sombre';
    }
    return /(^|-)clair$/.test(theme ?? '') ? 'clair' : 'sombre';
  }

  function remplirApercu(apercu, couleurs) {
    if (!couleurs) {
      apercu.classList.add('theme-preview--personnalise');
      return;
    }
    apercu.style.background = couleurs.fond;
    const [rail, liste, contenu] = apercu.children;
    rail.style.background = couleurs.panneau;
    liste.style.background = couleurs.panneau;
    contenu.style.background = `linear-gradient(${couleurs.surface} 0 30%, transparent 30% 45%, ${couleurs.accent} 45% 55%, transparent 55%)`;
  }

  function construireCarte(document, { theme, nom, couleurs, coche }) {
    const carte = document.createElement('label');
    carte.className = 'choice-card theme-card';
    const choix = document.createElement('input');
    choix.type = 'radio';
    choix.name = 'theme';
    choix.value = theme;
    choix.checked = coche;
    const apercu = document.createElement('span');
    apercu.className = 'theme-preview';
    apercu.setAttribute('aria-hidden', 'true');
    apercu.append(
      document.createElement('span'),
      document.createElement('span'),
      document.createElement('span')
    );
    remplirApercu(apercu, couleurs);
    const titre = document.createElement('span');
    titre.className = 'choice-title';
    titre.textContent = nom;
    carte.append(choix, apercu, titre);
    return carte;
  }

  function cartesVoulues(catalogue, mode, themeActuel, t) {
    const modeAffiche = MODES.includes(mode) ? mode : 'sombre';
    const cartes = catalogue.map(({ id, modes }) => ({
      theme: modes[modeAffiche].theme,
      nom: t(`theme.palettes.${id}`),
      couleurs: modes[modeAffiche].apercu,
      coche: modes[modeAffiche].theme === themeActuel,
    }));
    cartes.push({
      theme: THEME_PERSONNALISE,
      nom: t('theme.custom'),
      couleurs: null,
      coche: themeActuel === THEME_PERSONNALISE,
    });
    return cartes;
  }

  function afficherGrille(conteneur, { catalogue, mode, themeActuel, t }) {
    const voulues = cartesVoulues(catalogue, mode, themeActuel, t);
    const choix = [...conteneur.querySelectorAll('input[name="theme"]')];
    if (
      choix.length === voulues.length &&
      choix.every((element, indice) => element.value === voulues[indice].theme)
    ) {
      choix.forEach((element, indice) => {
        element.checked = voulues[indice].coche;
        element.parentElement.querySelector('.choice-title').textContent =
          voulues[indice].nom;
      });
      return;
    }
    const document = conteneur.ownerDocument;
    const actif = document.activeElement;
    const focusDansGrille = conteneur.contains(actif);
    conteneur.replaceChildren(
      ...voulues.map((carte) => construireCarte(document, carte))
    );
    if (!focusDansGrille) return;
    const nouveaux = [...conteneur.querySelectorAll('input[name="theme"]')];
    (
      nouveaux.find((element) => element.value === actif.value) ??
      nouveaux.find((element) => element.checked) ??
      nouveaux[0]
    ).focus();
  }

  global.SelecteurThemes = Object.freeze({
    THEME_PERSONNALISE,
    modeDuTheme,
    afficherGrille,
  });
})(globalThis);
