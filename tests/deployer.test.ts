import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DAY = 24 * 3600;

function makeDist(root: string, name: string, index: string, assets: string[], ageDays = 0) {
  const dir = join(root, name);
  mkdirSync(join(dir, 'assets'), { recursive: true });
  writeFileSync(join(dir, 'index.html'), index);
  const when = Date.now() / 1000 - ageDays * DAY;
  for (const asset of assets) {
    const file = join(dir, 'assets', asset);
    writeFileSync(file, asset);
    utimesSync(file, when, when);
  }
  return dir;
}

function versionRsync() {
  try {
    return execFileSync('rsync', ['--version'], { encoding: 'utf8' });
  } catch {
    return null;
  }
}

const version = versionRsync();
const rsyncComplet = version !== null && !version.includes('openrsync');

const deploy = (site: string, dist: string) =>
  execFileSync('bash', ['scripts/deployer.sh', site, dist], { stdio: 'pipe' });

describe.skipIf(!rsyncComplet)('deployer.sh (rsync complet requis, ni absent ni openrsync)', () => {
  it('garde les assets du déploiement courant même s’ils sont vieux (redéploiement d’un ancien dist)', () => {
    const root = mkdtempSync(join(tmpdir(), 'cv-deploy-'));
    const site = join(root, 'site');
    const old = makeDist(root, 'old', 'v1', ['app-AAA.js', 'app-AAA.css'], 30);
    deploy(site, old);
    expect(existsSync(join(site, 'assets', 'app-AAA.js'))).toBe(true);
    expect(existsSync(join(site, 'assets', 'app-AAA.css'))).toBe(true);
  });

  it('conserve les anciens assets 7 jours après leur retrait, puis les purge', () => {
    const root = mkdtempSync(join(tmpdir(), 'cv-deploy-'));
    const site = join(root, 'site');
    deploy(site, makeDist(root, 'd1', 'v1', ['app-AAA.js', 'app-AAA.css']));
    deploy(site, makeDist(root, 'd2', 'v2', ['app-BBB.js']));
    expect(readFileSync(join(site, 'index.html'), 'utf8')).toBe('v2');
    expect(existsSync(join(site, 'assets', 'app-AAA.js'))).toBe(true);

    const days = (n: number) => Date.now() / 1000 - n * DAY;
    utimesSync(join(site, 'assets', 'app-AAA.js'), days(3), days(3));
    utimesSync(join(site, 'assets', 'app-AAA.css'), days(10), days(10));
    deploy(site, join(root, 'd2'));
    expect(existsSync(join(site, 'assets', 'app-AAA.js'))).toBe(true);
    expect(existsSync(join(site, 'assets', 'app-AAA.css'))).toBe(false);
    expect(existsSync(join(site, 'assets', 'app-BBB.js'))).toBe(true);
  });

  it('compte la rétention depuis le retrait, pas depuis le dernier déploiement (site resté 20 jours sans mise à jour)', () => {
    const root = mkdtempSync(join(tmpdir(), 'cv-deploy-'));
    const site = join(root, 'site');
    deploy(site, makeDist(root, 'd1', 'v1', ['app-AAA.js', 'app-AAA.css']));
    const past = Date.now() / 1000 - 20 * DAY;
    for (const name of ['app-AAA.js', 'app-AAA.css']) {
      utimesSync(join(site, 'assets', name), past, past);
    }
    deploy(site, makeDist(root, 'd2', 'v2', ['app-BBB.js']));
    expect(existsSync(join(site, 'assets', 'app-AAA.js'))).toBe(true);
    expect(existsSync(join(site, 'assets', 'app-AAA.css'))).toBe(true);

    const eightDaysAgo = Date.now() / 1000 - 8 * DAY;
    utimesSync(join(site, 'assets', 'app-AAA.js'), eightDaysAgo, eightDaysAgo);
    deploy(site, join(root, 'd2'));
    expect(existsSync(join(site, 'assets', 'app-AAA.js'))).toBe(false);
    expect(existsSync(join(site, 'assets', 'app-AAA.css'))).toBe(true);
  });

  it('démarre la rétention maintenant pour un site déployé avant le suivi des retraits', () => {
    const root = mkdtempSync(join(tmpdir(), 'cv-deploy-'));
    const site = join(root, 'site');
    mkdirSync(join(site, 'assets'), { recursive: true });
    const old = join(site, 'assets', 'app-OLD.js');
    writeFileSync(old, 'old');
    const past = Date.now() / 1000 - 20 * DAY;
    utimesSync(old, past, past);
    deploy(site, makeDist(root, 'd2', 'v2', ['app-BBB.js']));
    expect(existsSync(old)).toBe(true);
  });

  it('refuse une source sans index.html', () => {
    const root = mkdtempSync(join(tmpdir(), 'cv-deploy-'));
    expect(() => deploy(join(root, 'site'), join(root, 'vide'))).toThrow();
  });
});
