import { act, screen } from '@testing-library/react';

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('point d’entrée du guide', () => {
  it('refuse de démarrer sans la racine #root', async () => {
    await expect(import('../src/guide')).rejects.toThrow('Racine #root introuvable');
  });

  it('affiche le guide dans #root', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    document.body.innerHTML = '<div id="root"></div>';
    await act(() => import('../src/guide'));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Guide d’utilisation' }),
    ).toBeInTheDocument();
  });
});
