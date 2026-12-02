import fr from './textes/fr';
import { LANGUE_PAR_DEFAUT, localeDe, type CodeLangue } from './langues';
import type { Textes } from './types';

const MODULES = import.meta.glob<{ default: Textes }>(['./textes/*.ts', '!./textes/fr.ts']);

export async function chargerTextes(code: CodeLangue): Promise<Textes> {
  if (code === LANGUE_PAR_DEFAUT) return fr;
  const charger = MODULES[`./textes/${code}.ts`];
  if (!charger) return fr;
  return (await charger()).default;
}

export function remplir(modele: string, valeurs: Record<string, string>): string {
  return modele.replace(/\{(\w+)\}/g, (tout, cle: string) => valeurs[cle] ?? tout);
}

export function formaterDate(iso: string, code: CodeLangue): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(localeDe(code), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

const UNITES = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const;

export function formaterTaille(octets: number, code: CodeLangue): string {
  let valeur = octets;
  let indice = 0;
  while (valeur >= 1000 && indice < UNITES.length - 1) {
    valeur /= 1000;
    indice += 1;
  }
  return new Intl.NumberFormat(localeDe(code), {
    style: 'unit',
    unit: UNITES[indice],
    unitDisplay: 'short',
    maximumFractionDigits: indice === 0 || valeur >= 100 ? 0 : 1,
  }).format(valeur);
}

export function traduireInstallation(
  phrase: string,
  textes: Textes,
): { texte: string; langue?: string } {
  const traduite = textes.installation[phrase];
  if (traduite !== undefined || textes === fr) return { texte: traduite ?? phrase };
  return { texte: phrase, langue: LANGUE_PAR_DEFAUT };
}

export { fr };
