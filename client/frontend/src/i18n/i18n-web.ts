import translations from './translations.json';
import personnalisation from '../partage/personnalisation.json';
import {
  LANGUES,
  LANGUE_PAR_DEFAUT as LANGUE_DU_REGISTRE,
  resoudreLangue,
} from '../partage/langues';

export const LANGUE_PAR_DEFAUT: string = LANGUE_DU_REGISTRE;
export const LANGUES_SUPPORTEES: readonly string[] = LANGUES;
export const LANGUES_DISPONIBLES: readonly string[] = LANGUES.filter((code) =>
  Object.hasOwn(translations, code)
);
export const LANGUES_PROPOSEES: readonly { code: string; nomNatif: string }[] =
  personnalisation.langues
    .filter((langue) => LANGUES_DISPONIBLES.includes(langue.code))
    .map(({ code, nomNatif }) => ({ code, nomNatif }));
export function nomNatif(code: string): string {
  return (
    personnalisation.langues.find((langue) => langue.code === code)?.nomNatif ??
    code
  );
}
export { resoudreLangue };

const table = translations as Record<string, unknown>;

function chercher(dictionnaire: unknown, cle: string): string | undefined {
  const brut = cle
    .split('.')
    .reduce<unknown>(
      (acc, partie) =>
        acc && typeof acc === 'object'
          ? (acc as Record<string, unknown>)[partie]
          : undefined,
      dictionnaire
    );
  return typeof brut === 'string' ? brut : undefined;
}

export function t(
  langue: string,
  cle: string,
  params?: Record<string, string | number>
): string {
  let texte =
    chercher(table[langue], cle) ??
    chercher(table[LANGUE_PAR_DEFAUT], cle) ??
    cle;

  if (params) {
    for (const cleParam of Object.keys(params)) {
      texte = texte.split(`{${cleParam}}`).join(String(params[cleParam]));
    }
  }

  return texte;
}
