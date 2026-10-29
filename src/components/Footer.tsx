import { formatDate } from '../lib/format';

export function Footer({ updatedAt }: { updatedAt?: string }) {
  return (
    <footer className="site-footer">
      <p>Chatvardage — projet A26_5A6_01.</p>
      {updatedAt && (
        <p>
          Liste des versions mise à jour le{' '}
          <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>.
        </p>
      )}
    </footer>
  );
}
