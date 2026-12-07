const elSuperposition = document.querySelector('#superposition');
let superpositionOuverte = false;

function figerPageDessous(figee) {
  for (const zone of document.querySelectorAll(
    '#server-rail, #main, #channel-sidebar > :not(#vocal-bar)'
  )) {
    zone.inert = figee;
  }
}

function ouvrirSuperposition(page) {
  if (!elSuperposition || page === 'index.html') {
    fermerSuperposition();
    return;
  }
  for (const dialogue of document.querySelectorAll('dialog[open]')) {
    dialogue.close();
  }
  elSuperposition.setAttribute('src', page);
  superpositionOuverte = true;
  elSuperposition.hidden = false;
  figerPageDessous(true);
  document.body.classList.add('superposition-ouverte');
  document.body.dataset.superposition = page;
}

function reserverPlaceBarreVocale() {
  const page = elSuperposition?.contentDocument?.documentElement;
  const barre = document.querySelector('#vocal-bar');
  if (!page || !barre) return;
  page.style.setProperty(
    '--barre-vocale-par-dessus',
    superpositionOuverte && !barre.hidden ? `${barre.offsetHeight}px` : '0px'
  );
}

function voilerBarreVocale(voilee) {
  const barre = document.querySelector('#vocal-bar');
  if (!barre) return;
  barre.inert = voilee;
  barre.classList.toggle('vocal-bar--voilee', voilee);
}

function suivreDialoguesSuperposition() {
  const page = elSuperposition?.contentDocument;
  if (!page?.documentElement) return;
  const actualiser = () =>
    voilerBarreVocale(
      superpositionOuverte && Boolean(page.querySelector('dialog[open]'))
    );
  new MutationObserver(actualiser).observe(page.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['open'],
  });
  actualiser();
}

elSuperposition?.addEventListener('load', () => {
  reserverPlaceBarreVocale();
  suivreDialoguesSuperposition();
});

function superpositionNotifie() {
  return (
    superpositionOuverte &&
    elSuperposition.getAttribute('src') === 'message-prive.html'
  );
}

async function fermerSuperposition() {
  if (!superpositionOuverte) return;
  superpositionOuverte = false;
  voilerBarreVocale(false);
  elSuperposition.hidden = true;
  figerPageDessous(false);
  elSuperposition.setAttribute('src', 'about:blank');
  document.body.classList.remove('superposition-ouverte');
  delete document.body.dataset.superposition;
  const cible = await prendreCiblePage();
  await NotifPrefs.chargerNonLus(window.electronAPI);
  await actualiser();
  await suivreCiblePage(cible);
}

window.electronAPI?.onNavigationSuperposition?.((page) => {
  ouvrirSuperposition(page);
});
