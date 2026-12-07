export const LANGUES = [
  { code: 'fr', nom: 'Français', locale: 'fr-CA' },
  { code: 'en', nom: 'English', locale: 'en-CA' },
  { code: 'es', nom: 'Español', locale: 'es' },
  { code: 'pt-BR', nom: 'Português (Brasil)', locale: 'pt-BR' },
  { code: 'de', nom: 'Deutsch', locale: 'de' },
  { code: 'it', nom: 'Italiano', locale: 'it' },
  { code: 'nl', nom: 'Nederlands', locale: 'nl' },
  { code: 'zh', nom: '中文', locale: 'zh-CN' },
  { code: 'ja', nom: '日本語', locale: 'ja' },
  { code: 'ko', nom: '한국어', locale: 'ko' },
  { code: 'ru', nom: 'Русский', locale: 'ru' },
  { code: 'hi', nom: 'हिन्दी', locale: 'hi' },
  { code: 'tr', nom: 'Türkçe', locale: 'tr' },
  { code: 'pl', nom: 'Polski', locale: 'pl' },
  { code: 'vi', nom: 'Tiếng Việt', locale: 'vi' },
] as const;

export type CodeLangue = (typeof LANGUES)[number]['code'];

export const LANGUE_PAR_DEFAUT: CodeLangue = 'fr';
export const CLE_LANGUE = 'chatvardage.langue-site';

const CODES: readonly string[] = LANGUES.map((langue) => langue.code);

export function estLangue(valeur: unknown): valeur is CodeLangue {
  return typeof valeur === 'string' && CODES.includes(valeur);
}

export function localeDe(code: CodeLangue): string {
  return LANGUES.find((langue) => langue.code === code)?.locale ?? 'fr-CA';
}

export function langueDuNavigateur(langues: readonly string[]): CodeLangue {
  const principale = (code: string) => code.split('-')[0];
  for (const langue of langues) {
    const etiquette = String(langue).trim().replace(/_/g, '-').toLowerCase();
    const trouvee =
      LANGUES.find((l) => l.code.toLowerCase() === etiquette) ??
      LANGUES.find((l) => principale(l.code.toLowerCase()) === principale(etiquette));
    if (trouvee) return trouvee.code;
  }
  return LANGUE_PAR_DEFAUT;
}

function langueMemorisee(fenetre: Window): CodeLangue | null {
  try {
    const choisie = fenetre.localStorage.getItem(CLE_LANGUE);
    return estLangue(choisie) ? choisie : null;
  } catch {
    return null;
  }
}

export function langueInitiale(fenetre: Window = window): CodeLangue {
  const memorisee = langueMemorisee(fenetre);
  if (memorisee) return memorisee;
  const navigateur = fenetre.navigator.languages?.length
    ? fenetre.navigator.languages
    : [fenetre.navigator.language];
  return langueDuNavigateur(navigateur);
}

export function memoriserLangue(code: CodeLangue, fenetre: Window = window): void {
  try {
    fenetre.localStorage.setItem(CLE_LANGUE, code);
  } catch {
    return;
  }
}
