'use strict';

(function (global) {
  const ondesEnMemoire = new Map();
  const lecteursEnLecture = new Map();
  const chargementsOndes = new Map();
  const fileOndes = [];
  const transcriptionsEnMemoire = new Map();
  let ondesActives = 0;

  function formaterDuree(secondes) {
    const valeur = Math.max(0, Math.floor(secondes));
    return `${Math.floor(valeur / 60)}:${String(valeur % 60).padStart(2, '0')}`;
  }

  function creerBarres(onde, amplitudes) {
    const barres = document.createElement('span');
    barres.className = 'onde-vocale-barres';
    amplitudes.forEach((amplitude) => {
      const barre = document.createElement('span');
      barre.style.height = `${Math.max(3, Math.round(amplitude * 32))}px`;
      barres.appendChild(barre);
    });
    const barresLues = barres.cloneNode(true);
    barresLues.classList.add('onde-vocale-barres-lues');
    onde.replaceChildren(barres, barresLues);
  }

  async function extraireOnde(blob) {
    let contexte;
    try {
      contexte = new AudioContext();
      const donnees = await contexte.decodeAudioData(await blob.arrayBuffer());
      const canaux = Array.from({ length: donnees.numberOfChannels }, (_, i) =>
        donnees.getChannelData(i)
      );
      const amplitudes = Array.from({ length: 64 }, (_, i) => {
        const debut = Math.floor((i * donnees.length) / 64);
        const fin = Math.floor(((i + 1) * donnees.length) / 64);
        let amplitude = 0;
        for (const echantillons of canaux) {
          for (let j = debut; j < fin; j++) {
            amplitude = Math.max(amplitude, Math.abs(echantillons[j]));
          }
        }
        return Math.sqrt(Math.min(1, amplitude));
      });
      return amplitudes;
    } finally {
      if (contexte) await contexte.close().catch(() => {});
    }
  }

  async function afficherOnde(blob, onde, estCourant) {
    const amplitudes = await extraireOnde(blob);
    if (estCourant()) creerBarres(onde, amplitudes);
  }

  function memoriserOnde(cle, amplitudes) {
    ondesEnMemoire.delete(cle);
    ondesEnMemoire.set(cle, amplitudes);
    if (ondesEnMemoire.size > 200) {
      ondesEnMemoire.delete(ondesEnMemoire.keys().next().value);
    }
  }

  function lancerChargementsOndes() {
    while (ondesActives < 3 && fileOndes.length) {
      const chargement = fileOndes.shift();
      if (![...chargement.lecteurs].some((lecteur) => lecteur.isConnected)) {
        chargement.resoudre(null);
        continue;
      }
      ondesActives++;
      void (async () => {
        try {
          const donnees = await global.electronAPI.lireVocal(
            chargement.message
          );
          const blob = new Blob([donnees], { type: 'audio/webm' });
          let amplitudes;
          try {
            amplitudes = await extraireOnde(blob);
            memoriserOnde(chargement.cle, amplitudes);
          } catch {
            amplitudes = null;
          }
          chargement.resoudre({ blob, amplitudes });
        } catch (erreur) {
          chargement.rejeter(erreur);
        } finally {
          ondesActives--;
          lancerChargementsOndes();
        }
      })();
    }
  }

  function preparerOnde(message, lecteur, cle) {
    let chargement = chargementsOndes.get(cle);
    if (!chargement) {
      chargement = {
        cle,
        message: { messageId: message.id, chiffre: message.vocal.chiffre },
        lecteurs: new Set(),
      };
      chargement.promesse = new Promise((resoudre, rejeter) => {
        chargement.resoudre = resoudre;
        chargement.rejeter = rejeter;
      }).finally(() => chargementsOndes.delete(cle));
      chargementsOndes.set(cle, chargement);
      fileOndes.push(chargement);
      queueMicrotask(lancerChargementsOndes);
    }
    chargement.lecteurs.add(lecteur);
    return chargement.promesse;
  }

  function brancherProgression(audio, onde, dureeInitiale, t) {
    const piste = document.createElement('span');
    piste.className = 'vocal-piste';
    onde.before(piste);
    piste.appendChild(onde);
    const curseur = document.createElement('input');
    curseur.type = 'range';
    curseur.className = 'vocal-progression';
    curseur.min = '0';
    curseur.max = '1000';
    curseur.value = '0';
    curseur.dataset.i18nAriaLabel = 'audio.seek';
    curseur.setAttribute('aria-label', t('audio.seek'));
    piste.appendChild(curseur);
    const temps = document.createElement('span');
    temps.className = 'vocal-temps';
    const actualiser = () => {
      const duree = Number.isFinite(audio.duration)
        ? audio.duration
        : dureeInitiale();
      const courant = Number.isFinite(audio.currentTime)
        ? audio.currentTime
        : 0;
      const progression = duree > 0 ? Math.min(1, courant / duree) : 0;
      curseur.value = String(Math.round(progression * 1000));
      piste.style.setProperty('--progression', `${progression * 100}%`);
      temps.textContent = `${formaterDuree(courant)} / ${formaterDuree(duree || 0)}`;
      curseur.setAttribute('aria-valuetext', temps.textContent);
    };
    curseur.addEventListener('input', () => {
      const duree = Number.isFinite(audio.duration)
        ? audio.duration
        : dureeInitiale();
      if (duree > 0) audio.currentTime = (Number(curseur.value) / 1000) * duree;
      actualiser();
    });
    [
      'timeupdate',
      'durationchange',
      'loadedmetadata',
      'ended',
      'emptied',
    ].forEach((evenement) => audio.addEventListener(evenement, actualiser));
    actualiser();
    return { curseur, temps, actualiser };
  }

  function initialiser({
    prefixe = '',
    champId = 'message-input',
    cible = () => true,
  } = {}) {
    const element = (id) => document.getElementById(`${prefixe}${id}`);
    const bouton = element('bouton-vocal');
    const apercu = element('apercu-vocal');
    const lecture = element('lecture-vocal');
    const lire = element('lire-vocal');
    const onde = element('onde-vocale');
    const champ = document.getElementById(champId);
    const retirer = element('retirer-vocal');
    const etat = element('etat-vocal');
    const enregistrement = document.createElement('div');
    enregistrement.className = 'vocal-enregistrement';
    enregistrement.hidden = true;
    const chronometre = document.createElement('span');
    chronometre.className = 'vocal-chronometre';
    chronometre.setAttribute('aria-hidden', 'true');
    const annuler = document.createElement('button');
    annuler.type = 'button';
    annuler.className = 'vocal-annuler';
    annuler.dataset.i18n = 'audio.cancel';
    annuler.textContent = global.I18n.t('audio.cancel');
    enregistrement.append(chronometre, annuler);
    etat.after(enregistrement);
    let enregistreur;
    let flux;
    let url;
    let vocal;
    let minuteur;
    let minuteurAffichage;
    let arreter;
    let abandonne = false;
    let annule = false;
    let verrouille = false;
    const progression = brancherProgression(
      lecture,
      onde,
      () => (vocal?.duree ?? 0) / 1000,
      global.I18n.t
    );
    onde.parentElement.after(progression.temps);

    function actualiserDisponibilite() {
      const autorise = Boolean(cible());
      if (!autorise && enregistreur?.state === 'recording') arreter();
      bouton.disabled = verrouille || !autorise;
      retirer.disabled = verrouille;
    }

    function libererFlux() {
      flux?.getTracks().forEach((piste) => piste.stop());
      flux = null;
    }

    function effacerApercu() {
      if (lecture.hasAttribute('src')) lecture.pause();
      lecture.removeAttribute('src');
      if (url) URL.revokeObjectURL(url);
      url = null;
      vocal = null;
      onde.replaceChildren();
      apercu.hidden = true;
      champ.hidden = false;
      bouton.hidden = false;
      progression.actualiser();
      if (['audio.waveError', 'audio.playError'].includes(etat.dataset.i18n)) {
        etat.hidden = true;
      }
    }

    function focusPerdu() {
      const actif = document.activeElement;
      return (
        !actif ||
        actif === document.body ||
        actif === bouton ||
        enregistrement.contains(actif) ||
        (actif === champ && champ.hidden)
      );
    }

    function afficherEtat(cle) {
      etat.dataset.i18n = cle;
      etat.textContent = global.I18n.t(cle);
      etat.hidden = false;
    }

    function actualiserBouton(enCours) {
      const cle = enCours ? 'audio.stop' : 'audio.start';
      bouton.setAttribute('aria-pressed', String(enCours));
      bouton.dataset.i18nAriaLabel = cle;
      bouton.dataset.i18nTitle = cle;
      bouton.setAttribute('aria-label', global.I18n.t(cle));
      bouton.title = global.I18n.t(cle);
    }

    function actualiserLecture() {
      const enCours = !lecture.paused;
      const cle = enCours ? 'audio.pause' : 'audio.play';
      lire.dataset.lecture = String(enCours);
      lire.dataset.i18nAriaLabel = cle;
      lire.dataset.i18nTitle = cle;
      lire.setAttribute('aria-label', global.I18n.t(cle));
      lire.title = global.I18n.t(cle);
    }

    bouton.addEventListener('click', async () => {
      if (enregistreur?.state === 'recording') {
        arreter();
        return;
      }
      const focusDepart = document.activeElement === bouton;
      bouton.disabled = true;
      etat.hidden = true;
      try {
        const destination = cible();
        if (!destination) {
          afficherEtat('audio.noConversation');
          return;
        }
        if (!lecture.paused) lecture.pause();
        flux = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (abandonne || cible() !== destination) {
          libererFlux();
          return;
        }
        const mimeType = 'audio/webm;codecs=opus';
        if (!MediaRecorder.isTypeSupported(mimeType)) throw new Error();
        enregistreur = new MediaRecorder(flux, { mimeType });
        annule = false;
        const morceaux = [];
        let erreurEnregistrement = false;
        let arreteA;
        let focusArret = null;
        const debut = performance.now();
        arreter = () => {
          if (enregistreur.state !== 'recording') return;
          const actif = document.activeElement;
          focusArret =
            actif === bouton || enregistrement.contains(actif)
              ? 'commande'
              : actif === champ
                ? 'champ'
                : null;
          arreteA = performance.now();
          clearTimeout(minuteur);
          clearInterval(minuteurAffichage);
          bouton.disabled = true;
          enregistreur.stop();
        };
        enregistreur.addEventListener('dataavailable', (evenement) => {
          if (evenement.data.size) morceaux.push(evenement.data);
        });
        enregistreur.addEventListener('stop', () => {
          clearTimeout(minuteur);
          clearInterval(minuteurAffichage);
          enregistrement.hidden = true;
          libererFlux();
          actualiserDisponibilite();
          actualiserBouton(false);
          if (focusArret === 'commande' && focusPerdu()) bouton.focus();
          if (erreurEnregistrement) return;
          etat.hidden = true;
          if (abandonne || annule || !morceaux.length) return;
          const blob = new Blob(morceaux, { type: enregistreur.mimeType });
          const duree = Math.round((arreteA ?? performance.now()) - debut);
          if (duree < 1000) {
            afficherEtat('audio.tooShort');
            return;
          }
          if (duree > 30_000) {
            afficherEtat('audio.tooLong');
            return;
          }
          if (blob.size > 10_000_000) {
            afficherEtat('audio.tooLarge');
            return;
          }
          effacerApercu();
          vocal = { blob, duree, destination };
          url = URL.createObjectURL(blob);
          lecture.src = url;
          champ.hidden = true;
          bouton.hidden = true;
          apercu.hidden = false;
          if (focusArret && focusPerdu()) lire.focus();
          progression.actualiser();
          const urlApercu = url;
          void afficherOnde(blob, onde, () => url === urlApercu).catch(() => {
            if (url === urlApercu) afficherEtat('audio.waveError');
          });
        });
        enregistreur.addEventListener('error', () => {
          erreurEnregistrement = true;
          clearTimeout(minuteur);
          clearInterval(minuteurAffichage);
          enregistrement.hidden = true;
          libererFlux();
          actualiserDisponibilite();
          actualiserBouton(false);
          afficherEtat('audio.error');
        });
        enregistreur.start();
        minuteur = setTimeout(arreter, 29_500);
        actualiserBouton(true);
        afficherEtat('audio.recording');
        enregistrement.hidden = false;
        const actualiserChronometre = () => {
          chronometre.textContent = `${formaterDuree((performance.now() - debut) / 1000)} / 0:30`;
        };
        actualiserChronometre();
        minuteurAffichage = setInterval(actualiserChronometre, 250);
      } catch {
        libererFlux();
        actualiserBouton(false);
        afficherEtat('audio.error');
      } finally {
        actualiserDisponibilite();
        if (focusDepart && !bouton.disabled && focusPerdu()) bouton.focus();
      }
    });

    lire.addEventListener('click', async () => {
      if (!lecture.paused) {
        lecture.pause();
        return;
      }
      try {
        await lecture.play();
      } catch {
        afficherEtat('audio.playError');
      }
    });
    lecture.addEventListener('play', actualiserLecture);
    lecture.addEventListener('pause', actualiserLecture);
    lecture.addEventListener('ended', actualiserLecture);
    retirer.addEventListener('click', () => {
      effacerApercu();
      bouton.focus();
    });
    annuler.addEventListener('click', () => {
      annule = true;
      arreter();
    });
    global.addEventListener('pagehide', () => {
      abandonne = true;
      clearTimeout(minuteur);
      clearInterval(minuteurAffichage);
      if (enregistreur?.state === 'recording') arreter();
      libererFlux();
      effacerApercu();
    });

    return {
      obtenir: () => vocal,
      effacer: effacerApercu,
      verrouiller: (valeur) => {
        verrouille = valeur;
        actualiserDisponibilite();
      },
      actualiserDisponibilite,
    };
  }

  function memoriserTranscription(id, texte) {
    transcriptionsEnMemoire.delete(id);
    transcriptionsEnMemoire.set(id, texte);
    if (transcriptionsEnMemoire.size > 100) {
      transcriptionsEnMemoire.delete(
        transcriptionsEnMemoire.keys().next().value
      );
    }
  }

  function confirmerTranscription(t) {
    return new Promise((resoudre) => {
      const dialogue = document.createElement('dialog');
      dialogue.setAttribute('aria-labelledby', 'transcription-titre');
      dialogue.setAttribute('aria-describedby', 'transcription-question');
      const formulaire = document.createElement('form');
      formulaire.method = 'dialog';
      formulaire.className = 'report-dialog-form';
      const entete = document.createElement('div');
      entete.className = 'dialog-header';
      const titre = document.createElement('h2');
      titre.id = 'transcription-titre';
      titre.textContent = t('audio.transcribeTitle');
      entete.appendChild(titre);
      const question = document.createElement('div');
      question.id = 'transcription-question';
      const paragraphe = document.createElement('p');
      paragraphe.textContent = t('audio.transcribeConfirmEncrypted');
      question.appendChild(paragraphe);
      const actions = document.createElement('div');
      actions.className = 'report-dialog-actions';
      const annuler = document.createElement('button');
      annuler.type = 'submit';
      annuler.value = 'cancel';
      annuler.className = 'secondary-button';
      annuler.textContent = t('audio.cancel');
      annuler.autofocus = true;
      const confirmer = document.createElement('button');
      confirmer.type = 'submit';
      confirmer.value = 'confirm';
      confirmer.className = 'primary-button';
      confirmer.textContent = t('audio.transcribeConfirmAction');
      actions.append(annuler, confirmer);
      formulaire.append(entete, question, actions);
      dialogue.appendChild(formulaire);
      dialogue.addEventListener('close', () => {
        const confirme = dialogue.returnValue === 'confirm';
        dialogue.remove();
        resoudre(confirme);
      });
      document.body.appendChild(dialogue);
      dialogue.showModal();
    });
  }

  function creerTranscription(message, t, messageErreur) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'vocal-transcrire';
    bouton.textContent = t('audio.transcribe');
    bouton.dataset.i18n = 'audio.transcribe';
    const zone = document.createElement('div');
    zone.className = 'vocal-transcription';
    zone.hidden = true;
    zone.setAttribute('role', 'status');
    zone.setAttribute('aria-live', 'polite');
    const dureeMs = message.vocal.dureeMs;
    let invalide = !(
      Number.isFinite(dureeMs) &&
      dureeMs > 0 &&
      dureeMs <= 30_000
    );
    let enCours = false;
    let echec = false;

    const actualiserBouton = () => {
      bouton.disabled = invalide;
      if (enCours) bouton.setAttribute('aria-disabled', 'true');
      else bouton.removeAttribute('aria-disabled');
      zone.setAttribute('aria-busy', String(enCours));
    };
    const nommerBouton = (cle) => {
      bouton.textContent = t(cle);
      bouton.dataset.i18n = cle;
    };
    const afficherTexte = (texte) => {
      const paragraphe = document.createElement('p');
      paragraphe.className = 'vocal-transcription-texte';
      paragraphe.tabIndex = -1;
      paragraphe.textContent = texte || t('audio.transcriptionEmpty');
      paragraphe.setAttribute('aria-label', t('audio.transcription'));
      zone.replaceChildren(paragraphe);
      zone.hidden = false;
      const avaitFocus = document.activeElement === bouton;
      bouton.hidden = true;
      if (avaitFocus) paragraphe.focus();
    };
    const afficherChargement = () => {
      const statut = document.createElement('p');
      statut.className = 'vocal-transcription-statut';
      statut.textContent = t('audio.transcribing');
      zone.replaceChildren(statut);
      zone.hidden = false;
    };
    const afficherErreur = (erreur) => {
      const texte = document.createElement('p');
      texte.className = 'vocal-transcription-erreur';
      texte.textContent = messageErreur(erreur);
      zone.replaceChildren(texte);
      zone.hidden = false;
      nommerBouton('audio.retry');
    };
    const transcrire = async () => {
      enCours = true;
      actualiserBouton();
      afficherChargement();
      try {
        const { text } = await global.electronAPI.transcrireVocal({
          messageId: message.id,
          chiffre: message.vocal.chiffre,
        });
        memoriserTranscription(message.id, text);
        afficherTexte(text);
      } catch (erreur) {
        echec = true;
        afficherErreur(erreur);
      } finally {
        enCours = false;
        actualiserBouton();
      }
    };
    bouton.addEventListener('click', async () => {
      if (
        enCours ||
        (message.vocal.chiffre && !echec && !(await confirmerTranscription(t)))
      ) {
        return;
      }
      await transcrire();
    });
    const existante = transcriptionsEnMemoire.get(message.id);
    if (existante !== undefined) afficherTexte(existante);
    actualiserBouton();
    return {
      bouton,
      zone,
      marquerCorrompu: () => {
        invalide = true;
        actualiserBouton();
      },
    };
  }

  function creerLecteur(message, t, notifier, messageErreur) {
    const enLecture = lecteursEnLecture.get(message.id);
    if (enLecture) return enLecture;
    const lecteur = document.createElement('span');
    lecteur.className = 'lecteur-vocal';
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'vocal-lecture';
    const audio = document.createElement('audio');
    audio.hidden = true;
    const contenu = document.createElement('span');
    contenu.className = 'vocal-contenu';
    const onde = document.createElement('span');
    onde.className = 'onde-vocale';
    onde.setAttribute('aria-hidden', 'true');
    contenu.appendChild(onde);
    const transcription = creerTranscription(message, t, messageErreur);
    const signalerSiIllisible = (erreur) => {
      if (String(erreur?.message).includes('ERR_VOCAL_ILLISIBLE')) {
        transcription.marquerCorrompu();
      }
    };
    const cleOnde = `${message.id}:${message.vocal.chiffre}`;
    const afficherStatutOnde = (cle) => {
      const statut = document.createElement('span');
      statut.className = 'onde-vocale-statut';
      statut.dataset.i18n = cle;
      statut.textContent = t(cle);
      onde.replaceChildren(statut);
    };
    const amplitudes = ondesEnMemoire.get(cleOnde);
    if (amplitudes) {
      creerBarres(onde, amplitudes);
    } else {
      afficherStatutOnde('audio.waveLoading');
      void preparerOnde(message, lecteur, cleOnde)
        .then((resultat) => {
          if (!lecteur.isConnected) return;
          if (resultat?.amplitudes) creerBarres(onde, resultat.amplitudes);
          else afficherStatutOnde('audio.waveError');
        })
        .catch((erreur) => {
          signalerSiIllisible(erreur);
          if (lecteur.isConnected) afficherStatutOnde('audio.waveError');
        });
    }
    const progression = brancherProgression(
      audio,
      onde,
      () => message.vocal.dureeMs / 1000,
      t
    );
    progression.curseur.disabled = true;
    contenu.appendChild(progression.temps);
    let url;
    let chargement = false;
    const actualiser = () => {
      const cle = audio.paused ? 'audio.play' : 'audio.pause';
      bouton.dataset.lecture = String(!audio.paused);
      bouton.dataset.i18nAriaLabel = cle;
      bouton.dataset.i18nTitle = cle;
      bouton.setAttribute('aria-label', t(cle));
      bouton.title = t(cle);
    };
    const oublierLecture = () => {
      if (lecteursEnLecture.get(message.id) === lecteur) {
        lecteursEnLecture.delete(message.id);
      }
    };
    actualiser();
    audio.addEventListener('play', () => {
      lecteursEnLecture.set(message.id, lecteur);
      actualiser();
    });
    for (const evenement of ['pause', 'ended']) {
      audio.addEventListener(evenement, () => {
        oublierLecture();
        actualiser();
      });
    }
    bouton.addEventListener('click', async () => {
      if (chargement) return;
      if (!audio.paused) {
        audio.pause();
        return;
      }
      chargement = true;
      const avaitFocus = document.activeElement === bouton;
      bouton.disabled = true;
      try {
        if (!url) {
          const chargementOnde = chargementsOndes.get(cleOnde);
          let blob;
          if (chargementOnde) {
            const index = fileOndes.indexOf(chargementOnde);
            if (index !== -1) {
              fileOndes.splice(index, 1);
              fileOndes.unshift(chargementOnde);
              lancerChargementsOndes();
            }
            blob = (await chargementOnde.promesse)?.blob;
          }
          if (!blob) {
            const donnees = await global.electronAPI.lireVocal({
              messageId: message.id,
              chiffre: message.vocal.chiffre,
            });
            blob = new Blob([donnees], { type: 'audio/webm' });
          }
          if (!lecteur.isConnected) return;
          url = URL.createObjectURL(blob);
          audio.src = url;
          progression.curseur.disabled = false;
          const urlLecture = url;
          if (!ondesEnMemoire.has(cleOnde)) {
            void extraireOnde(blob)
              .then((nouvellesAmplitudes) => {
                if (url !== urlLecture) return;
                memoriserOnde(cleOnde, nouvellesAmplitudes);
                creerBarres(onde, nouvellesAmplitudes);
              })
              .catch(() => {});
          }
        }
        await audio.play();
      } catch (erreur) {
        signalerSiIllisible(erreur);
        notifier(messageErreur(erreur), true);
      } finally {
        chargement = false;
        bouton.disabled = false;
        if (
          avaitFocus &&
          lecteur.isConnected &&
          document.activeElement === document.body
        ) {
          bouton.focus();
        }
      }
    });
    const observateur = new MutationObserver(() => {
      if (lecteur.isConnected) return;
      observateur.disconnect();
      oublierLecture();
      if (url) {
        audio.pause();
        URL.revokeObjectURL(url);
        url = null;
      }
    });
    observateur.observe(document.body, { childList: true, subtree: true });
    lecteur.append(
      bouton,
      contenu,
      transcription.bouton,
      audio,
      transcription.zone
    );
    return lecteur;
  }

  global.AudioMessages = { initialiser, creerLecteur };
})(window);
