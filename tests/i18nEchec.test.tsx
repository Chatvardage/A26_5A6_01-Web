import { act, render, screen, waitFor } from '@testing-library/react';
import { FournisseurLangue, useLangue } from '../src/i18n/contexte';

vi.mock('../src/i18n', async (original) => ({
  ...(await original<typeof import('../src/i18n')>()),
  chargerTextes: vi.fn().mockRejectedValue(new Error('réseau')),
}));

function Sonde() {
  const { langue, textes } = useLangue();
  return (
    <p data-testid="sonde">
      {langue}|{textes.commun.telechargements}
    </p>
  );
}

describe('fournisseur de langue sans dictionnaire', () => {
  beforeEach(() => {
    Object.defineProperty(window.navigator, 'languages', { configurable: true, value: ['ko'] });
  });

  afterEach(() => {
    Object.defineProperty(window.navigator, 'languages', { configurable: true, value: ['fr-CA'] });
  });

  it('retombe sur le français si la langue choisie ne se charge pas', async () => {
    render(
      <FournisseurLangue page="telechargement">
        <Sonde />
      </FournisseurLangue>,
    );
    await waitFor(() =>
      expect(screen.getByTestId('sonde')).toHaveTextContent('fr|Téléchargements'),
    );
  });

  it('ignore l’échec d’un chargement abandonné', async () => {
    const { unmount } = render(
      <FournisseurLangue page="telechargement">
        <Sonde />
      </FournisseurLangue>,
    );
    unmount();
    await act(async () => {
      await Promise.resolve();
    });
  });
});
