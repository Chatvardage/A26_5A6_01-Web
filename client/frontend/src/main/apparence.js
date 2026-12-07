'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  contraste,
  resoudreTheme,
  validerCouleursPerso,
} = require('../partage/couleurs.ts');
const personnalisation = require('../partage/personnalisation.json');
const { THEME_PAR_DEFAUT, THEMES_SUPPORTEES } = require('./contexte');

const FICHIER_APPARENCE = 'apparence.json';
const THEME_PERSONNALISE = 'personnalise';
const THEMES_DU_CSS = ['sombre', 'clair'];
const PART_TEXTE_TITRE = 0.4;
const LUMINOSITE_MAX_SCENE = 3;

function estThemeSupporte(theme) {
  return THEMES_SUPPORTEES.includes(theme);
}

function sontCouleursPersoAcceptees(couleursPerso) {
  return (
    couleursPerso === null ||
    validerCouleursPerso(couleursPerso).erreurs.length === 0
  );
}

function baseDuTheme(theme, couleursPerso) {
  if (theme === THEME_PERSONNALISE) {
    return couleursPerso?.base === 'clair' ? 'clair' : 'sombre';
  }
  return estThemeSupporte(theme) && /(^|-)clair$/.test(theme)
    ? 'clair'
    : 'sombre';
}

const CONTRASTE_TEXTE_SUR_ACCENT = 4.5;

function plusContraste(fond, candidats) {
  return candidats.reduce((meilleur, couleur) =>
    contraste(couleur, fond) > contraste(meilleur, fond) ? couleur : meilleur
  );
}

function texteSurAccent(jetons) {
  const themee = plusContraste(jetons.accent, [jetons.texte, jetons.rail]);
  return contraste(themee, jetons.accent) >= CONTRASTE_TEXTE_SUR_ACCENT
    ? themee
    : plusContraste(jetons.accent, ['#ffffff', '#000000']);
}

