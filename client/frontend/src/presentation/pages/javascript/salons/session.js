el.formulaire.addEventListener('submit', async (event) => {
  event.preventDefault();
  const contenu = el.message.value.trim();
  if (!salonActifId || !contenu) return;

  const auteurId = utilisateurActuelId;
  const salonId = salonActifId;
  const reponse = reponsesEnCoursSalon.get(salonId) ?? null;
  el.message.value = '';
  reponsesEnCoursSalon.delete(salonId);
  actualiserApercuReponseSalon();

  if (etatReseau.statut !== 'connecte') {
    ajouterMessageEnAttenteSalon(
      salonId,
      ChatUiShared.creerMessageEnAttente({
        conversationId: salonId,
        auteurId,
        contenu,
        reponse,
      })
    );
    afficherMessages({ conserverPositionScroll: true });
    return;
  }

  if (timersArretSaisie[auteurId]) {
    clearTimeout(timersArretSaisie[auteurId]);
    delete timersArretSaisie[auteurId];
  }

  await window.electronAPI.modifierEtatSaisie({
    conversationId: salonId,
    utilisateurId: auteurId,
    est_saisie: false,
  });

  let envoye;
  try {
    envoye = await window.electronAPI.envoyerMessageSalon({
      salonId,
      utilisateurId: auteurId,
      contenu,
      reponseAId: reponse?.id,
    });
  } catch (erreur) {
    const citeInvalide = LogiqueInterface.estErreurCiteInvalide(erreur);
    ajouterMessageEnAttenteSalon(
      salonId,
      ChatUiShared.creerMessageEnAttente({
        conversationId: salonId,
        auteurId,
        contenu,
        reponse: citeInvalide ? null : reponse,
        raison: messageErreur(erreur),
      })
    );
    afficherMessages({ conserverPositionScroll: true });
    notifier(messageErreur(erreur), true);
    return;
  }
  try {
    await integrerMessageSalonRecu({ salonId, message: envoye });
  } catch (erreur) {
    notifier(messageErreur(erreur), true);
  }
});

el.profil?.addEventListener('click', () => {
  ouvrirSuperposition('profil.html');
});

el.logout?.addEventListener('click', async () => {
  ChatUiShared.oublierRailEnCache();
  try {
    await window.electronAPI.deconnexionSession();
  } catch (erreur) {
    console.error('[logout] échec de deconnexionSession :', erreur);
  }
  await window.electronAPI.allerALaConnexion();
});

async function initialiserUtilisateurCourant() {
  utilisateurActuel = await window.electronAPI.obtenirUtilisateurConnecte();
  utilisateurActuelId = utilisateurActuel?.id ?? '';
}

function appliquerPreferences(nouvelles) {
  if (!nouvelles) return;
  preferences = nouvelles;
  ThemeManager.appliquerTheme(nouvelles.theme, nouvelles.couleursPerso);
  if (nouvelles.langue) I18n.definirLangueActuelle(nouvelles.langue);
  NotifPrefs.definirMode(utilisateurActuelId, nouvelles.modeNotification);
}

const INTERVALLE_NON_LUS_GROUPES_MS = 10_000;

async function prendreCiblePage() {
  const cible = await window.electronAPI.prendreCibleNavigation([
    'salon',
    'serveur',
    'ajout-serveur',
    'invitations',
  ]);
  if (cible?.type === 'salon' && cible.id) salonActifId = cible.id;
  if (cible?.type === 'serveur' && cible.id) {
    serveurActifId = cible.id;
    salonActifId = null;
  }
  return cible;
}

async function suivreCiblePage(cible) {
  if (cible?.type === 'salon' && cible.messageId && salonActifId === cible.id)
    await allerAuMessageSalon(cible.messageId);
  if (cible?.type === 'ajout-serveur') el.creerRail.click();
  if (cible?.type === 'invitations') el.invitations.click();
}

async function initialiser() {
  await I18n.initialiserDepuisElectronAPI(window.electronAPI);
  appliquerTraductionsStatiques();

  await ThemeManager.initialiserDepuisElectronAPI(window.electronAPI);

  try {
    await initialiserUtilisateurCourant();
    appliquerPreferences(await window.electronAPI.obtenirPreferences());
    await chargerEtatReseauEtPresences();
    if (typeof serviceNotifications?.isWindowFocused === 'function') {
      fenetreEstFocusee = Boolean(await serviceNotifications.isWindowFocused());
    }
    const cible = await prendreCiblePage();
    await NotifPrefs.chargerNonLus(window.electronAPI);
    await actualiser();
    window.setInterval(() => {
      if (!superpositionNotifie()) void actualiserNonLusGroupesPrives();
    }, INTERVALLE_NON_LUS_GROUPES_MS);
    await suivreCiblePage(cible);
  } catch (erreur) {
    notifier(messageErreur(erreur), true);
  } finally {
    ThemeManager.pagePrete?.();
  }
}
