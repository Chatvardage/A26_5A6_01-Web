import { fireEvent, render, screen } from '@testing-library/react';
import { App } from '../src/App';
import { BetaGuide } from '../src/components/BetaGuide';

function ouvrir(chemin: string) {
  window.history.replaceState(null, '', chemin);
}

afterEach(() => {
  ouvrir('/');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('mode démo', () => {
  it('affiche le bandeau, lit le manifeste fictif et bloque les téléchargements', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    ouvrir('/?demo');
    render(<App />);
    expect(screen.getByRole('note')).toHaveTextContent('Mode démo');
    const [lien] = await screen.findAllByRole('link', { name: /^Télécharger Chatvardage/ });
    expect(fireEvent.click(lien as HTMLElement)).toBe(false);
    expect(fireEvent.click(screen.getByRole('heading', { name: 'Téléchargements' }))).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('affiche aussi le bandeau dans le guide', async () => {
    ouvrir('/guide-beta.html?demo');
    render(<BetaGuide />);
    expect(screen.getByRole('note')).toHaveTextContent('Mode démo');
    expect(await screen.findAllByText(/^Version \d/)).not.toHaveLength(0);
  });

  it('ne bloque aucun clic hors démo', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<App />);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(fireEvent.click(screen.getByRole('heading', { name: 'Téléchargements' }))).toBe(true);
  });
});
