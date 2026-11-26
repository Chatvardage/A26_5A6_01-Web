const elSuperposition = document.querySelector('#superposition');
let superpositionOuverte = false;

function ouvrirSuperposition(page) {
  if (!elSuperposition || page === 'index.html') {
    fermerSuperposition();
    return;
  }
  // Toujours recharger : la page doit relire la cible de navigation (une
  // autre conversation privée demandée alors que la page est déjà ouverte).
  elSuperposition.setAttribute('src', page);
  superpositionOuverte = true;
  elSuperposition.hidden = false;
  document.body.classList.add('superposition-ouverte');
}

/** Les messages privés notifient eux-mêmes ; le profil, non. */
function superpositionNotifie() {
  return (
    superpositionOuverte &&
    elSuperposition.getAttribute('src') === 'message-prive.html'
  );
}

async function fermerSuperposition() {
  if (!superpositionOuverte) return;
  superpositionOuverte = false;
  elSuperposition.hidden = true;
  elSuperposition.setAttribute('src', 'about:blank');
  document.body.classList.remove('superposition-ouverte');
  const cible = await window.electronAPI.prendreCibleNavigation([
    'salon',
    'ajout-serveur',
    'invitations',
  ]);
  if (cible?.type === 'salon' && cible.id) salonActifId = cible.id;
  await NotifPrefs.chargerNonLus(window.electronAPI);
  await actualiser();
  if (cible?.type === 'ajout-serveur') el.creerRail.click();
  if (cible?.type === 'invitations') el.invitations.click();
}

window.electronAPI?.onNavigationSuperposition?.((page) => {
  ouvrirSuperposition(page);
});
