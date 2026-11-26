/* global AudioVocal, t -- définis par audio-vocal.js et profil.js */
/* Section « Voix et vidéo » du profil : périphériques, volumes, test du micro
   et profil d'entrée, sur le modèle de Discord. */
(() => {
  const el = {
    micro: document.getElementById('voix-micro'),
    sortie: document.getElementById('voix-sortie'),
    volumeMicro: document.getElementById('voix-volume-micro'),
    volumeSortie: document.getElementById('voix-volume-sortie'),
    test: document.getElementById('voix-test'),
    niveau: document.getElementById('voix-niveau'),
    message: document.getElementById('voix-message'),
    profils: [...document.querySelectorAll('input[name="voix-profil"]')],
    perso: document.getElementById('voix-perso'),
    bruit: document.getElementById('voix-bruit'),
    echo: document.getElementById('voix-echo'),
    gain: document.getElementById('voix-gain'),
  };
  if (!el.micro || typeof AudioVocal === 'undefined') return;

  const traduire = (cle, repli) => {
    const texte = typeof t === 'function' ? t(cle) : cle;
    return texte && texte !== cle ? texte : repli;
  };
  const SEGMENTS = 60;
  let essai = null;
  // Démarrage en cours (getUserMedia est asynchrone) : chaque arrêt
  // incrémente le jeton, ce qui annule un démarrage pas encore terminé.
  let jeton = 0;
  let demarrage = false;

  for (let i = 0; i < SEGMENTS; i += 1) {
    el.niveau.appendChild(document.createElement('span'));
  }

  function afficherCurseur(curseur, valeur) {
    curseur.value = String(valeur);
    curseur.style.setProperty(
      '--remplissage',
      `${(valeur / AudioVocal.VOLUME_MAX) * 100}%`
    );
    curseur.setAttribute('aria-valuetext', `${valeur} %`);
    curseur.title = `${valeur} %`;
  }

  function afficherReglages(reglages) {
    afficherCurseur(el.volumeMicro, reglages.volumeMicro);
    afficherCurseur(el.volumeSortie, reglages.volumeSortie);
    for (const radio of el.profils) {
      radio.checked = radio.value === reglages.profil;
    }
    el.perso.hidden = reglages.profil !== 'perso';
    el.bruit.checked = reglages.suppressionBruit;
    el.echo.checked = reglages.annulationEcho;
    el.gain.checked = reglages.gainAutomatique;
  }

  function remplirListe(select, appareils, choisi) {
    const options = appareils.length
      ? appareils
      : [{ id: AudioVocal.PAR_DEFAUT, nom: '' }];
    select.replaceChildren(
      ...options.map((appareil, index) => {
        const option = document.createElement('option');
        option.value = appareil.id;
        option.textContent = AudioVocal.nomAffiche(appareil, index, traduire);
        return option;
      })
    );
    const existe = options.some((appareil) => appareil.id === choisi);
    select.value = existe ? choisi : options[0].id;
  }

  // Sans autorisation du micro, les noms des périphériques restent vides.
  // On ne la demande que sur une action de l'utilisateur (ouvrir une liste),
  // jamais à la simple ouverture du profil.
  let nomsDebloques = false;
  async function remplirPeripheriques({ debloquer = false } = {}) {
    let { entrees, sorties } = await AudioVocal.peripheriques();
    if (
      debloquer &&
      !nomsDebloques &&
      entrees.some((appareil) => !appareil.nom) &&
      !essai
    ) {
      nomsDebloques = true;
      try {
        const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
        flux.getTracks().forEach((piste) => piste.stop());
        ({ entrees, sorties } = await AudioVocal.peripheriques());
      } catch {
        // Noms génériques : la liste reste utilisable.
      }
    }
    const reglages = AudioVocal.lire();
    remplirListe(el.micro, entrees, reglages.micro);
    remplirListe(el.sortie, sorties, reglages.sortie);
  }

  function afficherMessage(cle, repli) {
    el.message.textContent = cle ? traduire(cle, repli) : '';
    el.message.hidden = !cle;
  }

  function afficherNiveau(niveau) {
    const actifs = Math.round(niveau * SEGMENTS);
    [...el.niveau.children].forEach((segment, index) => {
      segment.classList.toggle('actif', index < actifs);
    });
    el.niveau.setAttribute('aria-valuenow', String(Math.round(niveau * 100)));
  }

  async function demarrerTest() {
    const reglages = AudioVocal.lire();
    const mien = ++jeton;
    demarrage = true;
    afficherMessage(null);
    let flux = null;
    let contexte = null;
    try {
      flux = await navigator.mediaDevices.getUserMedia({
        audio: AudioVocal.contrainteMicro(reglages),
      });
      if (mien !== jeton) {
        flux.getTracks().forEach((piste) => piste.stop());
        return;
      }
      contexte = new AudioContext();
      const source = contexte.createMediaStreamSource(flux);
      const gainMicro = contexte.createGain();
      const analyseur = contexte.createAnalyser();
      const gainSortie = contexte.createGain();
      const destination = contexte.createMediaStreamDestination();
      analyseur.fftSize = 1024;
      gainMicro.gain.value = reglages.volumeMicro / 100;
      gainSortie.gain.value = reglages.volumeSortie / 100;
      source.connect(gainMicro);
      gainMicro.connect(analyseur);
      gainMicro.connect(gainSortie);
      gainSortie.connect(destination);
      const lecteur = new Audio();
      lecteur.srcObject = destination.stream;
      if (reglages.sortie !== AudioVocal.PAR_DEFAUT && lecteur.setSinkId) {
        await lecteur.setSinkId(reglages.sortie).catch(() => undefined);
      }
      await lecteur.play().catch(() => undefined);
      if (mien !== jeton) {
        flux.getTracks().forEach((piste) => piste.stop());
        lecteur.pause();
        void contexte.close();
        return;
      }
      essai = { flux, contexte, gainMicro, gainSortie, lecteur, image: 0 };
      const mesures = new Float32Array(analyseur.fftSize);
      const mesurer = () => {
        if (!essai) return;
        analyseur.getFloatTimeDomainData(mesures);
        let somme = 0;
        for (const valeur of mesures) somme += valeur * valeur;
        const rms = Math.sqrt(somme / mesures.length) || 1e-8;
        const decibels = 20 * Math.log10(rms);
        afficherNiveau(Math.min(1, Math.max(0, (decibels + 60) / 60)));
        essai.image = requestAnimationFrame(mesurer);
      };
      mesurer();
      // data-i18n suit l'état : un changement de langue garde le bon libellé.
      el.test.dataset.i18n = 'voiceSettings.micTestStop';
      el.test.textContent = traduire(
        'voiceSettings.micTestStop',
        'Arrêter le test'
      );
      el.test.classList.add('en-cours');
    } catch (erreur) {
      // Échec après l'ouverture du micro : ne pas le laisser allumé.
      flux?.getTracks().forEach((piste) => piste.stop());
      void contexte?.close();
      if (mien !== jeton) return;
      essai = null;
      const refuse =
        erreur?.name === 'NotAllowedError' || erreur?.name === 'SecurityError';
      afficherMessage(
        refuse ? 'voiceSettings.micDenied' : 'voiceSettings.micMissing',
        refuse
          ? 'Accès au micro refusé : autorise-le dans les réglages du système.'
          : 'Aucun micro utilisable n’a été trouvé.'
      );
    } finally {
      if (mien === jeton) demarrage = false;
    }
  }

  function arreterTest() {
    jeton += 1;
    demarrage = false;
    if (!essai) return;
    cancelAnimationFrame(essai.image);
    essai.flux.getTracks().forEach((piste) => piste.stop());
    essai.lecteur.pause();
    essai.lecteur.srcObject = null;
    void essai.contexte.close();
    essai = null;
    afficherNiveau(0);
    el.test.dataset.i18n = 'voiceSettings.micTestStart';
    el.test.textContent = traduire(
      'voiceSettings.micTestStart',
      'Test du micro'
    );
    el.test.classList.remove('en-cours');
  }

  async function relancerTest() {
    if (!essai && !demarrage) return;
    arreterTest();
    await demarrerTest();
  }

  function enregistrer(changements, { relancer = false } = {}) {
    const reglages = AudioVocal.ecrire(changements);
    afficherReglages(reglages);
    if (relancer) void relancerTest();
    return reglages;
  }

  el.test.addEventListener('click', () => {
    if (essai || demarrage) arreterTest();
    else void demarrerTest();
  });
  for (const liste of [el.micro, el.sortie]) {
    liste.addEventListener('pointerdown', () => {
      void remplirPeripheriques({ debloquer: true });
    });
  }
  el.micro.addEventListener('change', () => {
    enregistrer({ micro: el.micro.value }, { relancer: true });
  });
  el.sortie.addEventListener('change', () => {
    enregistrer({ sortie: el.sortie.value }, { relancer: true });
  });
  el.volumeMicro.addEventListener('input', () => {
    const reglages = enregistrer({ volumeMicro: el.volumeMicro.value });
    if (essai) essai.gainMicro.gain.value = reglages.volumeMicro / 100;
  });
  el.volumeSortie.addEventListener('input', () => {
    const reglages = enregistrer({ volumeSortie: el.volumeSortie.value });
    if (essai) essai.gainSortie.gain.value = reglages.volumeSortie / 100;
  });
  for (const radio of el.profils) {
    radio.addEventListener('change', () => {
      if (radio.checked)
        enregistrer({ profil: radio.value }, { relancer: true });
    });
  }
  el.bruit.addEventListener('change', () => {
    enregistrer({ suppressionBruit: el.bruit.checked }, { relancer: true });
  });
  el.echo.addEventListener('change', () => {
    enregistrer({ annulationEcho: el.echo.checked }, { relancer: true });
  });
  el.gain.addEventListener('change', () => {
    enregistrer({ gainAutomatique: el.gain.checked }, { relancer: true });
  });
  navigator.mediaDevices?.addEventListener?.('devicechange', () => {
    void remplirPeripheriques();
  });
  window.addEventListener('pagehide', arreterTest);

  afficherReglages(AudioVocal.lire());
  afficherNiveau(0);
  void remplirPeripheriques();
  // Ouvert depuis « Paramètres vocaux » (menus rapides de l'accueil). Le
  // profil se remplit après coup (identité, appareils) et pousse la section
  // vers le bas : on y revient quand la page est prête, puis quelques fois,
  // tant que l'utilisateur n'a pas fait défiler lui-même.
  if (location.hash === '#section-voix') {
    let touche = false;
    for (const nom of ['wheel', 'touchmove', 'keydown', 'mousedown']) {
      window.addEventListener(nom, () => (touche = true), {
        once: true,
        passive: true,
      });
    }
    const allerALaSection = () => {
      if (touche) return;
      document
        .getElementById('section-voix')
        ?.scrollIntoView?.({ block: 'start' });
    };
    const programmer = () => {
      for (const delai of [0, 300, 800, 1500]) {
        setTimeout(allerALaSection, delai);
      }
    };
    const racine = document.documentElement;
    if (!racine.classList.contains('page-en-chargement')) programmer();
    else {
      const observateur = new MutationObserver(() => {
        if (racine.classList.contains('page-en-chargement')) return;
        observateur.disconnect();
        programmer();
      });
      observateur.observe(racine, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }
  }
})();
