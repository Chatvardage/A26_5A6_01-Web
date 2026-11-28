'use strict';

(function (global) {
  const JETONS_MODIFIABLES = Object.freeze([
    'titlebar',
    'rail',
    'surface',
    'main',
    'self',
    'neutral',
    'accent',
    'accentStrong',
    'muted',
    'texte',
  ]);
  const JETONS_SIMPLES = Object.freeze([
    'main',
    'rail',
    'accent',
    'texte',
    'self',
  ]);
  const GROUPES = Object.freeze([
    { id: 'backgrounds', jetons: ['main', 'rail', 'surface'] },
    { id: 'texts', jetons: ['texte', 'muted'] },
    { id: 'states', jetons: ['accent', 'accentStrong', 'self', 'neutral'] },
    { id: 'titlebar', jetons: ['titlebar'] },
  ]);
  const TAILLE_MAX_IMPORT = 4096;
  const BASES = ['sombre', 'clair'];
  const FORMAT_COULEUR = /^#[0-9a-f]{6}$/i;
  const CLES_AVERTISSEMENT = {
    CONTRASTE_TEXTE: 'theme.editor.warningText',
    CONTRASTE_ACCENT: 'theme.editor.warningAccent',
  };

  function etatDepart(complet) {
    const jetons = {};
    for (const id of JETONS_MODIFIABLES) {
      const couleur = complet?.jetons?.[id];
      if (typeof couleur === 'string' && FORMAT_COULEUR.test(couleur)) {
        jetons[id] = couleur.toLowerCase();
      }
    }
    return {
      base: BASES.includes(complet?.base) ? complet.base : 'sombre',
      jetons,
    };
  }

  function modifierJeton(etat, id, couleur) {
    if (!JETONS_MODIFIABLES.includes(id) || !FORMAT_COULEUR.test(couleur)) {
      return etat;
    }
    return { ...etat, jetons: { ...etat.jetons, [id]: couleur.toLowerCase() } };
  }

  function couleursPerso(etat) {
    return { base: etat.base, jetons: { ...etat.jetons } };
  }

  function sontEgaux(a, b) {
    return (
      JSON.stringify(couleursPerso(a)) === JSON.stringify(couleursPerso(b))
    );
  }

  function messagesAvertissement(avertissements, t, langue = 'fr') {
    const ratioLocal = new Intl.NumberFormat(langue, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const minimumLocal = new Intl.NumberFormat(langue);
    return (avertissements ?? [])
      .filter(({ code }) => code in CLES_AVERTISSEMENT)
      .map(({ code, ratio, minimum }) =>
        t(CLES_AVERTISSEMENT[code], {
          ratio: ratioLocal.format(ratio),
          minimum: minimumLocal.format(minimum),
        })
      );
  }

  function contenuExport(etat) {
    return `${JSON.stringify(couleursPerso(etat), null, 2)}\n`;
  }

  function lireImport(texte, taille) {
    if (taille > TAILLE_MAX_IMPORT) {
      return { cleErreur: 'theme.editor.importTooLarge' };
    }
    try {
      return { couleursPerso: JSON.parse(texte) };
    } catch {
      return { cleErreur: 'theme.editor.importInvalid' };
    }
  }

  function cleErreurValidation(erreurs) {
    const [premiere] = erreurs ?? [];
    return premiere ? `errors.ERR_${premiere.code}` : null;
  }

  global.EditeurCouleurs = Object.freeze({
    JETONS_MODIFIABLES,
    JETONS_SIMPLES,
    GROUPES,
    TAILLE_MAX_IMPORT,
    etatDepart,
    modifierJeton,
    couleursPerso,
    sontEgaux,
    messagesAvertissement,
    contenuExport,
    lireImport,
    cleErreurValidation,
  });
})(globalThis);
