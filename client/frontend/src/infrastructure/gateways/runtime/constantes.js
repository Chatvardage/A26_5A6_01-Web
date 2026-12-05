'use strict';

function creerDmId(utilisateurAId, utilisateurBId) {
  return [utilisateurAId, utilisateurBId].sort().join(':');
}

function fichiersCites(fichiers) {
  if (Array.isArray(fichiers) && fichiers.length) {
    return {
      fichiers: fichiers.map((fichier) => ({
        type: typeof fichier?.type === 'string' ? fichier.type : null,
      })),
    };
  }
  if (Number.isSafeInteger(fichiers) && fichiers > 0) {
    return {
      fichiers: Array.from({ length: fichiers }, () => ({ type: null })),
    };
  }
  return {};
}

function mapperReponse(brut) {
  const reference = brut.replyTo;
  if (!reference) return {};
  return {
    reponseA: {
      id: reference.id ?? null,
      auteurId: reference.authorId ?? null,
      extrait: reference.excerpt ?? null,
      indisponible: Boolean(reference.unavailable),
      ...(reference.vocal === true ? { vocal: true } : {}),
      ...fichiersCites(reference.fichiers),
    },
  };
}

function erreurReponseInvalide(erreur, reponseAId) {
  if (
    reponseAId &&
    erreur?.statut === 400 &&
    (erreur.codeServeur === CODE_SERVEUR_CITE_INVALIDE ||
      erreur.messageServeur === MESSAGE_SERVEUR_CITE_INVALIDE)
  ) {
    throw new Error('ERR_MESSAGE_CITE_INVALIDE');
  }
  throw erreur;
}

function mapperCompteurs(liste) {
  return liste.map((compteur) => ({
    emoji: compteur.emoji,
    nombre: compteur.count,
  }));
}

function mapperReactions(brut) {
  if (!Array.isArray(brut?.reactions)) return {};
  return {
    reactions: mapperCompteurs(brut.reactions),
    maReaction: brut.myReaction ?? null,
  };
}

const MESSAGE_SERVEUR_REACTION_INTROUVABLE = 'Réaction introuvable';
const MESSAGE_SERVEUR_CITE_INVALIDE = 'Message cité invalide';
const CODE_SERVEUR_CITE_INVALIDE = 'REPLY_TARGET_INVALID';

