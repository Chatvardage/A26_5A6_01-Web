'use strict';

(function (global) {
  const ERR_CAMERA_REFUSEE = 'ERR_CAMERA_REFUSEE';
  const ERR_CAMERA_ABSENTE = 'ERR_CAMERA_ABSENTE';
  const ERR_CAMERA_OCCUPEE = 'ERR_CAMERA_OCCUPEE';
  const ERR_CAMERA_CONTRAINTES = 'ERR_CAMERA_CONTRAINTES';
  const CAMERA_PAR_DEFAUT = '';

  const CODES_PAR_NOM = Object.freeze({
    NotAllowedError: ERR_CAMERA_REFUSEE,
    SecurityError: ERR_CAMERA_REFUSEE,
    PermissionDeniedError: ERR_CAMERA_REFUSEE,
    NotFoundError: ERR_CAMERA_ABSENTE,
    DevicesNotFoundError: ERR_CAMERA_ABSENTE,
    OverconstrainedError: ERR_CAMERA_CONTRAINTES,
    ConstraintNotSatisfiedError: ERR_CAMERA_CONTRAINTES,
    NotReadableError: ERR_CAMERA_OCCUPEE,
    TrackStartError: ERR_CAMERA_OCCUPEE,
    AbortError: ERR_CAMERA_OCCUPEE,
  });

  function codeErreurCamera(erreur) {
    return CODES_PAR_NOM[erreur?.name] ?? ERR_CAMERA_OCCUPEE;
  }

  function contraintes(idCamera) {
    return {
      audio: false,
      video: idCamera ? { deviceId: { exact: idCamera } } : true,
    };
  }

  async function listerCameras(mediaDevices) {
    try {
      const appareils = await mediaDevices.enumerateDevices();
      return appareils
        .filter(
          (appareil) => appareil.kind === 'videoinput' && appareil.deviceId
        )
        .map((appareil) => ({ id: appareil.deviceId, nom: appareil.label }));
    } catch {
      return [];
    }
  }

  async function ouvrirCamera(mediaDevices, idCamera) {
    try {
      const flux = await mediaDevices.getUserMedia(contraintes(idCamera));
      return { flux, idCamera };
    } catch (erreur) {
      const code = codeErreurCamera(erreur);
      if (code === ERR_CAMERA_CONTRAINTES && idCamera) {
        return ouvrirCamera(mediaDevices, CAMERA_PAR_DEFAUT);
      }
      throw new Error(code, { cause: erreur });
    }
  }

  function arreterFlux(flux) {
    flux?.getTracks().forEach((piste) => piste.stop());
  }

  function monter(
    racine,
    { t, mediaDevices, moteur, filtre, surErreurFiltre }
  ) {
    const el = {
      choix: racine.querySelector('[data-camera-choix]'),
      demarrer: racine.querySelector('[data-camera-demarrer]'),
      arreter: racine.querySelector('[data-camera-arreter]'),
      reessayer: racine.querySelector('[data-camera-reessayer]'),
      video: racine.querySelector('[data-camera-video]'),
      message: racine.querySelector('[data-camera-message]'),
    };
    let jeton = 0;
    let session = null;
    let codeAffiche = null;
    let cameras = [];
    let filtreCourant = filtre ?? 'aucun';
    let enOuverture = false;

    function afficherMessage(code) {
      codeAffiche = code;
      el.message.textContent = code ? t(`errors.${code}`) : '';
      el.message.hidden = !code;
      el.reessayer.hidden = !code;
      afficherEtat();
    }

    function afficherEtat() {
      const active = Boolean(session);
      el.demarrer.hidden = active || Boolean(codeAffiche);
      el.arreter.hidden = !active;
      el.video.hidden = !active;
      el.choix.disabled = cameras.length === 0;
    }

    const numeros = new Map();

    function nomCamera(camera) {
      if (camera.nom) return camera.nom;
      if (!numeros.has(camera.id)) numeros.set(camera.id, numeros.size + 1);
      return t('video.cameraNumber', { numero: numeros.get(camera.id) });
    }

    function remplirChoix(idChoisi) {
      const options = [
        { id: CAMERA_PAR_DEFAUT, nom: t('video.defaultCamera') },
        ...cameras.map((camera) => ({
          id: camera.id,
          nom: nomCamera(camera),
        })),
      ];
      el.choix.replaceChildren(
        ...options.map(({ id, nom }) => {
          const option = global.document.createElement('option');
          option.value = id;
          option.textContent = nom;
          return option;
        })
      );
      el.choix.value = options.some(({ id }) => id === idChoisi)
        ? idChoisi
        : CAMERA_PAR_DEFAUT;
      afficherEtat();
    }

    let demandeListe = 0;

    async function actualiserCameras() {
      const mienne = ++demandeListe;
      const liste = await listerCameras(mediaDevices);
      if (mienne !== demandeListe) return;
      cameras = liste;
      remplirChoix(session?.idCamera ?? el.choix.value);
    }

    function couper() {
      if (!session) return;
      session.pistes.forEach((piste) =>
        piste.removeEventListener('ended', session.surFin)
      );
      session.pipeline?.arreter();
      arreterFlux(session.flux);
      el.video.srcObject = null;
      session = null;
    }

    function arreter() {
      jeton += 1;
      enOuverture = false;
      el.demarrer.disabled = false;
      couper();
      afficherEtat();
    }

    async function demarrer() {
      const mien = ++jeton;
      couper();
      afficherMessage(null);
      enOuverture = true;
      el.demarrer.disabled = true;
      try {
        const ouverte = await ouvrirCamera(mediaDevices, el.choix.value);
        if (mien !== jeton) {
          arreterFlux(ouverte.flux);
          return;
        }
        const pipeline = creerPipeline(ouverte.flux);
        const pistes = ouverte.flux.getTracks();
        const surFin = () => {
          arreter();
          afficherMessage(ERR_CAMERA_OCCUPEE);
        };
        pistes.forEach((piste) => piste.addEventListener('ended', surFin));
        session = { ...ouverte, pipeline, pistes, surFin };
        el.video.srcObject = pipeline ? pipeline.flux : ouverte.flux;
        Promise.resolve(el.video.play()).catch(() => undefined);
        afficherEtat();
      } catch (erreur) {
        if (mien === jeton) afficherMessage(erreur.message);
      } finally {
        if (mien === jeton) {
          enOuverture = false;
          el.demarrer.disabled = false;
          afficherEtat();
          void actualiserCameras();
        }
      }
    }

    function creerPipeline(flux) {
      if (!moteur) return null;
      try {
        const pipeline = moteur.creerPipelineFiltres(flux, {
          filtre: filtreCourant,
          surErreur: () => {
            if (session?.pipeline !== pipeline) return;
            pipeline.arreter();
            session.pipeline = null;
            el.video.srcObject = flux;
            filtreCourant = 'aucun';
            surErreurFiltre?.();
          },
        });
        return pipeline;
      } catch {
        filtreCourant = 'aucun';
        surErreurFiltre?.();
        return null;
      }
    }

    function changerFiltre(id) {
      filtreCourant = id;
      if (!session) return;
      if (!session.pipeline) {
        session.pipeline = creerPipeline(session.flux);
        if (!session.pipeline) return;
      }
      session.pipeline.changerFiltre(id);
      el.video.srcObject = session.pipeline.flux;
    }

    function retraduire() {
      afficherMessage(codeAffiche);
      remplirChoix(el.choix.value);
    }

    el.demarrer.addEventListener('click', () => void demarrer());
    el.reessayer.addEventListener('click', () => void demarrer());
    el.arreter.addEventListener('click', arreter);
    el.choix.addEventListener('change', () => {
      if (session || enOuverture) void demarrer();
    });
    mediaDevices.addEventListener?.('devicechange', () => {
      if (!enOuverture) void actualiserCameras();
    });

    afficherMessage(null);
    remplirChoix(CAMERA_PAR_DEFAUT);
    void actualiserCameras();

    return { demarrer, arreter, changerFiltre, retraduire };
  }

  global.CameraApercu = Object.freeze({
    ERR_CAMERA_REFUSEE,
    ERR_CAMERA_ABSENTE,
    ERR_CAMERA_OCCUPEE,
    ERR_CAMERA_CONTRAINTES,
    CAMERA_PAR_DEFAUT,
    codeErreurCamera,
    listerCameras,
    ouvrirCamera,
    monter,
  });
})(globalThis);
