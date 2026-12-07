const {
  etat,
  MODE_NOTIFICATION_PAR_DEFAUT,
  envoyerVersRenderer,
} = require('./contexte');
const { chatGateway } = require('./gateway');
const { exposerCanal } = require('./securite');
const { deconnecterAssistantMcp } = require('./assistant-mcp-canaux');
const { afficherPageConnexion } = require('./fenetre');
const { effacerContexte } = require('./telemetrie-electron');
const { retirerNotificationMessage } = require('./notifications');
const {
  apresOuvertureSession,
  apresOuvertureSessionAvecLangueChoisie,
} = require('./preferences');

exposerCanal('session:mot-passe-oublie', ({ courriel }) =>
  chatGateway.demanderReinitialisation(courriel, etat.langueActuelle)
);

exposerCanal('session:authentifier', ({ identifiant, motDePasse }) =>
  chatGateway
    .authentifier({ identifiant, motDePasse })
    .then(
      apresOuvertureSessionAvecLangueChoisie(etat.langueChoisieAvantConnexion)
    )
);
exposerCanal('session:inscription', ({ courriel, motDePasse, pseudo }) =>
  chatGateway
    .inscrire({ courriel, motDePasse, pseudo, langue: etat.langueActuelle })
    .then((resultat) =>
      resultat?.verificationRequise
        ? resultat
        : apresOuvertureSessionAvecLangueChoisie(
            etat.langueChoisieAvantConnexion
          )(resultat)
    )
);
exposerCanal('session:renvoyer-verification', ({ courriel }) =>
  chatGateway.renvoyerVerification(courriel, etat.langueActuelle)
);
exposerCanal('session:restaurer', () =>
  chatGateway.restaurerSession().then(apresOuvertureSession)
);
function oublierCompte() {
  effacerContexte();
  etat.modeNotificationActuel = MODE_NOTIFICATION_PAR_DEFAUT;
  etat.aliasActuel = null;
  etat.avatarActuel = null;
  etat.cibleNavigation = null;
}

exposerCanal('session:deconnexion', async () => {
  await deconnecterAssistantMcp();
  await chatGateway.deconnexion();
  oublierCompte();
});

exposerCanal('session:deconnexion-partout', async () => {
  await chatGateway.deconnexionPartout();
  await deconnecterAssistantMcp();
  oublierCompte();
});

exposerCanal('profil:supprimer-compte', async ({ motDePasseActuel }) => {
  await chatGateway.profilSupprimerCompte(motDePasseActuel);
  await deconnecterAssistantMcp();
  oublierCompte();
  etat.motifRetourConnexion = 'compte-supprime';
});

exposerCanal('session:deconnexion-autres', () =>
  chatGateway.deconnexionAutres()
);

exposerCanal('navigation:motif-retour-connexion', () => {
  const motif = etat.motifRetourConnexion;
  etat.motifRetourConnexion = null;
  return motif;
});

exposerCanal('session:utilisateur-connecte', () =>
  chatGateway.obtenirUtilisateurConnecte()
);

chatGateway.on('session-expiree', (details) => {
  void deconnecterAssistantMcp();
  oublierCompte();
  etat.motifRetourConnexion = details?.suspendu
    ? 'compte-suspendu'
    : 'session-expiree';
  afficherPageConnexion();
});

chatGateway.on('etat-connexion', (etatConnexion) => {
  envoyerVersRenderer('reseau:etat-change', etatConnexion);
});
chatGateway.on('profils-publics', (ids) => {
  envoyerVersRenderer('utilisateurs:profils-change', ids);
});
chatGateway.on('serveur-change', (evenement) => {
  envoyerVersRenderer('serveurs:change', evenement);
});
chatGateway.on('presence-vocale', (evenement) => {
  envoyerVersRenderer('vocal:presence-change', evenement);
});

chatGateway.on('theme-conversation-modifie', (evenement) => {
  envoyerVersRenderer('conversation:theme-change', evenement);
});

chatGateway.on('presence', (presence) => {
  envoyerVersRenderer('presence:change', presence);
});

chatGateway.on('message-modifie', (message) => {
  envoyerVersRenderer('messages:modifie-change', message);
});

chatGateway.on('message-supprime', (message) => {
  retirerNotificationMessage(message?.messageId);
  envoyerVersRenderer('messages:supprime-change', message);
});
chatGateway.on('reaction', (reaction) => {
  envoyerVersRenderer('messages:reaction-change', reaction);
});

chatGateway.on('message-recu', (payload) => {
  envoyerVersRenderer('messages:nouveau', payload);
});

chatGateway.on('lecture', (lecture) => {
  envoyerVersRenderer('messages:lecture-change', lecture);
});

chatGateway.on('synchronisation-requise', () => {
  envoyerVersRenderer('reseau:synchronisation-requise');
});
