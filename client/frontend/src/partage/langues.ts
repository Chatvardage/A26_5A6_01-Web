import personnalisation from './personnalisation.json' with { type: 'json' };

type EntreeLangue = (typeof personnalisation.langues)[number];

export type Direction = 'ltr' | 'rtl';

export type ParametresDifferents = {
  cle: string;
  reference: string[];
  autre: string[];
};

export type ComparaisonDictionnaires = {
  manquantes: string[];
  enTrop: string[];
  parametresDifferents: ParametresDifferents[];
};

export const LANGUES: readonly string[] = personnalisation.langues.map(
  (langue) => langue.code
);

export const LANGUE_PAR_DEFAUT: string = personnalisation.defaut.langue;

const registre = new Map<string, EntreeLangue>(
  personnalisation.langues.map((langue) => [langue.code, langue])
);

const entreeParDefaut = registre.get(LANGUE_PAR_DEFAUT) as EntreeLangue;

const parEtiquette = new Map<string, string>(
  personnalisation.langues.flatMap((langue) => [
    [langue.code.toLowerCase(), langue.code],
    [langue.localeIntl.toLowerCase(), langue.code],
  ])
);

const parLanguePrincipale = new Map<string, string>(
  personnalisation.langues.map((langue) => [
    langue.code.split('-')[0].toLowerCase(),
    langue.code,
  ])
);

export function langueSupportee(code: unknown): code is string {
  return typeof code === 'string' && registre.has(code);
}

function trouverLangue(candidat: unknown): string | undefined {
  if (typeof candidat !== 'string') return undefined;
  const etiquette = candidat.trim().replace(/_/g, '-').toLowerCase();
  if (etiquette === '') return undefined;
  return (
    parEtiquette.get(etiquette) ??
    parLanguePrincipale.get(etiquette.split('-')[0])
  );
}

export function resoudreLangue(demandee: unknown, appareil?: unknown): string {
  const candidats = [
    demandee,
    ...(Array.isArray(appareil) ? appareil : [appareil]),
  ];
  for (const candidat of candidats) {
    const langue = trouverLangue(candidat);
    if (langue !== undefined) return langue;
  }
  return LANGUE_PAR_DEFAUT;
}

function entree(langue: string): EntreeLangue {
  return registre.get(langue) ?? entreeParDefaut;
}

export function directionDe(langue: string): Direction {
  return entree(langue).direction as Direction;
}

export function localeIntl(langue: string): string {
  return entree(langue).localeIntl;
}

export function interpoler(
  texte: string,
  params?: Record<string, string | number>
): string {
  let resultat = texte;
  for (const cle of Object.keys(params ?? {})) {
    resultat = resultat
      .split(`{${cle}}`)
      .join(String((params as Record<string, string | number>)[cle]));
  }
  return resultat;
}

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
  return (
    typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur)
  );
}

function estConteneur(
  valeur: unknown
): valeur is Record<string, unknown> | unknown[] {
  return estObjet(valeur) || Array.isArray(valeur);
}

function feuilles(
  dictionnaire: unknown,
  prefixe = '',
  resultat = new Map<string, unknown>()
): Map<string, unknown> {
  if (!estConteneur(dictionnaire)) return resultat;
  for (const [cle, valeur] of Object.entries(dictionnaire)) {
    const chemin = prefixe === '' ? cle : `${prefixe}.${cle}`;
    if (estConteneur(valeur)) {
      feuilles(valeur, chemin, resultat);
    } else {
      resultat.set(chemin, valeur);
    }
  }
  return resultat;
}

function parametres(valeur: unknown): string[] {
  if (typeof valeur === 'function') return [`arguments:${valeur.length}`];
  if (typeof valeur !== 'string') return [];
  const noms = [...valeur.matchAll(/\{([A-Za-z0-9_]+)\}/g)].map(
    (correspondance) => correspondance[1]
  );
  return [...new Set(noms)].sort();
}

export function comparerDictionnaires(
  reference: unknown,
  autre: unknown
): ComparaisonDictionnaires {
  const cotesReference = feuilles(reference);
  const cotesAutre = feuilles(autre);
  const parametresDifferents: ParametresDifferents[] = [];
  for (const [cle, valeur] of cotesReference) {
    if (!cotesAutre.has(cle)) continue;
    const attendus = parametres(valeur);
    const trouves = parametres(cotesAutre.get(cle));
    if (JSON.stringify(attendus) !== JSON.stringify(trouves)) {
      parametresDifferents.push({ cle, reference: attendus, autre: trouves });
    }
  }
  return {
    manquantes: [...cotesReference.keys()].filter(
      (cle) => !cotesAutre.has(cle)
    ),
    enTrop: [...cotesAutre.keys()].filter((cle) => !cotesReference.has(cle)),
    parametresDifferents,
  };
}
