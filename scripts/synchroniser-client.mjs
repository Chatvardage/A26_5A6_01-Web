import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  cpSync,
  readdirSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export const CHEMINS_COPIES = [
  'preload.js',
  'renderer.js',
  'assets/icon.png',
  'assets/filtres',
  'assets/modeles',
  'src/main/contexte.js',
  'src/main/preferences.js',
  'src/main/apparence.js',
  'src/main/session.js',
  'src/main/canaux-donnees.js',
  'src/main/relecture-preferences.js',
  'src/i18n',
  'src/domain',
  'src/partage',
  'src/infrastructure',
  'src/presentation/pages',
];

export const DEPENDANCES_PARTAGEES = ['@mediapipe/tasks-vision'];

export function versionsDifferentes(frontend, web) {
  const versions = (paquet) => ({ ...paquet.devDependencies, ...paquet.dependencies });
  const attendues = versions(frontend);
  const actuelles = versions(web);
  return DEPENDANCES_PARTAGEES.filter((nom) => attendues[nom] !== actuelles[nom]).map(
    (nom) => `${nom} : Frontend ${attendues[nom] ?? 'absent'}, Web ${actuelles[nom] ?? 'absent'}`,
  );
}

export function estFichierDeTest(nom) {
  return /\.(test|spec|aide-test)\.[cm]?[jt]sx?$/.test(nom);
}

function retirerTests(dossier) {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom);
    if (nom === '__fixtures__') rmSync(chemin, { recursive: true });
    else if (statSync(chemin).isDirectory()) retirerTests(chemin);
    else if (estFichierDeTest(nom)) rmSync(chemin);
  }
}

function principal() {
  const depot = resolve(process.argv[2] ?? '../A26_5A6_01-Frontend');
  const reference = process.argv[3] ?? 'origin/develop';
  const destination = resolve('client/frontend');
  const commit = execFileSync('git', ['-C', depot, 'rev-parse', reference], {
    encoding: 'utf8',
  }).trim();
  const ecarts = versionsDifferentes(
    JSON.parse(
      execFileSync('git', ['-C', depot, 'show', `${commit}:package.json`], { encoding: 'utf8' }),
    ),
    JSON.parse(readFileSync(resolve('package.json'), 'utf8')),
  );
  if (ecarts.length) {
    throw new Error(
      `Versions à aligner dans package.json avant la synchronisation :\n${ecarts.join('\n')}`,
    );
  }
  const temporaire = mkdtempSync(join(tmpdir(), 'chatvardage-client-'));
  try {
    const archive = join(temporaire, 'source.tar');
    execFileSync('git', ['-C', depot, 'archive', '-o', archive, commit, ...CHEMINS_COPIES]);
    execFileSync('tar', ['-x', '-f', archive, '-C', temporaire]);
    rmSync(archive);
    retirerTests(temporaire);
    rmSync(destination, { recursive: true, force: true });
    mkdirSync(destination, { recursive: true });
    cpSync(temporaire, destination, { recursive: true });
    writeFileSync(
      join(destination, 'source.json'),
      `${JSON.stringify({ depot: 'Chatvardage/A26_5A6_01-Frontend', commit }, null, 2)}\n`,
    );
    console.log(`client/frontend synchronisé depuis ${reference} (${commit})`);
  } finally {
    rmSync(temporaire, { recursive: true, force: true });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) principal();
