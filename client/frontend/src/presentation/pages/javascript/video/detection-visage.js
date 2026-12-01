'use strict';

(function (global) {
  const ERR_FILTRE_INDISPONIBLE = 'ERR_FILTRE_INDISPONIBLE';
  const DELEGUES = Object.freeze(['GPU', 'CPU']);
  const VISAGES_MAX = 2;

  function cheminsParDefaut(base) {
    return {
      wasm: new URL('../../../assets/mediapipe/wasm', base).href,
      modele: new URL('../../../assets/modeles/face_landmarker.task', base)
        .href,
    };
  }

  async function creerAvecRepli(vision, fileset, modele) {
    const erreurs = [];
    for (const delegate of DELEGUES) {
      try {
        const detecteur = await vision.FaceLandmarker.createFromOptions(
          fileset,
          {
            baseOptions: { modelAssetPath: modele, delegate },
            runningMode: 'VIDEO',
            numFaces: VISAGES_MAX,
          }
        );
        return { detecteur, delegate };
      } catch (erreur) {
        erreurs.push(erreur);
      }
    }
    throw new Error(ERR_FILTRE_INDISPONIBLE, {
      cause: new AggregateError(erreurs, DELEGUES.join(', ')),
    });
  }

  async function creerDetecteurVisage({ vision, chemins } = {}) {
    const bibliotheque = vision ?? global.Vision;
    if (!bibliotheque) throw new Error(ERR_FILTRE_INDISPONIBLE);
    const { wasm, modele } = chemins ?? cheminsParDefaut(global.location.href);
    let fileset;
    try {
      fileset = await bibliotheque.FilesetResolver.forVisionTasks(wasm);
    } catch (erreur) {
      throw new Error(ERR_FILTRE_INDISPONIBLE, { cause: erreur });
    }
    const { detecteur, delegate } = await creerAvecRepli(
      bibliotheque,
      fileset,
      modele
    );
    let dernierHorodatage = 0;
    let ferme = false;

    return {
      delegate,
      detecter(source, horodatage) {
        if (ferme) return [];
        const instant = Number.isFinite(horodatage)
          ? Math.max(horodatage, dernierHorodatage + 1)
          : dernierHorodatage + 1;
        dernierHorodatage = instant;
        const resultat = detecteur.detectForVideo(source, instant);
        return resultat?.faceLandmarks ?? [];
      },
      fermer() {
        if (ferme) return;
        ferme = true;
        detecteur.close();
      },
    };
  }

  global.DetectionVisage = Object.freeze({
    VISAGES_MAX,
    cheminsParDefaut,
    creerDetecteurVisage,
  });
})(globalThis);