function melanger(couleur, autre, part) {
  const canal = (valeur, debut) => parseInt(valeur.slice(debut, debut + 2), 16);
  return `#${[1, 3, 5]
    .map((debut) =>
      Math.round(
        canal(couleur, debut) * part + canal(autre, debut) * (1 - part)
      )
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

function meilleurSurTous(fonds, candidats) {
  const minimum = (couleur) =>
    Math.min(...fonds.map((fond) => contraste(couleur, fond)));
  return candidats.reduce((meilleur, couleur) =>
    minimum(couleur) > minimum(meilleur) ? couleur : meilleur
  );
}

function fondsSurvoles(jetons, base) {
  const { source, opacites } = personnalisation.calcules.survol;
  const opacite = opacites[base][1];
  return [jetons.main, jetons.surface, jetons.rail].flatMap((fond) => [
    fond,
    melanger(jetons[source], fond, opacite),
  ]);
}

function texteColore(jetons, base, teinte) {
  const fonds = fondsSurvoles(jetons, base);
  const lisible = (couleur) =>
    fonds.every(
      (fond) => contraste(couleur, fond) >= CONTRASTE_TEXTE_SUR_ACCENT
    );
  const cible = base === 'clair' ? '#000000' : '#ffffff';
  for (let pas = 0; pas <= 100; pas += 1) {
    const couleur = melanger(teinte, cible, 1 - pas / 100);
    if (lisible(couleur)) return couleur;
  }
  return meilleurSurTous(
    [jetons.main, jetons.surface, jetons.rail],
    [jetons.texte, '#ffffff', '#000000']
  );
}

const texteDanger = (jetons, base) => texteColore(jetons, base, jetons.danger);
const texteEnLigne = (jetons, base) => texteColore(jetons, base, jetons.online);

function texteSecondaire(jetons) {
  const fonds = [jetons.main, jetons.surface, jetons.rail];
  for (let pas = 0; pas <= 100; pas += 1) {
    const couleur = melanger(jetons.muted, jetons.texte, 1 - pas / 100);
    if (
      fonds.every(
        (fond) => contraste(couleur, fond) >= CONTRASTE_TEXTE_SUR_ACCENT
      )
    ) {
      return couleur;
    }
  }
  return meilleurSurTous(fonds, [jetons.texte, '#ffffff', '#000000']);
}

function texteSurPrimaire(jetons) {
  return (
    [jetons.surAccent, jetons.texte].find(
      (couleur) =>
        contraste(couleur, jetons.accentStrong) >= CONTRASTE_TEXTE_SUR_ACCENT
    ) ?? plusContraste(jetons.accentStrong, ['#ffffff', '#000000'])
  );
}

function fondBulle(jetons, fond = jetons.neutral) {
  for (let pas = 0; pas <= 100; pas += 1) {
    const couleur = melanger(fond, jetons.main, 1 - pas / 100);
    if (contraste(jetons.texte, couleur) >= CONTRASTE_TEXTE_SUR_ACCENT) {
      return couleur;
    }
  }
  return jetons.main;
}

function texteIndication(jetons) {
  for (let pas = 50; pas <= 100; pas += 1) {
    const couleur = melanger(jetons.texte, jetons.muted, pas / 100);
    if (contraste(couleur, jetons.neutral) >= CONTRASTE_TEXTE_SUR_ACCENT) {
      return couleur;
    }
  }
  return plusContraste(jetons.neutral, [jetons.texte, '#ffffff', '#000000']);
}

function texteBarreTitre(jetons) {
  const melange = melanger(jetons.texte, jetons.muted, PART_TEXTE_TITRE);
  if (contraste(melange, jetons.titlebar) >= CONTRASTE_TEXTE_SUR_ACCENT) {
    return melange;
  }
  return plusContraste(jetons.titlebar, [jetons.texte, '#ffffff', '#000000']);
}

function teinteSceneVocale(jetons, base) {
  const source = base === 'clair' ? jetons.texte : jetons.rail;
  if (contraste(source, '#000000') > LUMINOSITE_MAX_SCENE) return {};
  return {
    '--vocal-scene-theme': melanger(source, '#000000', 0.55),
    '--vocal-tuile-theme': melanger(source, '#000000', 0.85),
  };
}

function variablesCss(theme, jetons, base, toutes = false) {
  if (!toutes && THEMES_DU_CSS.includes(theme)) return {};
  const variables = {};
  for (const { id, css } of personnalisation.jetons) {
    const valeur = jetons[id];
    css.forEach((variable, indice) => {
      variables[variable] = Array.isArray(valeur) ? valeur[indice] : valeur;
    });
  }
  const bulle = fondBulle(jetons);
  variables['--bg-bubble'] = bulle;
  variables['--accent-end'] = fondBulle(jetons, jetons.self);
  variables['--on-primary'] = texteSurPrimaire(jetons);
  variables['--on-accent'] = texteSurAccent(jetons);
  variables['--text-muted'] = texteSecondaire(jetons);
  variables['--titlebar-text'] = texteBarreTitre(jetons);
  variables['--danger-text'] = texteDanger(jetons, base);
  variables['--texte-en-ligne'] = texteEnLigne(jetons, base);
  variables['--placeholder-text'] = texteIndication({
    ...jetons,
    neutral: bulle,
  });
  return { ...variables, ...teinteSceneVocale(jetons, base) };
}

function themeComplet(theme, couleursPerso) {
  const jetons = resoudreTheme(theme, couleursPerso);
  const base = baseDuTheme(theme, couleursPerso);
  return {
    theme,
    couleursPerso,
    base,
    jetons,
    variables: variablesCss(theme, jetons, base),
  };
}

function themeCompletConversation(theme, couleursPerso) {
  if (
    !estThemeSupporte(theme) ||
    (theme === THEME_PERSONNALISE &&
      !sontCouleursPersoAcceptees(couleursPerso ?? null))
  ) {
    return null;
  }
  const jetons = resoudreTheme(theme, couleursPerso ?? null);
  const base = baseDuTheme(theme, couleursPerso ?? null);
  return {
    theme,
    base,
    jetons,
    variables: variablesCss(theme, jetons, base, true),
  };
}

function apercuCouleurs(couleursPerso) {
  const { erreurs, avertissements } = validerCouleursPerso(couleursPerso);
  if (erreurs.length > 0) return { erreurs, avertissements };
  return {
    ...themeComplet(THEME_PERSONNALISE, couleursPerso),
    erreurs,
    avertissements,
  };
}

function idPrereglage(palette, mode) {
  return palette === personnalisation.defaut.palette
    ? mode
    : `${palette}-${mode}`;
}

function catalogueThemes() {
  return personnalisation.palettes.map(({ id }) => ({
    id,
    modes: Object.fromEntries(
      ['sombre', 'clair'].map((mode) => {
        const theme = idPrereglage(id, mode);
        const j = resoudreTheme(theme, null);
        return [
          mode,
          {
            theme,
            apercu: {
              fond: j.main,
              panneau: j.rail,
              surface: j.surface,
              accent: j.accent,
              texte: j.texte,
            },
          },
        ];
      })
    ),
  }));
}

function couleurFond(theme, couleursPerso) {
  return resoudreTheme(theme, couleursPerso).rail;
}

function lireApparenceLocale(dossier) {
  let brut;
  try {
    brut = JSON.parse(
      fs.readFileSync(path.join(dossier, FICHIER_APPARENCE), 'utf8')
    );
  } catch {
    brut = null;
  }
  return {
    theme: estThemeSupporte(brut?.theme) ? brut.theme : THEME_PAR_DEFAUT,
    couleursPerso: sontCouleursPersoAcceptees(brut?.couleursPerso)
      ? brut.couleursPerso
      : null,
  };
}

function ecrireApparenceLocale(dossier, { theme, couleursPerso }) {
  try {
    fs.writeFileSync(
      path.join(dossier, FICHIER_APPARENCE),
      JSON.stringify({ theme, couleursPerso })
    );
  } catch {}
}

module.exports = {
  FICHIER_APPARENCE,
  estThemeSupporte,
  sontCouleursPersoAcceptees,
  baseDuTheme,
  texteSurAccent,
  texteSurPrimaire,
  fondBulle,
  texteBarreTitre,
  texteDanger,
  texteEnLigne,
  fondsSurvoles,
  texteIndication,
  themeComplet,
  themeCompletConversation,
  catalogueThemes,
  apercuCouleurs,
  couleurFond,
  lireApparenceLocale,
  ecrireApparenceLocale,
};
