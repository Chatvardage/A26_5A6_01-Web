export function Header() {
  return (
    <header className="site-header">
      <a className="site-header__brand" href="/telechargement/">
        <img src="/icons/logo-128.png" alt="" width="32" height="32" />
        <span>Chatvardage</span>
      </a>
      <nav aria-label="Navigation principale">
        <a href="/">Ouvrir dans le navigateur</a>
        <a href="/telechargement/#telechargements">Téléchargements</a>
        <a href="/guide-beta.html">Guide d’utilisation</a>
      </nav>
    </header>
  );
}
