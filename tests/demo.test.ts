import demo from '../demo/releases.demo.json';
import { parseManifest } from '../src/lib/manifest';

describe('manifeste de démo', () => {
  it('est valide et montre des cartes disponibles et à venir', () => {
    const { releases, issues } = parseManifest(demo);
    expect(issues).toEqual([]);
    expect(releases.filter((r) => r.status === 'available').map((r) => r.platform)).toEqual([
      'android',
      'windows',
    ]);
    expect(releases.filter((r) => r.status === 'coming_soon')).toHaveLength(3);
  });
});
