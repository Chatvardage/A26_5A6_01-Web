const controleurVocalSalon = window.AudioMessages.initialiser({
  cible: () => (salonActif()?.peutEcrire ? salonActifId : null),
});
let envoiVocalSalon = false;
const piecesSalon = window.PiecesJointes.initialiserSaisie({
  cible: () => (salonActif()?.peutEcrire ? salonActifId : null),
});
window.PiecesJointes.brancherDepot({
  zone: document.getElementById('main'),
  controleur: () => (salonActif()?.peutEcrire ? piecesSalon : null),
});

function envoyerPiecesSalon(contenu) {
  const salonId = salonActifId;
  const auteurId = utilisateurActuelId;
  const reponse = reponsesEnCoursSalon.get(salonId) ?? null;
  const message = window.PiecesJointes.creerMessageEnAttente({
    conversationId: salonId,
    auteurId,
    contenu,
    reponse,
    pieces: piecesSalon.prendre(),
  });
  el.message.value = '';
  reponsesEnCoursSalon.delete(salonId);
  actualiserApercuReponseSalon();
  ajouterMessageEnAttenteSalon(salonId, message);
  if (etatReseau.statut !== 'connecte') {
    afficherMessages({ conserverPositionScroll: true });
    return;
  }
  if (timersArretSaisie[salonId]) {
    clearTimeout(timersArretSaisie[salonId]);
    delete timersArretSaisie[salonId];
  }
  void signalerSaisie(salonId, auteurId, false);
  void reessayerMessageEnAttenteSalon(message);
}

el.formulaire.addEventListener('submit', async (event) => {
  event.preventDefault();
  const contenu = el.message.value.trim();
  const vocal = controleurVocalSalon.obtenir();
  const pieces = piecesSalon.obtenir();
  if (
    !salonActifId ||
    envoiVocalSalon ||
    (!contenu && !vocal && !pieces.length)
  )
    return;

  if (vocal) {
    if (vocal.destination !== salonActifId) {
      notifier(t('audio.wrongConversation'), true);
      return;
    }
    const salonId = salonActifId;
    const reponse = reponsesEnCoursSalon.get(salonId) ?? null;
    envoiVocalSalon = true;
    controleurVocalSalon.verrouiller(true);
    try {
      const envoye = await window.electronAPI.envoyerVocal({
        type: 'salon',
        cibleId: salonId,
        donnees: await vocal.blob.arrayBuffer(),
        dureeMs: vocal.duree,
        reponseAId: reponse?.id,
      });
      if (controleurVocalSalon.obtenir() === vocal)
        controleurVocalSalon.effacer();
      if (reponsesEnCoursSalon.get(salonId) === reponse)
        reponsesEnCoursSalon.delete(salonId);
      actualiserApercuReponseSalon();
      await integrerMessageSalonRecu({ salonId, message: envoye });
    } catch (erreur) {
      notifier(messageErreur(erreur), true);
    } finally {
      envoiVocalSalon = false;
      controleurVocalSalon.verrouiller(false);
    }
    return;
  }

  if (pieces.length) {
    envoyerPiecesSalon(contenu);
    return;
  }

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

  if (timersArretSaisie[salonId]) {
    clearTimeout(timersArretSaisie[salonId]);
    delete timersArretSaisie[salonId];
  }

  void signalerSaisie(salonId, auteurId, false);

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
  if (!nouvelles) return Promise.resolve();
  preferences = nouvelles;
  ThemeManager.appliquerTheme(nouvelles.theme, nouvelles.couleursPerso);
  const langue = nouvelles.langue
    ? I18n.definirLangueActuelle(nouvelles.langue)
    : undefined;
  NotifPrefs.definirMode(utilisateurActuelId, nouvelles.modeNotification);
  return Promise.resolve(langue);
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
    await appliquerPreferences(await window.electronAPI.obtenirPreferences());
    appliquerTraductionsStatiques();
    await chargerEtatReseauEtPresences();
    if (typeof serviceNotifications?.isWindowFocused === 'function') {
      fenetreEstFocusee = Boolean(await serviceNotifications.isWindowFocused());
    }
    const cible = await prendreCiblePage();
    await actualiser({
      avantAffichage: NotifPrefs.chargerNonLus(window.electronAPI),
    });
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
