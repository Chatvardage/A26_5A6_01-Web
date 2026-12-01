import { build, type Plugin as PluginEsbuild } from 'esbuild';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

export const MODULE_PRINCIPAL = 'virtual:chatvardage-principal';
const MODULE_PRINCIPAL_RESOLU = `\0${MODULE_PRINCIPAL}`;
export const URL_API_PRODUCTION = 'https://api.chatvardage.xyz';
export const URL_API_DEVELOPPEMENT = 'http://localhost:3000';
const PREFIXE_APP = '/app/';
const PAGES = 'src/presentation/pages/';
const MODULES_REMPLACES = [
  'gateway',
  'securite',
  'fenetre',
  'telemetrie-electron',
  'notifications',
  'menu',
  'reseau',
  'assistant-mcp-canaux',
];
const LIVEKIT = ['livekit-client.umd.js', 'livekit-client.e2ee.worker.js'];
export const MEDIAPIPE = [
  'vision_bundle.js',
  'wasm/vision_wasm_internal.js',
  'wasm/vision_wasm_internal.wasm',
];
const RESSOURCES_FRONTEND = ['assets/filtres/', 'assets/modeles/'];
export const ADAPTATIONS: Record<string, Array<[string, string]>> = {
  'preload.js': [
    [
      'const dansSuperposition = window.top !== window;',
      'const dansSuperposition = window.parent !== window.top;',
    ],
  ],
};
const BALISES_PONT = [
  '<script src="/app/pont.js"></script>',
  '<script src="/app/preload.js"></script>',
  '<script src="/app/adaptation-web.js"></script>',
].join('\n    ');
export const TYPES_MIME: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.task': 'application/octet-stream',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

export interface OptionsClientWeb {
  racine: string;
  urlApi?: string;
}

export function urlApiParDefaut(commande: 'serve' | 'build'): string {
  return commande === 'serve' ? URL_API_DEVELOPPEMENT : URL_API_PRODUCTION;
}

