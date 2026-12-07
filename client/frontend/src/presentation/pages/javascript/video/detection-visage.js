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

  async function creerAvecRepli(vision, fileset, modele, delegues = DELEGUES) {
    const erreurs = [];
    for (const delegate of delegues) {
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
      cause: new AggregateError(erreurs, delegues.join(', ')),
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
    let { detecteur, delegate } = await creerAvecRepli(
      bibliotheque,
      fileset,
      modele
    );
    let dernierHorodatage = 0;
    let ferme = false;
    let bascule = false;
    let echec = null;

    function basculerSurCpu(erreur) {
      if (delegate !== 'GPU') throw erreur;
      detecteur.close();
      delegate = null;
      bascule = true;
      creerAvecRepli(bibliotheque, fileset, modele, ['CPU']).then(
        (cree) => {
          bascule = false;
          if (ferme) {
            cree.detecteur.close();
            return;
          }
          detecteur = cree.detecteur;
          delegate = cree.delegate;
        },
        (erreurCpu) => {
          echec = erreurCpu;
        }
      );
    }

    return {
      get delegate() {
        return delegate;
      },
      detecter(source, horodatage) {
        if (echec) throw echec;
        if (ferme || bascule) return [];
        const instant = Number.isFinite(horodatage)
          ? Math.max(horodatage, dernierHorodatage + 1)
          : dernierHorodatage + 1;
        dernierHorodatage = instant;
        try {
          const resultat = detecteur.detectForVideo(source, instant);
          return resultat?.faceLandmarks ?? [];
        } catch (erreur) {
          basculerSurCpu(erreur);
          return [];
        }
      },
      fermer() {
        if (ferme) return;
        ferme = true;
        if (!bascule) detecteur.close();
      },
    };
  }

  global.DetectionVisage = Object.freeze({
    VISAGES_MAX,
    cheminsParDefaut,
    creerDetecteurVisage,
  });
})(globalThis);
