import { readFileSync } from 'node:fs';
import path from 'node:path';

const styles = path.resolve(__dirname, '../src/styles');
const jetons = readFileSync(path.join(styles, 'tokens.css'), 'utf8');
const global = readFileSync(path.join(styles, 'global.css'), 'utf8');

type Rvb = [number, number, number];

function theme(schema: 'dark' | 'light'): Record<string, string> {
  const bloc = jetons.split('}').find((morceau) => morceau.includes(`color-scheme: ${schema};`));
  if (!bloc) throw new Error(`Thème ${schema} introuvable`);
  return Object.fromEntries(
    [...bloc.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6});/gi)].map(([, nom, valeur]) => [nom, valeur]),
  );
}

function rvb(hexa: string): Rvb {
  return [1, 3, 5].map((debut) => parseInt(hexa.slice(debut, debut + 2), 16)) as Rvb;
}

function melange(premiere: Rvb, seconde: Rvb, part: number): Rvb {
  return premiere.map((valeur, indice) =>
    Math.round(valeur * part + (seconde[indice] as number) * (1 - part)),
  ) as Rvb;
}

function luminance(couleur: Rvb): number {
  const [r, v, b] = couleur.map((canal) => {
    const c = canal / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rvb;
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

function contraste(texte: Rvb, fond: Rvb): number {
  const [claire, sombre] = [luminance(texte), luminance(fond)].sort((a, b) => b - a) as [
    number,
    number,
  ];
  return (claire + 0.05) / (sombre + 0.05);
}

const partAccentHero = Number(
  /\.hero \{[^}]*color-mix\(in srgb, var\(--accent-start\) (\d+)%, var\(--bg-panel-alt\)\)/.exec(
    global,
  )?.[1],
);

describe('contrastes du site', () => {
  it('lit la teinte du bandeau d’accueil', () => {
    expect(partAccentHero).toBeGreaterThan(0);
  });

  it.each(['dark', 'light'] as const)('atteint 4,5:1 pour les textes du thème %s', (schema) => {
    const t = theme(schema);
    const couleur = (nom: string) => rvb(t[nom] as string);
    const hero = melange(
      couleur('--accent-start'),
      couleur('--bg-panel-alt'),
      partAccentHero / 100,
    );
    const paires: Array<[string, Rvb, Rvb]> = [
      ['texte sur panneau', couleur('--text-primary'), couleur('--bg-panel')],
      ['texte sur carte', couleur('--text-primary'), couleur('--bg-panel-alt')],
      ['texte secondaire sur panneau', couleur('--text-muted'), couleur('--bg-panel')],
      ['texte secondaire sur carte', couleur('--text-muted'), couleur('--bg-panel-alt')],
      ['texte secondaire sur l’accueil', couleur('--text-muted'), hero],
      ['bouton', couleur('--on-primary'), couleur('--primary')],
      ['bandeau de démo', couleur('--text-primary'), couleur('--bg-bubble')],
    ];
    for (const [nom, texte, fond] of paires) {
      expect(contraste(texte, fond), nom).toBeGreaterThanOrEqual(4.5);
    }
  });
});

const adaptation = readFileSync(
  path.resolve(__dirname, '../client/web/cadre/adaptation-web.css'),
  'utf8',
);
const personnalisation = JSON.parse(
  readFileSync(
    path.resolve(__dirname, '../client/frontend/src/partage/personnalisation.json'),
    'utf8',
  ),
) as { palettes: Array<{ id: string } & Record<'sombre' | 'clair', Record<string, string>>> };

describe('contrastes du client web', () => {
  it('le texte de la pastille « En appel » atteint 4,5:1 dans chaque palette', () => {
    const regle = /^\.app-titlebar-appel \{([^}]*)\}/m.exec(adaptation)?.[1] ?? '';
    const variable = /(?:^|;|\s)color:\s*var\((--[\w-]+)/.exec(regle)?.[1];
    const jeton = { '--titlebar-text-strong': 'texte', '--accent-start': 'accent' }[
      variable as string
    ];
    const teinte = /background:\s*rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/.exec(regle);
    expect(jeton).toBeDefined();
    expect(teinte).not.toBeNull();
    const [, r, v, b, opacite] = teinte as RegExpExecArray;
    for (const palette of personnalisation.palettes) {
      for (const mode of ['sombre', 'clair'] as const) {
        const couleurs = palette[mode];
        const fond = melange(
          [Number(r), Number(v), Number(b)],
          rvb(couleurs.titlebar as string),
          Number(opacite),
        );
        expect(
          contraste(rvb(couleurs[jeton as string] as string), fond),
          `${palette.id}-${mode}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