export function prechargerScripts(html: string): string {
  const ancre = /<meta\s+charset=[^>]*>/i.exec(html) ?? /<head\b[^>]*>/i.exec(html);
  if (!ancre) return html;
  const sources = new Set<string>();
  for (const [, attributs] of html.matchAll(
    /<!--[\s\S]*?-->|<script\b([^>]*)>[\s\S]*?<\/script>/gi,
  )) {
    const src = attributs && /\bsrc=(["'])(.+?)\1/i.exec(attributs)?.[2];
    if (src) sources.add(src);
  }
  const liens = [...sources]
    .map((src) => `\n    <link rel="preload" href="${src}" as="script" />`)
    .join('');
  const fin = ancre.index + ancre[0].length;
  return `${html.slice(0, fin)}${liens}${html.slice(fin)}`;
}

export function injecterPont(html: string): string {
  const position = html.search(/<script\b/i);
  const cible = position >= 0 ? position : html.search(/<\/head>/i);
  if (cible < 0) throw new Error('Page du client sans <head>');
  return prechargerScripts(`${html.slice(0, cible)}${BALISES_PONT}\n    ${html.slice(cible)}`);
}

export function estFichierStatiqueFrontend(chemin: string): boolean {
  if (chemin.includes('..') || chemin.includes('\0')) return false;
  if (['preload.js', 'renderer.js', 'assets/icon.png'].includes(chemin)) return true;
  if (RESSOURCES_FRONTEND.some((dossier) => chemin.startsWith(dossier))) return true;
  return chemin.startsWith(PAGES) && !chemin.startsWith(`${PAGES}connexion/`);
}

function listerFichiers(dossier: string): string[] {
  if (!existsSync(dossier)) return [];
  return readdirSync(dossier).flatMap((nom) => {
    const chemin = join(dossier, nom);
    return statSync(chemin).isDirectory() ? listerFichiers(chemin) : [chemin];
  });
}

export function fichiersStatiques(racine: string): Map<string, string> {
  const cadre = resolve(racine, 'client/web/cadre');
  const frontend = resolve(racine, 'client/frontend');
  const fichiers = new Map<string, string>();
  for (const chemin of listerFichiers(frontend)) {
    const relatif = relative(frontend, chemin).split(sep).join('/');
    if (estFichierStatiqueFrontend(relatif)) fichiers.set(relatif, chemin);
  }
  for (const chemin of listerFichiers(cadre)) {
    fichiers.set(relative(cadre, chemin).split(sep).join('/'), chemin);
  }
  for (const nom of LIVEKIT) {
    fichiers.set(
      `node_modules/livekit-client/dist/${nom}`,
      resolve(racine, 'node_modules/livekit-client/dist', nom),
    );
  }
  for (const nom of MEDIAPIPE) {
    fichiers.set(
      `assets/mediapipe/${nom}`,
      resolve(racine, 'node_modules/@mediapipe/tasks-vision', nom),
    );
  }
  return fichiers;
}

export function adapter(relatif: string, contenu: string): string {
  let resultat = contenu;
  for (const [avant, apres] of ADAPTATIONS[relatif] ?? []) {
    if (!resultat.includes(avant)) {
      throw new Error(`Adaptation web introuvable dans ${relatif} : ${avant}`);
    }
    resultat = resultat.replace(avant, apres);
  }
  return resultat;
}

export function contenuStatique(relatif: string, chemin: string): Buffer | string {
  if (relatif.startsWith(PAGES) && relatif.endsWith('.html')) {
    return injecterPont(readFileSync(chemin, 'utf8'));
  }
  if (ADAPTATIONS[relatif]) return adapter(relatif, readFileSync(chemin, 'utf8'));
  return readFileSync(chemin);
}

function redirigerModulesPrincipaux(racine: string): PluginEsbuild {
  const principal = resolve(racine, 'client/web/principal');
  const mainFrontend = resolve(racine, 'client/frontend/src/main');
  const filtre = new RegExp(`^\\./(${MODULES_REMPLACES.join('|')})$`);
  return {
    name: 'chatvardage-modules-principaux',
    setup(constructeur) {
      constructeur.onResolve({ filter: filtre }, (arguments_) => {
        if (dirname(arguments_.importer) !== mainFrontend) return undefined;
        return { path: join(principal, `${arguments_.path.slice(2)}.js`) };
      });
    },
  };
}

export async function construirePrincipal(
  racine: string,
  commande: 'serve' | 'build',
  urlApi: string,
): Promise<{ code: string; entrees: string[] }> {
  const vide = resolve(racine, 'client/web/principal/vide.js');
  const resultat = await build({
    absWorkingDir: racine,
    stdin: {
      contents: "export { demarrer } from './client/web/principal/principal.js';",
      resolveDir: racine,
      sourcefile: 'client-web.js',
    },
    bundle: true,
    write: false,
    metafile: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    logLevel: 'silent',
    alias: {
      electron: resolve(racine, 'client/web/principal/electron.js'),
      fs: vide,
      path: vide,
      'node:fs': vide,
      'node:path': vide,
      'node:crypto': vide,
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(commande === 'serve' ? 'development' : 'production'),
      'process.env.CHATVARDAGE_API_URL': JSON.stringify(urlApi),
      'process.env.CHATVARDAGE_SOCKET_URL': 'undefined',
      'process.env.DEBUG_NOTIFICATIONS': 'undefined',
    },
    plugins: [redirigerModulesPrincipaux(racine)],
  });
  const [sortie] = resultat.outputFiles;
  if (!sortie) throw new Error('Construction du client web vide');
  return {
    code: sortie.text,
    entrees: Object.keys(resultat.metafile.inputs)
      .map((entree) => resolve(racine, entree))
      .filter((entree) => existsSync(entree)),
  };
}

export function pluginClientWeb({ racine, urlApi }: OptionsClientWeb): Plugin {
  let commande: 'serve' | 'build' = 'build';
  return {
    name: 'chatvardage-client-web',
    configResolved(config) {
      commande = config.command;
    },
    resolveId(id) {
      return id === MODULE_PRINCIPAL ? MODULE_PRINCIPAL_RESOLU : undefined;
    },
    async load(id) {
      if (id !== MODULE_PRINCIPAL_RESOLU) return undefined;
      const { code, entrees } = await construirePrincipal(
        racine,
        commande,
        urlApi ?? urlApiParDefaut(commande),
      );
      for (const entree of entrees) this.addWatchFile(entree);
      return code;
    },
    configureServer(serveur) {
      serveur.middlewares.use((requete, reponse, suivant) => {
        const chemin = decodeURIComponent((requete.url ?? '').split(/[?#]/)[0] ?? '');
        if (!chemin.startsWith(PREFIXE_APP)) return suivant();
        const relatif = chemin.slice(PREFIXE_APP.length);
        const fichier = fichiersStatiques(racine).get(relatif);
        if (!fichier) return suivant();
        reponse.setHeader(
          'Content-Type',
          TYPES_MIME[extname(relatif)] ?? 'application/octet-stream',
        );
        reponse.end(contenuStatique(relatif, fichier));
      });
    },
    generateBundle() {
      for (const [relatif, fichier] of fichiersStatiques(racine)) {
        this.emitFile({
          type: 'asset',
          fileName: `app/${relatif}`,
          source: contenuStatique(relatif, fichier),
        });
      }
    },
  };
}
