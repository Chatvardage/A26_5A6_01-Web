const { chatGateway } = require('./gateway');
const { exposerCanal } = require('./securite');
const { etat } = require('./contexte');

exposerCanal('profil:obtenir', () => chatGateway.profilObtenir());
exposerCanal('profil:modifier-pseudo', ({ pseudo }) =>
  chatGateway.profilModifierPseudo(pseudo)
);
exposerCanal('profil:modifier-compte', (donnees) =>
  chatGateway.profilModifierCompte(donnees)
);
exposerCanal('profil:supprimer-compte', async ({ motDePasseActuel }) => {
  await chatGateway.profilSupprimerCompte(motDePasseActuel);
  etat.motifRetourConnexion = 'compte-supprime';
});

exposerCanal('utilisateurs:suggestions-dm', () =>
  chatGateway.obtenirSuggestionsDm()
);
exposerCanal('utilisateurs:rechercher', ({ texte }) =>
  chatGateway.rechercherUtilisateurs(texte)
);

exposerCanal('reseau:etat', () => chatGateway.obtenirEtatConnexion());
exposerCanal('reseau:reessayer', () => chatGateway.reconnecterMaintenant());
exposerCanal('presence:obtenir', () => chatGateway.obtenirPresences());
exposerCanal('presence:modifier', ({ statut }) =>
  chatGateway.modifierPresence({ statut })
);

exposerCanal('salons:etat', ({ serveurId, salonId } = {}) =>
  chatGateway.obtenirEtat({ serveurId, salonId })
);
exposerCanal('salons:messages-avant', (donnees) =>
  chatGateway.obtenirMessagesSalonAvant(donnees)
);
exposerCanal('utilisateurs:lister', () => chatGateway.obtenirUtilisateurs());
exposerCanal('serveurs:lister', () => chatGateway.obtenirServeurs());
exposerCanal('serveurs:creer', (donnees) => chatGateway.creerServeur(donnees));
exposerCanal('serveurs:modifier', (donnees) =>
  chatGateway.modifierServeur(donnees)
);
exposerCanal('serveurs:supprimer', ({ serveurId }) =>
  chatGateway.supprimerServeur(serveurId)
);
exposerCanal('serveurs:rejoindre', ({ serveurId }) =>
  chatGateway.rejoindreServeur(serveurId)
);
exposerCanal('serveurs:quitter', ({ serveurId }) =>
  chatGateway.quitterServeur(serveurId)
);
exposerCanal('serveurs:decouvrir', ({ texte, decalage }) =>
  chatGateway.decouvrirServeurs(texte, decalage)
);
exposerCanal('serveurs:expulser', (donnees) =>
  chatGateway.expulserMembre(donnees)
);
exposerCanal('serveurs:bannis', (donnees) => chatGateway.listerBannis(donnees));
exposerCanal('serveurs:lever-bannissement', (donnees) =>
  chatGateway.leverBannissement(donnees)
);
exposerCanal('serveurs:roles-creer', (donnees) =>
  chatGateway.creerRole(donnees)
);
exposerCanal('serveurs:roles-modifier', (donnees) =>
  chatGateway.modifierRole(donnees)
);
exposerCanal('serveurs:roles-supprimer', (donnees) =>
  chatGateway.supprimerRole(donnees)
);
exposerCanal('serveurs:roles-ordonner', (donnees) =>
  chatGateway.ordonnerRoles(donnees)
);
exposerCanal('salons:surcharge', (donnees) =>
  chatGateway.definirSurchargeSalon(donnees)
);
exposerCanal('serveurs:roles-attribuer', (donnees) =>
  chatGateway.attribuerRole(donnees)
);
exposerCanal('serveurs:inviter', (donnees) => chatGateway.inviter(donnees));
exposerCanal('serveurs:membres', (donnees) =>
  chatGateway.obtenirMembresServeur(donnees)
);
exposerCanal('serveurs:membres-parmi', (donnees) =>
  chatGateway.membresParmi(donnees)
);
exposerCanal('serveurs:compter-invitations', () =>
  chatGateway.compterInvitations()
);
exposerCanal('serveurs:accepter-invitation', (donnees) =>
  chatGateway.accepterInvitation(donnees)
);
exposerCanal('serveurs:refuser-invitation', (donnees) =>
  chatGateway.refuserInvitation(donnees)
);
exposerCanal('salons:creer', (donnees) => chatGateway.creerSalon(donnees));
exposerCanal('salons:modifier', (donnees) =>
  chatGateway.modifierSalon(donnees)
);
exposerCanal('salons:supprimer', ({ salonId }) =>
  chatGateway.supprimerSalon(salonId)
);
exposerCanal('salons:envoyer-message', (donnees) =>
  chatGateway.envoyerMessage(donnees)
);
exposerCanal('messages:modifier', (donnees) =>
  chatGateway.modifierMessage(donnees)
);
exposerCanal('messages:reagir', (donnees) =>
  chatGateway.reagirMessage(donnees)
);
exposerCanal('messages:reactions', (donnees) =>
  chatGateway.obtenirReactionsMessage(donnees)
);
exposerCanal('messages:retirer-reaction', (donnees) =>
  chatGateway.retirerReaction(donnees)
);
exposerCanal('messages:supprimer', (donnees) =>
  chatGateway.supprimerMessage(donnees)
);
exposerCanal('messages:signaler', (donnees) =>
  chatGateway.signalerMessage(donnees)
);
exposerCanal('blocages:lister', () => chatGateway.listerBloques());
exposerCanal('blocages:modifier', (donnees) =>
  chatGateway.bloquerUtilisateur(donnees)
);
exposerCanal('obtenir-conversations-privees', () =>
  chatGateway.obtenirConversationsPrivees()
);
exposerCanal('obtenir-messages-prive-avant', (donnees) =>
  chatGateway.obtenirMessagesPriveesAvant(donnees)
);

