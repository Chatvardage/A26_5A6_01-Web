'use strict';

(function (global) {
  const FILTRE_AUCUN = 'aucun';
  const IMAGES_PAR_SECONDE = 30;
  const IMAGES_PAR_SECONDE_MIN = 12;
  const ERR_FILTRE_INDISPONIBLE = 'ERR_FILTRE_INDISPONIBLE';
  const PART_DU_BUDGET = 0.8;
  const LISSAGE = 0.2;
  const IDENTIFIANTS = Object.freeze([
    'aucun',
    'noir-et-blanc',
    'sepia',
    'contraste-eleve',
    'chaud',
    'froid',
    'negatif',
    'oreilles-chien',
    'oreilles-chat',
    'haut-de-forme',
    'chapeau-fete',
    'couronne',
    'lunettes-soleil',
    'lunettes-rondes',
    'moustache',
    'nez-clown',
  ]);

  const rendus = new Map();

  function dessinerImage({ ctx, source, largeur, hauteur }) {
    ctx.filter = 'none';
    ctx.drawImage(source, 0, 0, largeur, hauteur);
  }

  rendus.set(FILTRE_AUCUN, dessinerImage);

  function enregistrerFiltre(id, rendu) {
    if (!IDENTIFIANTS.includes(id) || rendus.has(id)) return false;
    if (typeof rendu !== 'function') return false;
    rendus.set(id, rendu);
    return true;
  }

  function filtreConnu(id) {
    return rendus.has(id) ? id : FILTRE_AUCUN;
  }

  function cadenceDemandee(valeur) {
    return Number.isFinite(valeur) && valeur > 0 ? valeur : IMAGES_PAR_SECONDE;
  }

  function cadenceAdaptee(maximum, dureeMoyenne) {
    if (dureeMoyenne <= 0) return maximum;
    const possible = Math.floor((1000 * PART_DU_BUDGET) / dureeMoyenne);
    const minimum = Math.min(IMAGES_PAR_SECONDE_MIN, maximum);
    return Math.max(minimum, Math.min(maximum, possible));
  }

  function creerBoucle(video, rappel) {
    if (
      typeof video.requestVideoFrameCallback === 'function' &&
      typeof video.cancelVideoFrameCallback === 'function'
    ) {
      let poignee = video.requestVideoFrameCallback(
        function suivante(maintenant) {
          poignee = video.requestVideoFrameCallback(suivante);
          rappel(maintenant);
        }
      );
      return () => video.cancelVideoFrameCallback(poignee);
    }
    let poignee = global.requestAnimationFrame(function suivante(maintenant) {
      poignee = global.requestAnimationFrame(suivante);
      rappel(maintenant);
    });
    return () => global.cancelAnimationFrame(poignee);
  }

  function creerSortie() {
    try {
      const canvas = global.document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const flux = canvas.captureStream(0);
      const pisteSortie = flux.getVideoTracks()[0];
      if (ctx && pisteSortie) return { canvas, ctx, flux, pisteSortie };
    } catch (erreur) {
      throw new Error(ERR_FILTRE_INDISPONIBLE, { cause: erreur });
    }
    throw new Error(ERR_FILTRE_INDISPONIBLE);
  }

  function creerPipelineFiltres(fluxEntrant, options = {}) {
    const cadenceMaximale = cadenceDemandee(options.imagesParSeconde);
    const surErreur =
      typeof options.surErreur === 'function' ? options.surErreur : null;
    let filtre = filtreConnu(options.filtre);
    let erreurSignalee = false;
    let arrete = false;
    let dureeMoyenne = 0;
    let cadence = cadenceMaximale;
    let derniereImage = -Infinity;

    const pistesVideo = fluxEntrant?.getVideoTracks?.() ?? [];
    if (pistesVideo.length === 0) throw new Error(ERR_FILTRE_INDISPONIBLE);
    const { canvas, ctx, flux, pisteSortie } = creerSortie();

    const video = global.document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.srcObject = new global.MediaStream(pistesVideo);
    const surFinCamera = () => signalerErreur();
    pistesVideo.forEach((piste) =>
      piste.addEventListener('ended', surFinCamera)
    );
    Promise.resolve()
      .then(() => video.play())
      .catch(() => {
        if (!arrete) signalerErreur();
      });

    function signalerErreur() {
      filtre = FILTRE_AUCUN;
      if (erreurSignalee) return;
      erreurSignalee = true;
      if (surErreur) surErreur(ERR_FILTRE_INDISPONIBLE);
    }

    function dessiner(maintenant) {
      const largeur = video.videoWidth;
      const hauteur = video.videoHeight;
      if (!largeur || !hauteur) return false;
      if (canvas.width !== largeur) canvas.width = largeur;
      if (canvas.height !== hauteur) canvas.height = hauteur;
      const contexte = {
        ctx,
        source: video,
        largeur,
        hauteur,
        horodatage: maintenant,
      };
      const rendu = rendus.get(filtre);
      if (rendu !== dessinerImage) {
        ctx.save();
        try {
          const resultat = rendu(contexte);
          if (typeof resultat?.then === 'function') {
            Promise.resolve(resultat).catch(() => undefined);
            throw new Error(ERR_FILTRE_INDISPONIBLE);
          }
          return true;
        } catch {
          signalerErreur();
        } finally {
          ctx.restore();
        }
      }
      try {
        dessinerImage(contexte);
        return true;
      } catch {
        signalerErreur();
        return false;
      }
    }

    function surImage(maintenant) {
      if (maintenant - derniereImage < 1000 / cadence - 1) return;
      const debut = global.performance.now();
      if (!dessiner(maintenant)) return;
      derniereImage = maintenant;
      pisteSortie.requestFrame();
      const duree = global.performance.now() - debut;
      dureeMoyenne = dureeMoyenne
        ? dureeMoyenne * (1 - LISSAGE) + duree * LISSAGE
        : duree;
      cadence = cadenceAdaptee(cadenceMaximale, dureeMoyenne);
    }

    const annulerBoucle = creerBoucle(video, surImage);

    return {
      flux,
      changerFiltre(id) {
        filtre = filtreConnu(id);
        erreurSignalee = false;
      },
      arreter() {
        if (arrete) return;
        arrete = true;
        annulerBoucle();
        pistesVideo.forEach((piste) =>
          piste.removeEventListener('ended', surFinCamera)
        );
        flux.getTracks().forEach((piste) => piste.stop());
        video.pause();
        video.srcObject = null;
      },
    };
  }

  global.PipelineFiltres = Object.freeze({
    FILTRE_AUCUN,
    IDENTIFIANTS,
    IMAGES_PAR_SECONDE,
    IMAGES_PAR_SECONDE_MIN,
    ERR_FILTRE_INDISPONIBLE,
    cadenceAdaptee,
    enregistrerFiltre,
    creerPipelineFiltres,
  });
})(globalThis);
