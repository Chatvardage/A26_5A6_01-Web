import { render, screen } from '@testing-library/react';
import { Header } from '../src/components/Header';

describe('Header', () => {
  it('mène au client web et à la page de téléchargement', () => {
    render(<Header />);
    expect(screen.getByRole('link', { name: 'Ouvrir dans le navigateur' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('link', { name: 'Téléchargements' })).toHaveAttribute(
      'href',
      '/telechargement/#telechargements',
    );
  });
});
