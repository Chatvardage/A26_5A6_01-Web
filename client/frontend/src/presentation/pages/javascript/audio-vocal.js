const AudioVocal = (() => {
  const CLEF = 'chatvardage:audio-vocal';
  const PAR_DEFAUT = 'default';
  const VOLUME_MAX = 200;
  const PROFILS = ['isolement', 'studio', 'perso'];
  const DEFAUT = Object.freeze({
    micro: PAR_DEFAUT,
    sortie: PAR_DEFAUT,
    volumeMicro: 100,
    volumeSortie: 100,
    profil: 'isolement',
    suppressionBruit: true,
    annulationEcho: true,
    gainAutomatique: true,
  });

  const volume = (valeur, defaut) => {
    const nombre = Number(valeur);
    return Number.isFinite(nombre)
      ? Math.min(VOLUME_MAX, Math.max(0, Math.round(nombre)))
      : defaut;
  };
  const identifiant = (valeur) =>
    typeof valeur === 'string' && valeur ? valeur : PAR_DEFAUT;

  function normaliser(brut) {
    const source = brut && typeof brut === 'object' ? brut : {};
    const booleen = (cle) =>
      typeof source[cle] === 'boolean' ? source[cle] : DEFAUT[cle];
    return {
      micro: identifiant(source.micro),
      sortie: identifiant(source.sortie),
      volumeMicro: volume(source.volumeMicro, DEFAUT.volumeMicro),
      volumeSortie: volume(source.volumeSortie, DEFAUT.volumeSortie),
      profil: PROFILS.includes(source.profil) ? source.profil : DEFAUT.profil,
      suppressionBruit: booleen('suppressionBruit'),
      annulationEcho: booleen('annulationEcho'),
      gainAutomatique: booleen('gainAutomatique'),
    };
  }

  function lire() {
    try {
      return normaliser(JSON.parse(localStorage.getItem(CLEF) ?? '{}'));
    } catch {
      return { ...DEFAUT };
    }
  }

  function ecrire(changements) {
    const reglages = normaliser({ ...lire(), ...changements });
    try {
      localStorage.setItem(CLEF, JSON.stringify(reglages));
    } catch {}
    return reglages;
  }

  function surChangement(rappel) {
    window.addEventListener('storage', (evenement) => {
      if (evenement.key === CLEF) rappel(lire());
    });
  }

  async function peripheriques() {
    const liste =
      (await navigator.mediaDevices?.enumerateDevices?.().catch(() => [])) ??
      [];
    const garder = (type) =>
      liste
        .filter((p) => p.kind === type && p.deviceId)
        .map((p) => ({ id: p.deviceId, nom: p.label }));
    return { entrees: garder('audioinput'), sorties: garder('audiooutput') };
  }

  function nomAffiche(appareil, index, t) {
    if (appareil.id === PAR_DEFAUT) return t('voiceSettings.systemDefault');
    if (appareil.id === 'communications') {
      return t('voiceSettings.systemCommunications');
    }
    return appareil.nom || `${t('voiceSettings.device')} ${index + 1}`;
  }

  function traitements(reglages) {
    if (reglages.profil === 'studio') {
      return {
        noiseSuppression: false,
        echoCancellation: false,
        autoGainControl: false,
      };
    }
    if (reglages.profil === 'perso') {
      return {
        noiseSuppression: reglages.suppressionBruit,
        echoCancellation: reglages.annulationEcho,
        autoGainControl: reglages.gainAutomatique,
      };
    }
    return {
      noiseSuppression: true,
      echoCancellation: true,
      autoGainControl: true,
    };
  }

  function contrainteMicro(reglages) {
    return {
      ...(reglages.micro === PAR_DEFAUT
        ? {}
        : { deviceId: { ideal: reglages.micro } }),
      ...traitements(reglages),
    };
  }

  function creerProcesseurGain(gainInitial) {
    let noeuds = null;
    const processeur = {
      name: 'chatvardage-volume-micro',
      processedTrack: undefined,
      gain: gainInitial,
      async init({ track, audioContext }) {
        const contexte = audioContext ?? new AudioContext();
        const source = contexte.createMediaStreamSource(
          new MediaStream([track])
        );
        const gain = contexte.createGain();
        gain.gain.value = processeur.gain;
        const destination = contexte.createMediaStreamDestination();
        source.connect(gain);
        gain.connect(destination);
        noeuds = { source, gain };
        processeur.processedTrack = destination.stream.getAudioTracks()[0];
      },
      async restart(options) {
        await processeur.destroy();
        await processeur.init(options);
      },
      async destroy() {
        noeuds?.source.disconnect();
        noeuds?.gain.disconnect();
        noeuds = null;
      },
      regler(valeur) {
        processeur.gain = valeur;
        if (noeuds) noeuds.gain.gain.value = valeur;
      },
    };
    return processeur;
  }

  return {
    CLEF,
    PAR_DEFAUT,
    VOLUME_MAX,
    PROFILS,
    traitements,
    nomAffiche,
    lire,
    ecrire,
    surChangement,
    peripheriques,
    contrainteMicro,
    creerProcesseurGain,
  };
})();

if (typeof window !== 'undefined') window.AudioVocal = AudioVocal;
