import { formaterDate, remplir } from '../i18n';
import { useLangue } from '../i18n/contexte';
import { TexteRiche } from './TexteRiche';

export function Footer({ updatedAt }: { updatedAt?: string }) {
  const { langue, textes } = useLangue();
  const [avant, apres] = textes.pied.miseAJour.split('{date}');
  return (
    <footer className="site-footer">
      <p>
        <TexteRiche
          texte={remplir(textes.pied.probleme, { courriel: 'chatvardage@outlook.com' })}
        />
      </p>
      <p>
        <a href="/guide-beta.html">{textes.pied.consulterGuide}</a>
      </p>
      {updatedAt && (
        <p>
          {avant}
          <time dateTime={updatedAt}>{formaterDate(updatedAt, langue)}</time>
          {apres}
        </p>
      )}
    </footer>
  );
}
