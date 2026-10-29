import { formatDate } from '../lib/format';

export function Footer({ updatedAt }: { updatedAt?: string }) {
  if (!updatedAt) return null;
  return (
    <footer className="site-footer">
      <p>
        Liste des versions mise à jour le <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>.
      </p>
    </footer>
  );
}
