import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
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