exposerCanal('messages:non-lus', () => chatGateway.obtenirNonLus());
exposerCanal('messages:marquer-lu', (donnees) =>
  chatGateway.marquerConversationLue(donnees)
);
exposerCanal('messages:rechercher', (donnees) =>
  chatGateway.rechercherMessages(donnees)
);
exposerCanal('messages:resumer-recherche', (donnees) =>
  chatGateway.resumerRecherche(donnees)
);
exposerCanal('messages:lectures', (donnees) =>
  chatGateway.obtenirLectures(donnees)
);
exposerCanal('groupes:obtenir', (donnees) =>
  chatGateway.obtenirGroupePrive(donnees)
);
exposerCanal('groupes:modifier', (donnees) =>
  chatGateway.modifierGroupePrive(donnees)
);
exposerCanal('groupes:lister', () => chatGateway.listerGroupesPrives());
exposerCanal('groupes:lecture', (donnees) =>
  chatGateway.marquerGroupePriveLu(donnees)
);
exposerCanal('groupes:creer', (donnees) =>
  chatGateway.creerGroupePrive(donnees)
);
exposerCanal('groupes:historique', (donnees) =>
  chatGateway.historiqueGroupePrive(donnees)
);
exposerCanal('groupes:envoyer', (donnees) =>
  chatGateway.envoyerMessageGroupePrive(donnees)
);
exposerCanal('groupes:quitter', (donnees) =>
  chatGateway.quitterGroupePrive(donnees)
);
exposerCanal('groupes:supprimer', (donnees) =>
  chatGateway.supprimerGroupePrive(donnees)
);
exposerCanal('conversation:theme-obtenir', (donnees) =>
  chatGateway.obtenirThemeConversation(donnees)
);
exposerCanal('conversation:theme-modifier', (donnees) =>
  chatGateway.modifierThemeConversation(donnees)
);
exposerCanal('conversation:theme-effacer', (donnees) =>
  chatGateway.effacerThemeConversation(donnees)
);
exposerCanal('chiffrement:sauvegarder', () =>
  chatGateway.sauvegarderHistoriqueDm()
);
exposerCanal('chiffrement:restaurer', (donnees) =>
  chatGateway.restaurerHistoriqueDm(donnees)
);
exposerCanal('chiffrement:numero-securite', (donnees) =>
  chatGateway.numeroSecurite(donnees)
);
exposerCanal('chiffrement:appareils-changes', (donnees) =>
  chatGateway.appareilsChanges(donnees)
);
exposerCanal('chiffrement:accepter-appareils', (donnees) =>
  chatGateway.accepterAppareils(donnees)
);
exposerCanal('chiffrement:mes-appareils', () => chatGateway.mesAppareils());

exposerCanal('envoyer-message-prive', (donnees) =>
  chatGateway.envoyerMessagePrive(donnees)
);
exposerCanal('messages:envoyer-vocal', (donnees) =>
  chatGateway.envoyerVocal(donnees)
);
exposerCanal('messages:lire-vocal', (donnees) =>
  chatGateway.lireVocal(donnees)
);
exposerCanal('messages:transcrire-vocal', (donnees) =>
  chatGateway.transcrireVocal(donnees)
);
exposerCanal('demarrer-conversation-privee', (donnees) =>
  chatGateway.demarrerConversationPrivee(donnees)
);

exposerCanal('modifier-etat-saisie', (donnees) =>
  chatGateway.modifierEtatSaisie(donnees)
);

exposerCanal('obtenir-etats-saisie', (donnees) =>
  chatGateway.obtenirEtatsSaisie(donnees)
);
