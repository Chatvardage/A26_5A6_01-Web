ChatUiShared.afficherRailDepuisCache({
  conteneur: el.rail,
  avant: el.creerRail,
  serveurActifId,
  nonLus: new Map(),
  surChoix: (serveur) => changerServeur(serveur.id),
});
initialiser();
