import { formatDate } from '../lib/format';

export function Footer({ updatedAt }: { updatedAt?: string }) {
  return (
    <footer className="site-footer">
      <p>
        Un problème avec Chatvardage ? Écrivez-nous à{' '}
        <a href="mailto:chatvardage@outlook.com">chatvardage@outlook.com</a>.
      </p>
      <p>
        <a href="/guide-beta.html">Consulter le guide d’utilisation</a>
      </p>
      {updatedAt && (
        <p>
          Liste des versions mise à jour le{' '}
          <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>.
        </p>
      )}
    </footer>
  );
}
