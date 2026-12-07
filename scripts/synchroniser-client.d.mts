export const CHEMINS_COPIES: string[];
export function estFichierDeTest(nom: string): boolean;
export const DEPENDANCES_PARTAGEES: string[];
export function versionsDifferentes(
  frontend: { dependencies?: Record<string, string>; devDependencies?: Record<string, string> },
  web: { dependencies?: Record<string, string>; devDependencies?: Record<string, string> },
): string[];
