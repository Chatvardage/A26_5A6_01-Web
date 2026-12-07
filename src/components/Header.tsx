import { useLangue } from '../i18n/contexte';
import { LANGUES, estLangue } from '../i18n/langues';

export function Header() {
  const { langue, textes, changerLangue } = useLangue();
  return (
    <header className="site-header">
      <a className="site-header__brand" href="/telechargement/">
        <img src="/icons/logo-128.png" alt="" width="32" height="32" />
        <span>Chatvardage</span>
      </a>
      <nav aria-label={textes.commun.navigation}>
        <a href="/">{textes.commun.ouvrirNavigateur}</a>
        <a href="/telechargement/#telechargements">{textes.commun.telechargements}</a>
        <a href="/guide-beta.html">{textes.commun.guide}</a>
      </nav>
      <label className="site-header__langue">
        <span className="visually-hidden">{textes.commun.langue}</span>
        <select
          value={langue}
          onChange={(evenement) => {
            if (estLangue(evenement.target.value)) changerLangue(evenement.target.value);
          }}
        >
          {LANGUES.map((choix) => (
            <option key={choix.code} value={choix.code} lang={choix.code}>
              {choix.nom}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}
