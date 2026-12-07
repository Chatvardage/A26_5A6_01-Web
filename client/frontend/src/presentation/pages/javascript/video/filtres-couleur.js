'use strict';

(function (global) {
  const FILTRES_COULEUR = Object.freeze({
    'noir-et-blanc': 'grayscale(1)',
    sepia: 'sepia(1)',
    'contraste-eleve': 'contrast(1.6) saturate(1.2)',
    chaud: 'sepia(0.5) saturate(1.6) hue-rotate(-12deg) brightness(1.05)',
    froid:
      'hue-rotate(180deg) sepia(0.5) hue-rotate(180deg) saturate(1.3) brightness(1.05)',
    negatif: 'invert(1)',
  });

  function creerRendu(filtreCss) {
    return function rendu({ ctx, source, largeur, hauteur }) {
      ctx.filter = filtreCss;
      try {
        ctx.drawImage(source, 0, 0, largeur, hauteur);
      } finally {
        ctx.filter = 'none';
      }
    };
  }

  function enregistrerFiltresCouleur(moteur) {
    let enregistres = 0;
    for (const [id, filtreCss] of Object.entries(FILTRES_COULEUR)) {
      if (moteur.enregistrerFiltre(id, creerRendu(filtreCss))) enregistres += 1;
    }
    return enregistres;
  }

  global.FiltresCouleur = Object.freeze({
    FILTRES_COULEUR,
    creerRendu,
    enregistrerFiltresCouleur,
  });

  if (global.PipelineFiltres) enregistrerFiltresCouleur(global.PipelineFiltres);
})(globalThis);
