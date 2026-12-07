import personnalisation from './personnalisation.json' with { type: 'json' };

export type Mode = 'sombre' | 'clair';

type Palette = (typeof personnalisation.palettes)[number];

export type JetonDeBase = keyof Palette['sombre'];

export type ThemeComplet = Record<JetonDeBase, string> & {
  bordure: string;
  survol: string[];
};

export type CouleursPerso = {
  base: Mode;
  jetons: Partial<Record<string, string>>;
};

export type CodeErreurCouleurs =
  | 'COULEURS_PERSO_TROP_GRAND'
  | 'COULEURS_PERSO_FORMAT'
  | 'COULEURS_PERSO_JETON_INCONNU'
  | 'COULEURS_PERSO_COULEUR_INVALIDE';

export type ErreurCouleurs = { code: CodeErreurCouleurs; jeton?: string };

export type AvertissementCouleurs = {
  code: 'CONTRASTE_TEXTE' | 'CONTRASTE_ACCENT';
  ratio: number;
  minimum: number;
};

export type ResultatValidation = {
  erreurs: ErreurCouleurs[];
  avertissements: AvertissementCouleurs[];
};

export const TAILLE_MAX_COULEURS_PERSO = 4096;
export const CONTRASTE_TEXTE_MINIMUM = 4.5;
export const CONTRASTE_ACCENT_MINIMUM = 3;

export const JETONS_MODIFIABLES: readonly string[] = personnalisation.jetons
  .filter((jeton) => jeton.modifiable)
  .map((jeton) => jeton.id);

const FORMAT_COULEUR = /^#[0-9a-fA-F]{6}$/;
const MODES: readonly string[] = ['sombre', 'clair'];
const THEME_PERSONNALISE = 'personnalise';

const emeraude = personnalisation.palettes.find(
  (palette) => palette.id === personnalisation.defaut.palette
) as Palette;

const prereglages = new Map<string, { mode: Mode; palette: Palette }>(
  personnalisation.palettes.flatMap((palette) =>
    (['sombre', 'clair'] as const).map(
      (mode) =>
        [
          palette.id === emeraude.id ? mode : `${palette.id}-${mode}`,
          { mode, palette },
        ] as const
    )
  )
);

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
  return (
    typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur)
  );
}

function luminance(couleur: string): number {
  const [rouge, vert, bleu] = [1, 3, 5].map((debut) => {
    const canal = parseInt(couleur.slice(debut, debut + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rouge + 0.7152 * vert + 0.0722 * bleu;
}

export function contraste(a: string, b: string): number {
  const [claire, foncee] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (claire + 0.05) / (foncee + 0.05);
}

function transparence(couleur: string, opacite: number): string {
  const [rouge, vert, bleu] = [1, 3, 5].map((debut) =>
    parseInt(couleur.slice(debut, debut + 2), 16)
  );
  return `rgba(${rouge}, ${vert}, ${bleu}, ${opacite})`;
}

function completer(
  mode: Mode,
  valeurs: Record<JetonDeBase, string>
): ThemeComplet {
  const { bordure, survol } = personnalisation.calcules;
  return {
    ...valeurs,
    bordure: transparence(
      valeurs[bordure.source as JetonDeBase],
      bordure.opacites[mode][0]
    ),
    survol: survol.opacites[mode].map((opacite) =>
      transparence(valeurs[survol.source as JetonDeBase], opacite)
    ),
  };
}

export function deriverThemeComplet(
  base: Mode,
  couleursBase: Partial<Record<string, string>>
): ThemeComplet {
  const valeurs: Record<JetonDeBase, string> = { ...emeraude[base] };
  for (const jeton of JETONS_MODIFIABLES) {
    const couleur = couleursBase[jeton];
    if (couleur !== undefined) {
      valeurs[jeton as JetonDeBase] = couleur.toLowerCase();
    }
  }
  return completer(base, valeurs);
}

function tailleEnOctets(valeur: unknown): number {
  return new TextEncoder().encode(JSON.stringify(valeur) ?? '').length;
}

function aLeBonFormat(valeur: unknown): valeur is CouleursPerso {
  return (
    estObjet(valeur) &&
    Object.keys(valeur).sort().join(',') === 'base,jetons' &&
    typeof valeur.base === 'string' &&
    MODES.includes(valeur.base) &&
    estObjet(valeur.jetons)
  );
}

export function validerCouleursPerso(objet: unknown): ResultatValidation {
  const erreurs: ErreurCouleurs[] = [];
  if (tailleEnOctets(objet) > TAILLE_MAX_COULEURS_PERSO) {
    erreurs.push({ code: 'COULEURS_PERSO_TROP_GRAND' });
  }
  if (!aLeBonFormat(objet)) {
    erreurs.push({ code: 'COULEURS_PERSO_FORMAT' });
    return { erreurs, avertissements: [] };
  }
  const entrees = Object.entries(objet.jetons);
  for (const [jeton] of entrees) {
    if (!JETONS_MODIFIABLES.includes(jeton)) {
      erreurs.push({ code: 'COULEURS_PERSO_JETON_INCONNU', jeton });
    }
  }
  for (const [jeton, couleur] of entrees) {
    if (typeof couleur !== 'string' || !FORMAT_COULEUR.test(couleur)) {
      erreurs.push({ code: 'COULEURS_PERSO_COULEUR_INVALIDE', jeton });
    }
  }
  if (erreurs.length > 0) return { erreurs, avertissements: [] };

  const theme = deriverThemeComplet(objet.base, objet.jetons);
  const avertissements: AvertissementCouleurs[] = [];
  const texte = contraste(theme.texte, theme.main);
  if (texte < CONTRASTE_TEXTE_MINIMUM) {
    avertissements.push({
      code: 'CONTRASTE_TEXTE',
      ratio: texte,
      minimum: CONTRASTE_TEXTE_MINIMUM,
    });
  }
  const accent = contraste(theme.accent, theme.main);
  if (accent < CONTRASTE_ACCENT_MINIMUM) {
    avertissements.push({
      code: 'CONTRASTE_ACCENT',
      ratio: accent,
      minimum: CONTRASTE_ACCENT_MINIMUM,
    });
  }
  return { erreurs, avertissements };
}

export function resoudreTheme(
  themeId: string,
  couleursPerso: unknown
): ThemeComplet {
  if (themeId === THEME_PERSONNALISE) {
    if (validerCouleursPerso(couleursPerso).erreurs.length === 0) {
      const { base, jetons } = couleursPerso as CouleursPerso;
      return deriverThemeComplet(base, jetons);
    }
    const base =
      estObjet(couleursPerso) && couleursPerso.base === 'clair'
        ? 'clair'
        : 'sombre';
    return deriverThemeComplet(base, {});
  }
  const prereglage =
    prereglages.get(themeId) ??
    (prereglages.get(personnalisation.defaut.theme) as {
      mode: Mode;
      palette: Palette;
    });
  return completer(prereglage.mode, { ...prereglage.palette[prereglage.mode] });
}
