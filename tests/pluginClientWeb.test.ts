// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import {
  ADAPTATIONS,
  URL_API_DEVELOPPEMENT,
  adapter,
  contenuStatique,
  URL_API_PRODUCTION,
  construirePrincipal,
  estFichierStatiqueFrontend,
  fichiersStatiques,
  injecterPont,
  MEDIAPIPE,
  TYPES_MIME,
  urlApiParDefaut,
} from '../config/pluginClientWeb';

const racine = fileURLToPath(new URL('..', import.meta.url));

describe('pages du client', () => {
  it('charge le pont avant le premier script de la page', () => {
    const html = injecterPont(
      '<html><head><link rel="stylesheet" href="a.css" /><script src="b.js"></script></head></html>',
    );
    const pont = html.indexOf('/app/pont.js');
    expect(pont).toBeGreaterThan(html.indexOf('a.css'));
    expect(pont).toBeLessThan(html.indexOf('/app/preload.js'));
    expect(html.indexOf('/app/adaptation-web.js')).toBeLessThan(html.indexOf('b.js'));
  });

  it('ajoute le pont en fin de <head> quand la page n’a pas de script', () => {
    expect(injecterPont('<head><title>x</title></head>')).toMatch(
      /<title>x<\/title><script src="\/app\/pont\.js"><\/script>[\s\S]*<\/head>/,
    );
    expect(() => injecterPont('<p>sans tête</p>')).toThrow('sans <head>');
  });

  it('ne sert que les fichiers statiques du Frontend', () => {
    expect(estFichierStatiqueFrontend('preload.js')).toBe(true);
    expect(estFichierStatiqueFrontend('src/presentation/pages/index.html')).toBe(true);
    expect(estFichierStatiqueFrontend('src/presentation/pages/connexion/main.tsx')).toBe(false);
    expect(estFichierStatiqueFrontend('src/presentation/pages/../../main/session.js')).toBe(false);
    expect(estFichierStatiqueFrontend('src/main/session.js')).toBe(false);
    expect(estFichierStatiqueFrontend('assets/filtres/couronne.svg')).toBe(true);
    expect(estFichierStatiqueFrontend('assets/modeles/face_landmarker.task')).toBe(true);
    expect(estFichierStatiqueFrontend('assets/filtres/../../src/main/session.js')).toBe(false);
  });

  it('liste les pages, le préchargement et les scripts du cadre', () => {
    const fichiers = fichiersStatiques(racine);
    for (const attendu of [
      'pont.js',
      'adaptation-web.js',
      'adaptation-web.css',
      'preload.js',
      'renderer.js',
      'assets/icon.png',
      'src/presentation/pages/index.html',
      'src/presentation/pages/message-prive.html',
      'src/presentation/pages/profil.html',
    ]) {
      expect(fichiers.has(attendu)).toBe(true);
    }
    expect([...fichiers.keys()].some((chemin) => chemin.includes('/connexion/'))).toBe(false);
  });
});

describe('filtres vidéo du profil', () => {
  it('sert MediaPipe depuis les dépendances du site, aux chemins attendus par le profil', () => {
    const fichiers = fichiersStatiques(racine);
    const profil = readFileSync(fichiers.get('src/presentation/pages/profil.html')!, 'utf8');
    expect(profil).toContain('../../../assets/mediapipe/vision_bundle.js');
    for (const nom of MEDIAPIPE) {
      const chemin = fichiers.get(`assets/mediapipe/${nom}`);
      expect(chemin).toContain('node_modules/@mediapipe/tasks-vision');
      expect(readFileSync(chemin!).length).toBeGreaterThan(0);
    }
    expect(fichiers.has('assets/modeles/face_landmarker.task')).toBe(true);
    expect(fichiers.has('assets/filtres/couronne.svg')).toBe(true);
  });

  it('déclare des types MIME exploitables par le navigateur', () => {
    expect(TYPES_MIME['.wasm']).toBe('application/wasm');
    expect(TYPES_MIME['.svg']).toBe('image/svg+xml');
  });

  it('autorise WebAssembly dans la CSP de chaque site', () => {
    for (const fichier of [
      'nginx-security-headers.conf',
      'nginx-security-headers-http.conf',
      'nginx-dev-headers.conf',
    ]) {
      const csp = readFileSync(new URL(`../deploy/${fichier}`, import.meta.url), 'utf8');
      expect(csp).toContain("script-src 'self' 'wasm-unsafe-eval';");
    }
  });

  it('autorise la lecture des vocaux, servis en blob:, dans la CSP de chaque site', () => {
    for (const fichier of [
      'nginx-security-headers.conf',
      'nginx-security-headers-http.conf',
      'nginx-dev-headers.conf',
    ]) {
      const csp = readFileSync(new URL(`../deploy/${fichier}`, import.meta.url), 'utf8');
      expect(csp).toContain("media-src 'self' blob:;");
    }
  });
});

describe('adaptations des fichiers du Frontend', () => {
  it('sert LiveKit depuis les dépendances du site', () => {
    const fichiers = fichiersStatiques(racine);
    for (const nom of ['livekit-client.umd.js', 'livekit-client.e2ee.worker.js']) {
      const chemin = fichiers.get(`node_modules/livekit-client/dist/${nom}`);
      expect(chemin).toBeDefined();
      expect(readFileSync(chemin!).length).toBeGreaterThan(0);
    }
  });

  it('adapte le préchargement pour la superposition imbriquée', () => {
    const [avant, apres] = ADAPTATIONS['preload.js']![0]!;
    expect(adapter('preload.js', `x;${avant}y;`)).toBe(`x;${apres}y;`);
    const servi = String(
      contenuStatique('preload.js', fichiersStatiques(racine).get('preload.js')!),
    );
    expect(servi).toContain(apres);
    expect(servi).not.toContain(avant);
    expect(adapter('autre.js', 'inchangé')).toBe('inchangé');
  });

  it('échoue quand le Frontend ne contient plus le code à adapter', () => {
    expect(() => adapter('preload.js', 'const rien = 1;')).toThrow('Adaptation web introuvable');
  });
});

describe('processus principal web', () => {
  it('choisit l’API locale en développement et l’API publique au build', () => {
    expect(urlApiParDefaut('serve')).toBe(URL_API_DEVELOPPEMENT);
    expect(urlApiParDefaut('build')).toBe(URL_API_PRODUCTION);
  });

  it('assemble la passerelle avec l’URL de l’API et sans dépendance Node', async () => {
    const { code, entrees } = await construirePrincipal(
      racine,
      'build',
      'https://api-dev.chatvardage.xyz',
    );
    expect(code).toContain('"https://api-dev.chatvardage.xyz"');
    expect(code).toMatch(/export\s*\{[^}]*demarrer/);
    expect(code).not.toMatch(/process\.env\.(NODE_ENV|CHATVARDAGE_|DEBUG_NOTIFICATIONS)/);
    expect(entrees.some((entree) => entree.endsWith('RealGatewayRuntime.js'))).toBe(true);
    expect(entrees.some((entree) => entree.endsWith('client/web/principal/fenetre.js'))).toBe(true);
    expect(entrees.some((entree) => entree.includes('client/frontend/src/main/fenetre'))).toBe(
      false,
    );
  }, 30_000);
});
