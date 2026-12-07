'use strict';

(function (global) {
  const NOM_PROCESSEUR = 'chatvardage-filtres-video';
  const FILTRE_AUCUN = 'aucun';
  const ERR_FILTRE_INDISPONIBLE = 'ERR_FILTRE_INDISPONIBLE';
  const ICONE =
    'M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6Z M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8Z M6 15l.6 1.4L8 17l-1.4.6L6 19l-.6-1.4L4 17l1.4-.6Z';

  function creerProcesseurFiltres(options = {}) {
    let filtre = options.filtre ?? FILTRE_AUCUN;
    let pipeline = null;

    function demarrer(track) {
      const moteur = global.PipelineFiltres;
      if (!moteur) throw new Error(ERR_FILTRE_INDISPONIBLE);
      pipeline = moteur.creerPipelineFiltres(new global.MediaStream([track]), {
        filtre,
        imagesParSeconde: options.imagesParSeconde,
        surErreur: options.surErreur,
      });
      processeur.processedTrack = pipeline.flux.getVideoTracks()[0];
    }

    function arreter() {
      pipeline?.arreter();
      pipeline = null;
      processeur.processedTrack = undefined;
    }

    const processeur = {
      name: NOM_PROCESSEUR,
      processedTrack: undefined,
      async init({ track }) {
        arreter();
        demarrer(track);
      },
      async restart({ track }) {
        arreter();
        try {
          demarrer(track);
        } catch {
          options.surErreur?.(ERR_FILTRE_INDISPONIBLE);
        }
      },
      async destroy() {
        arreter();
      },
      changerFiltre(id) {
        filtre = id;
        pipeline?.changerFiltre(id);
      },
    };
    return processeur;
  }

  function creerIcone(document) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', 'icone-vocale icone-filtres');
    const chemin = document.createElementNS(NS, 'path');
    chemin.setAttribute('d', ICONE);
    chemin.setAttribute('fill', 'none');
    chemin.setAttribute('stroke', 'currentColor');
    chemin.setAttribute('stroke-width', '2');
    chemin.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(chemin);
    return svg;
  }

  function pisteCamera(salle) {
    const local = salle?.localParticipant;
    if (!local?.isCameraEnabled) return null;
    const source = global.LivekitClient?.Track?.Source?.Camera ?? 'camera';
    for (const publication of local.trackPublications?.values() ?? []) {
      if (publication.source === source) return publication.track ?? null;
    }
    return null;
  }

  function monter({ bouton, panneau, t, notifier, stockage }) {
    const traduire = t ?? ((cle) => global.I18n.t(cle));
    const signaler =
      notifier ?? ((message, erreur) => global.notifier?.(message, erreur));
    const document = bouton.ownerDocument;
    const Selecteur = global.SelecteurFiltres;
    let filtre = Selecteur.lireChoix(stockage);
    let piste = null;
    let processeur = null;
    let ouvert = false;
    let file = Promise.resolve();

    const selecteur = Selecteur.monter(panneau, {
      filtreCourant: filtre,
      t: traduire,
      surChoix: choisir,
    });

    function afficherBouton() {
      bouton.replaceChildren(creerIcone(document));
      const titre = traduire('video.title');
      bouton.title = titre;
      bouton.setAttribute('aria-label', titre);
      bouton.setAttribute('aria-expanded', String(ouvert));
      bouton.classList.toggle('actif', filtre !== FILTRE_AUCUN);
    }

    function ouvrir(valeur) {
      ouvert = Boolean(valeur) && !bouton.hidden && !bouton.disabled;
      panneau.hidden = !ouvert;
      bouton.setAttribute('aria-expanded', String(ouvert));
      if (ouvert) {
        panneau
          .querySelector('[aria-checked="true"]')
          ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }
    }

    function posee() {
      return Boolean(processeur) && piste?.getProcessor?.() === processeur;
    }

    async function synchroniser() {
      const cible = piste;
      if (!cible) return;
      if (filtre === FILTRE_AUCUN) {
        if (posee()) await cible.stopProcessor();
        processeur = null;
        return;
      }
      if (posee()) {
        processeur.changerFiltre(filtre);
        return;
      }
      const nouveau = creerProcesseurFiltres({
        filtre,
        surErreur: () => {
          if (processeur === nouveau) signalerErreur();
        },
      });
      processeur = nouveau;
      try {
        await cible.setProcessor(nouveau, true);
      } catch {
        if (processeur === nouveau) signalerErreur();
        return;
      }
      if (piste === cible) return;
      if (processeur === nouveau) processeur = null;
      if (cible.getProcessor() === nouveau) await cible.stopProcessor();
    }

    function planifier() {
      file = file.then(synchroniser).catch(() => {
        processeur = null;
      });
      return file;
    }

    function signalerErreur() {
      filtre = FILTRE_AUCUN;
      selecteur.choisir(FILTRE_AUCUN);
      Selecteur.ecrireChoix(FILTRE_AUCUN, stockage);
      afficherBouton();
      signaler(traduire(`errors.${ERR_FILTRE_INDISPONIBLE}`), true);
      planifier();
    }

    function choisir(id) {
      filtre = id;
      Selecteur.ecrireChoix(id, stockage);
      afficherBouton();
      planifier();
    }

    function actualiser(salle, peutParler) {
      const nouvelle = pisteCamera(salle);
      bouton.hidden = !nouvelle;
      bouton.disabled = !peutParler;
      selecteur.activer(Boolean(peutParler));
      if (!nouvelle || !peutParler) ouvrir(false);
      if (!salle) {
        piste = null;
        processeur = null;
        return file;
      }
      if (!nouvelle) return file;
      const change = nouvelle !== piste;
      piste = nouvelle;
      if (change || (filtre !== FILTRE_AUCUN) !== posee()) return planifier();
      return file;
    }

    function retraduire() {
      selecteur.retraduire();
      afficherBouton();
    }

    function demonter() {
      abandon.abort();
      Selecteur.demonter(panneau);
      bouton.hidden = true;
      ouvrir(false);
    }

    const abandon = new AbortController();
    const { signal } = abandon;
    bouton.addEventListener(
      'click',
      (evenement) => {
        evenement.stopPropagation();
        ouvrir(!ouvert);
      },
      { signal }
    );
    panneau.addEventListener(
      'click',
      (evenement) => evenement.stopPropagation(),
      { signal }
    );
    document.addEventListener('click', () => ouvrir(false), { signal });
    document.addEventListener(
      'keydown',
      (evenement) => {
        if (evenement.key !== 'Escape' || !ouvert) return;
        ouvrir(false);
        bouton.focus();
      },
      { signal }
    );
    document.defaultView.addEventListener('i18n:change', retraduire, {
      signal,
    });

    bouton.hidden = true;
    ouvrir(false);
    afficherBouton();

    return {
      actualiser,
      retraduire,
      demonter,
      filtre: () => filtre,
      ouvert: () => ouvert,
    };
  }

  let page = null;

  function pageDesSalons() {
    if (page) return page;
    const bouton = global.document.getElementById('vocal-filters');
    const panneau = global.document.getElementById('vocal-filters-panel');
    if (!bouton || !panneau || !global.SelecteurFiltres) return null;
    page = monter({ bouton, panneau });
    return page;
  }

  global.FiltresAppel = Object.freeze({
    NOM_PROCESSEUR,
    creerProcesseurFiltres,
    monter,
    actualiser: (salle, peutParler) =>
      pageDesSalons()?.actualiser(salle, peutParler),
  });
})(globalThis);
