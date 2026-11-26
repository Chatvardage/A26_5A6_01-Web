'use strict';

(() => {
  const LIBELLES = { fr: 'Télécharger', en: 'Download' };

  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/app/barre-web.css';
  document.head.appendChild(style);

  window.addEventListener('DOMContentLoaded', () => {
    delete window.require;
    delete window.process;
    const controles = document.querySelector('.app-titlebar-controls');
    if (!controles) return;
    const lien = document.createElement('a');
    lien.className = 'app-titlebar-telecharger';
    lien.href = '/telechargement/';
    lien.target = '_blank';
    lien.rel = 'noopener';
    lien.textContent = LIBELLES.fr;
    controles.replaceChildren(lien);
    window.electronAPI
      ?.obtenirLangue()
      .then((langue) => {
        lien.textContent = LIBELLES[langue] ?? LIBELLES.fr;
      })
      .catch(() => undefined);
  });
})();
