import { contraste } from '../../../partage/couleurs';

export type Base = 'sombre' | 'clair';

export type ThemeComplet = {
  theme: string;
  base: Base;
  jetons: Record<string, string | string[]>;
  variables: Record<string, string>;
};

export type ApparenceConnexion = {
  base: Base;
  variables: Record<string, string>;
};

type ApiTheme = { obtenirThemeComplet: () => Promise<ThemeComplet> };

export const CLEF_CACHE_CONNEXION = 'chatvardage:theme-connexion';
const THEMES_DU_CSS = ['sombre', 'clair'];
const BASES: readonly string[] = ['sombre', 'clair'];

function melanger(couleur: string, autre: string, part: number): string {
  return `color-mix(in srgb, ${couleur} ${part}%, ${autre})`;
}

const CONTRASTE_TEXTE_SUR_ACCENT = 4.5;

function plusContraste(fond: string, candidats: string[]): string {
  return candidats.reduce((meilleur, couleur) =>
    contraste(couleur, fond) > contraste(meilleur, fond) ? couleur : meilleur
  );
}

export function texteSurAccent(jetons: Record<string, string>): string {
  const themee = plusContraste(jetons.accent, [jetons.texte, jetons.rail]);
  return contraste(themee, jetons.accent) >= CONTRASTE_TEXTE_SUR_ACCENT
    ? themee
    : plusContraste(jetons.accent, ['#ffffff', '#000000']);
}

function melangerHex(couleur: string, fond: string, part: number): string {
  const canal = (valeur: string, debut: number) =>
    parseInt(valeur.slice(debut, debut + 2), 16);
  return `#${[1, 3, 5]
    .map((debut) =>
      Math.round(
        (canal(couleur, debut) * part + canal(fond, debut) * (100 - part)) / 100
      )
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

export function opaciteIndication(
  texte: string,
  fond: string,
  depart: number
): number {
  for (let part = depart; part < 100; part += 1) {
    if (
      contraste(melangerHex(texte, fond, part), fond) >=
      CONTRASTE_TEXTE_SUR_ACCENT
    ) {
      return part;
    }
  }
  return 100;
}

export function apparenceConnexion(complet: ThemeComplet): ApparenceConnexion {
  const { base } = complet;
  if (THEMES_DU_CSS.includes(complet.theme)) return { base, variables: {} };
  const j = complet.jetons as Record<string, string>;
  const clair = base === 'clair';
  const bouton = clair ? j.accentStrong : j.neutral;
  const champ = clair ? j.surface : j.neutral;
  return {
    base,
    variables: {
      '--bg': clair ? j.main : j.rail,
      '--card': clair ? j.rail : j.surface,
      '--slate': bouton,
      '--slate-hover': melanger(bouton, j.texte, 85),
      '--input-bg': champ,
      '--mint': j.accent,
      '--on-accent': texteSurAccent(j),
      '--coral': complet.variables['--danger-text'] ?? j.danger,
      '--muted': complet.variables['--text-muted'] ?? j.muted,
      '--text': j.texte,
      '--input-text': j.texte,
      '--placeholder': melanger(
        j.texte,
        'transparent',
        opaciteIndication(j.texte, champ, clair ? 55 : 85)
      ),
      '--titlebar-bg': j.titlebar,
      '--titlebar-text': complet.variables['--titlebar-text'],
      '--titlebar-text-strong': j.texte,
    },
  };
}

function estApparence(valeur: unknown): valeur is ApparenceConnexion {
  const apparence = valeur as ApparenceConnexion | null;
  return (
    BASES.includes(apparence?.base as string) &&
    typeof apparence?.variables === 'object' &&
    apparence.variables !== null &&
    Object.entries(apparence.variables).every(
      ([nom, couleur]) => nom.startsWith('--') && typeof couleur === 'string'
    )
  );
}

export function appliquerApparenceConnexion(
  racine: HTMLElement,
  apparence: ApparenceConnexion
): void {
  racine.dataset.theme = apparence.base;
  racine.style.colorScheme = apparence.base === 'clair' ? 'light' : 'dark';
  for (const nom of [...racine.style]) {
    if (nom.startsWith('--')) racine.style.removeProperty(nom);
  }
  for (const [nom, couleur] of Object.entries(apparence.variables)) {
    racine.style.setProperty(nom, couleur);
  }
}

export function lireApparenceCachee(
  stockage: Storage
): ApparenceConnexion | null {
  try {
    const valeur: unknown = JSON.parse(
      stockage.getItem(CLEF_CACHE_CONNEXION) ?? 'null'
    );
    return estApparence(valeur) ? valeur : null;
  } catch {
    return null;
  }
}

export async function initialiserThemeConnexion(
  api: ApiTheme,
  stockage: Storage,
  racine: HTMLElement
): Promise<void> {
  const cachee = lireApparenceCachee(stockage);
  if (cachee) appliquerApparenceConnexion(racine, cachee);
  try {
    const apparence = apparenceConnexion(await api.obtenirThemeComplet());
    if (!estApparence(apparence)) return;
    appliquerApparenceConnexion(racine, apparence);
    stockage.setItem(CLEF_CACHE_CONNEXION, JSON.stringify(apparence));
  } catch {}
}
