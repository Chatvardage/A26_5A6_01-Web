/**
 * Réglages audio du vocal propres à cet ordinateur : micro, sortie et volumes.
 * Ils restent locaux (les périphériques diffèrent d'un poste à l'autre) et
 * sont partagés entre la page du profil et celle des salons : un changement
 * dans le profil s'applique à l'appel en cours, sans le couper.
 */
const AudioVocal = (() => {
  const CLEF = 'chatvardage:audio-vocal';
  const PAR_DEFAUT = 'default';
  const VOLUME_MAX = 200;
  /** Profils d'entrée, comme Discord : traitements du navigateur (WebRTC). */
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
    } catch {
      // Stockage indisponible : le réglage vaut pour cette page seulement.
    }
    return reglages;
  }

  /** Appelé quand une autre page (le profil) change les réglages. */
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

  /**
   * Nom affiché d'un périphérique : les entrées virtuelles du système
   * (« default », « communications ») portent un nom anglais et technique.
   */
  function nomAffiche(appareil, index, traduire) {
    if (appareil.id === PAR_DEFAUT) {
      return traduire('voiceSettings.systemDefault', 'Par défaut du système');
    }
    if (appareil.id === 'communications') {
      return traduire('voiceSettings.systemCommunications', 'Communications');
    }
    return (
      appareil.nom ||
      `${traduire('voiceSettings.device', 'Périphérique')} ${index + 1}`
    );
  }

  /** Traitements actifs selon le profil d'entrée. */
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

  /**
   * Contrainte getUserMedia / LiveKit : micro choisi et traitements. « ideal »
   * et non « exact » : un micro débranché laisse place à celui du système au
   * lieu de faire échouer la capture.
   */
  function contrainteMicro(reglages) {
    return {
      ...(reglages.micro === PAR_DEFAUT
        ? {}
        : { deviceId: { ideal: reglages.micro } }),
      ...traitements(reglages),
    };
  }

  /**
   * Processeur de piste LiveKit qui applique le volume d'entrée (gain Web
   * Audio) avant l'envoi, donc avant le chiffrement de bout en bout.
   */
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