const DELAI_RECONNEXION_INITIAL_MS = 1000;
const DELAI_RECONNEXION_MAX_MS = 15000;
const TAILLE_PAGE_MESSAGES = 15;
const TAILLE_PAGE_RECHERCHE = 20;
const TAILLE_PAGE_MEMBRES = 50;
const MEMBRES_SUGGERES_PAR_SERVEUR = 20;
const INTERVALLE_POLL_PRESENCE_MS = 20000;
const NOMBRE_MAX_IDS_PUBLICS = 100;
const NOMBRE_MAX_IDS_LOOKUP = 100;
const AUTEUR_SYSTEME = 'system';
const DUREE_PRIORITE_HORS_LIGNE_MS = 100_000;
const INTERVALLE_BATTEMENT_COEUR_MS = 15000;
const DELAI_REPLI_CONNEXION_PRETE_MS = 5000;
const DELAI_ACK_REJOINDRE_SALON_MS = 8000;
const MAX_PRESENCES_SUIVIES = 500;
const DELAI_SUIVI_PRESENCE_MS = 1100;
const DELAI_BATTEMENT_COEUR_MS = 5000;
const DUREE_VALIDITE_SAISIE_MS = 12_000;
const CAUSE_HORS_LIGNE = 'hors-ligne';
const CAUSE_SERVEUR_INJOIGNABLE = 'serveur-injoignable';
const NOM_FICHIER_SESSION = 'session.json';
const CHEMIN_CONNEXION = '/api/auth/login';
const CHEMIN_INSCRIPTION = '/api/auth/register';
const CODES_ERREUR_SERVEUR = {
  E2E_REQUIRED: 'ERR_CHIFFREMENT_REQUIS',
  REPORT_PROOF_INVALID: 'ERR_SIGNALEMENT_PREUVE',
  COMPTE_SUSPENDU: 'ERR_COMPTE_SUSPENDU',
  COURRIEL_NON_VERIFIE: 'ERR_COURRIEL_NON_VERIFIE',
  USER_BLOCKED: 'ERR_UTILISATEUR_BLOQUE',
  SERVER_BANNED: 'ERR_SERVEUR_BANNI',
  TRANSCRIPTION_VOCAL_INTROUVABLE: 'ERR_MESSAGE_INTROUVABLE',
  TRANSCRIPTION_RATE_LIMITED: 'ERR_TRANSCRIPTION_LIMITE',
  TRANSCRIPTION_AUDIO_REQUIS: 'ERR_TRANSCRIPTION_AUDIO_INVALIDE',
  TRANSCRIPTION_AUDIO_INATTENDU: 'ERR_TRANSCRIPTION_AUDIO_INVALIDE',
  TRANSCRIPTION_AUDIO_TROP_VOLUMINEUX: 'ERR_TRANSCRIPTION_AUDIO_INVALIDE',
  TRANSCRIPTION_AUDIO_FORMAT_INVALIDE: 'ERR_TRANSCRIPTION_AUDIO_INVALIDE',
  TRANSCRIPTION_AUDIO_REFUSE: 'ERR_TRANSCRIPTION_AUDIO_INVALIDE',
  TRANSCRIPTION_DUREE_INVALIDE: 'ERR_TRANSCRIPTION_AUDIO_INVALIDE',
  TRANSCRIPTION_NON_CONFIGUREE: 'ERR_TRANSCRIPTION_INDISPONIBLE',
  TRANSCRIPTION_FOURNISSEUR_SATURE: 'ERR_TRANSCRIPTION_INDISPONIBLE',
  TRANSCRIPTION_FOURNISSEUR_ERREUR: 'ERR_TRANSCRIPTION_INDISPONIBLE',
  TRANSCRIPTION_TIMEOUT: 'ERR_TRANSCRIPTION_INDISPONIBLE',
  COULEURS_PERSO_FORMAT: 'ERR_COULEURS_PERSO_FORMAT',
  COULEURS_PERSO_JETON_INCONNU: 'ERR_COULEURS_PERSO_JETON_INCONNU',
  COULEURS_PERSO_COULEUR_INVALIDE: 'ERR_COULEURS_PERSO_COULEUR_INVALIDE',
  COULEURS_PERSO_TROP_GRAND: 'ERR_COULEURS_PERSO_TROP_GRAND',
  CONVERSATION_INTROUVABLE: 'ERR_CONVERSATION_INTROUVABLE',
  CONVERSATION_THEME_SOI_MEME: 'ERR_CONVERSATION_THEME_INVALIDE',
  CONVERSATION_THEME_VIDE: 'ERR_CONVERSATION_THEME_INVALIDE',
  CONVERSATION_FOND_FORMAT: 'ERR_CONVERSATION_FOND_FORMAT',
  CONVERSATION_FOND_TYPE: 'ERR_CONVERSATION_FOND_FORMAT',
  CONVERSATION_FOND_TROP_GRAND: 'ERR_CONVERSATION_FOND_TROP_GRAND',
};
const CHEMIN_RENVOI_VERIFICATION = '/api/auth/verifier-courriel/renvoyer';
const CHEMINS_SANS_SESSION = [
  CHEMIN_RENVOI_VERIFICATION,
  CHEMIN_CONNEXION,
  CHEMIN_INSCRIPTION,
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/auth/forgot-password',
];

module.exports = {
  CODES_ERREUR_SERVEUR,
  CHEMIN_RENVOI_VERIFICATION,
  erreurReponseInvalide,
  mapperReponse,
  mapperCompteurs,
  mapperReactions,
  MESSAGE_SERVEUR_REACTION_INTROUVABLE,
  DELAI_SUIVI_PRESENCE_MS,
  MAX_PRESENCES_SUIVIES,
  CAUSE_HORS_LIGNE,
  CAUSE_SERVEUR_INJOIGNABLE,
  CHEMINS_SANS_SESSION,
  CHEMIN_CONNEXION,
  CHEMIN_INSCRIPTION,
  DELAI_ACK_REJOINDRE_SALON_MS,
  DELAI_BATTEMENT_COEUR_MS,
  DELAI_RECONNEXION_INITIAL_MS,
  DELAI_RECONNEXION_MAX_MS,
  DELAI_REPLI_CONNEXION_PRETE_MS,
  DUREE_PRIORITE_HORS_LIGNE_MS,
  DUREE_VALIDITE_SAISIE_MS,
  INTERVALLE_BATTEMENT_COEUR_MS,
  INTERVALLE_POLL_PRESENCE_MS,
  MEMBRES_SUGGERES_PAR_SERVEUR,
  NOMBRE_MAX_IDS_LOOKUP,
  AUTEUR_SYSTEME,
  NOMBRE_MAX_IDS_PUBLICS,
  NOM_FICHIER_SESSION,
  TAILLE_PAGE_MEMBRES,
  TAILLE_PAGE_MESSAGES,
  TAILLE_PAGE_RECHERCHE,
  creerDmId,
};
