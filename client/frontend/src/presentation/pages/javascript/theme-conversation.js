'use strict';

(function (global) {
  const PERSONNALISE = 'personnalise';
  const MODES = ['sombre', 'clair'];
  const variablesPosees = new WeakMap();
  const CADRAGE_CENTRE = Object.freeze({ x: 50, y: 50, zoom: 1 });

  const SelecteurThemes = () => global.SelecteurThemes;
  const Editeur = () => global.EditeurCouleurs;

  function themeDansMode(theme, mode) {
    if (theme === 'sombre' || theme === 'clair') return mode;
    return theme.replace(/-(sombre|clair)$/, `-${mode}`);
  }

  function etatDepuis(serveur) {
    const theme = typeof serveur?.theme === 'string' ? serveur.theme : null;
    const couleurs = serveur?.couleursPerso
      ? Editeur().etatDepart(serveur.couleursPerso)
      : null;
    return {
      theme,
      couleurs,
      fond: typeof serveur?.fond === 'string' ? serveur.fond : null,
      cadrage: cadrageValide(serveur?.fondCadrage),
      transparent: serveur?.fondTransparent === true,
      mode: SelecteurThemes().modeDuTheme(theme ?? 'sombre', couleurs),
    };
  }

  function cadrageValide(valeur) {
    if (
      !valeur ||
      typeof valeur.x !== 'number' ||
      typeof valeur.y !== 'number' ||
      typeof valeur.zoom !== 'number'
    ) {
      return null;
    }
    return normaliserCadrage(valeur);
  }

  function normaliserCadrage({ x, y, zoom }) {
    const borne = (valeur, min, max) =>
      Math.min(max, Math.max(min, Number.isFinite(valeur) ? valeur : min));
    const normalise = {
      x: Math.round(borne(x, 0, 100)),
      y: Math.round(borne(y, 0, 100)),
      zoom: Math.round(borne(zoom, 1, 3) * 10) / 10,
    };
    return sontCadragesEgaux(normalise, CADRAGE_CENTRE) ? null : normalise;
  }

  function sontCadragesEgaux(a, b) {
    const gauche = a ?? CADRAGE_CENTRE;
    const droite = b ?? CADRAGE_CENTRE;
    return (
      gauche.x === droite.x &&
      gauche.y === droite.y &&
      gauche.zoom === droite.zoom
    );
  }

  function choisirFond(etat, fond) {
    return {
      ...etat,
      fond,
      cadrage: null,
      transparent: Boolean(fond) && Boolean(etat.transparent),
    };
  }

  function parDefaut(etat) {
    return {
      ...etat,
      theme: null,
      couleurs: null,
      fond: null,
      cadrage: null,
      transparent: false,
    };
  }

  function choisirCadrage(etat, changement) {
    return {
      ...etat,
      cadrage: normaliserCadrage({
        ...(etat.cadrage ?? CADRAGE_CENTRE),
        ...changement,
      }),
    };
  }

  function urlFond(fond) {
    return global.FondImage?.urlFondSure(fond) ?? null;
  }

  function choisirTheme(etat, theme) {
    return {
      ...etat,
      theme,
      mode: SelecteurThemes().modeDuTheme(
        theme ?? etat.mode,
        theme === PERSONNALISE ? (etat.couleurs ?? { base: etat.mode }) : null
      ),
    };
  }

  function choisirMode(etat, mode) {
    if (!MODES.includes(mode)) return etat;
    if (etat.theme === PERSONNALISE && etat.couleurs) {
      return { ...etat, mode, couleurs: { ...etat.couleurs, base: mode } };
    }
    if (etat.theme && etat.theme !== PERSONNALISE) {
      return { ...etat, mode, theme: themeDansMode(etat.theme, mode) };
    }
    return { ...etat, mode };
  }

  function modifierCouleur(etat, id, couleur) {
    if (!etat.couleurs) return etat;
    return {
      ...etat,
      couleurs: Editeur().modifierJeton(etat.couleurs, id, couleur),
    };
  }

  function corps(etat, depart) {
    const envoi = {};
    if (etat.theme !== depart.theme) envoi.theme = etat.theme;
    if (
      etat.theme === PERSONNALISE &&
      etat.couleurs &&
      (depart.theme !== PERSONNALISE ||
        !depart.couleurs ||
        !Editeur().sontEgaux(etat.couleurs, depart.couleurs))
    ) {
      envoi.couleursPerso = Editeur().couleursPerso(etat.couleurs);
    }
    if (!etat.couleurs && depart.couleurs) envoi.couleursPerso = null;
    if (etat.fond !== depart.fond) envoi.fond = etat.fond;
    if (Boolean(etat.transparent) !== Boolean(depart.transparent)) {
      envoi.fondTransparent = Boolean(etat.transparent);
    }
    if (!sontCadragesEgaux(etat.cadrage, depart.cadrage)) {
      envoi.fondCadrage = etat.cadrage;
    }
    return envoi;
  }

  function deplacerCadrage(depart, dx, dy, cadre, image) {
    const courant = depart ?? CADRAGE_CENTRE;
    if (!image?.largeur || !image?.hauteur) return courant;
    const echelle = Math.max(
      cadre.largeur / image.largeur,
      cadre.hauteur / image.hauteur
    );
    const resteX = courant.zoom * image.largeur * echelle - cadre.largeur;
    const resteY = courant.zoom * image.hauteur * echelle - cadre.hauteur;
    const borne = (valeur) => Math.min(100, Math.max(0, valeur));
    return {
      x: resteX > 0.5 ? borne(courant.x - (dx / resteX) * 100) : courant.x,
      y: resteY > 0.5 ? borne(courant.y - (dy / resteY) * 100) : courant.y,
      zoom: courant.zoom,
    };
  }

  function mesurerImage(document, url) {
    return new Promise((resolu) => {
      const image = new document.defaultView.Image();
      image.onload = () =>
        resolu({
          largeur: image.naturalWidth,
          hauteur: image.naturalHeight,
        });
      image.onerror = () => resolu(null);
      image.src = url;
    });
  }

  function appliquer(element, complet) {
    retirer(element);
    element.dataset.themeBase = complet.base;
    element.style.colorScheme = complet.base === 'clair' ? 'light' : 'dark';
    const posees = [];
    for (const [variable, valeur] of Object.entries(complet.variables ?? {})) {
      if (!variable.startsWith('--') || typeof valeur !== 'string') continue;
      element.style.setProperty(variable, valeur);
      posees.push(variable);
    }
    variablesPosees.set(element, posees);
  }

  function appliquerFond(element, fond, cadrage = null, transparent = false) {
    const sure = urlFond(fond);
    if (!sure) {
      retirerFond(element);
      return false;
    }
    const { x, y, zoom } = cadrageValide(cadrage) ?? CADRAGE_CENTRE;
    element.style.setProperty('--fond-conversation', `url("${sure}")`);
    element.style.setProperty('--fond-x', `${x}%`);
    element.style.setProperty('--fond-y', `${y}%`);
    element.style.setProperty('--fond-zoom', String(zoom));
    element.dataset.fond = 'oui';
    if (transparent === true) element.dataset.fondTransparent = 'oui';
    else delete element.dataset.fondTransparent;
    return true;
  }

  function retirerFond(element) {
    for (const variable of [
      '--fond-conversation',
      '--fond-x',
      '--fond-y',
      '--fond-zoom',
    ]) {
      element.style.removeProperty(variable);
    }
    delete element.dataset.fond;
    delete element.dataset.fondTransparent;
  }

  function retirer(element) {
    retirerFond(element);
    for (const variable of variablesPosees.get(element) ?? []) {
      element.style.removeProperty(variable);
    }
    variablesPosees.delete(element);
    delete element.dataset.themeBase;
    element.style.removeProperty('color-scheme');
  }

  function creer(document, balise, classe, texte) {
    const element = document.createElement(balise);
    if (classe) element.className = classe;
    if (texte !== undefined) element.textContent = texte;
    return element;
  }

  function monter(conteneur, options) {
    const {
      api,
      cible,
      t,
      preparerFond,
      messageErreur,
      surEnregistre,
      surFermer,
      formeZone,
    } = options;
    const document = conteneur.ownerDocument;
    let catalogue = [];
    let depart = etatDepuis(null);
    let etat = depart;
    let numero = 0;
    let demonte = false;
    let occupe = false;
    let photoEnCours = false;
    let mesure = { url: null, taille: null };
    let glisse = null;
    let pret = false;

    const racine = creer(document, 'div', 'theme-conv');
    const intro = creer(document, 'p', 'theme-conv-intro');
    const perso = creer(document, 'label', 'choice-card theme-conv-personal');
    const choixPerso = creer(document, 'input');
    choixPerso.type = 'radio';
    choixPerso.name = 'theme-conv-perso';
    const titrePerso = creer(document, 'span', 'choice-title');
    perso.append(choixPerso, titrePerso);
    const groupeMode = creer(document, 'fieldset', 'theme-conv-mode');
    groupeMode.setAttribute('role', 'radiogroup');
    const legendeMode = creer(document, 'legend');
    const choixMode = MODES.map((mode) => {
      const etiquette = creer(document, 'label', 'theme-conv-mode-choix');
      const entree = creer(document, 'input');
      entree.type = 'radio';
      entree.name = 'theme-conv-mode';
      entree.value = mode;
      const texte = creer(document, 'span');
      etiquette.append(entree, texte);
      groupeMode.append(etiquette);
      return { entree, texte, mode };
    });
    groupeMode.prepend(legendeMode);
    const grille = creer(document, 'div', 'theme-grid theme-conv-grille');
    grille.setAttribute('role', 'group');
    const carteTransparent = creer(
      document,
      'label',
      'choice-card theme-card theme-conv-transparent'
    );
    const choixTransparent = creer(document, 'input');
    choixTransparent.type = 'checkbox';
    choixTransparent.name = 'theme-conv-transparent';
    const apercuTransparent = creer(
      document,
      'span',
      'theme-preview theme-preview--transparent'
    );
    apercuTransparent.setAttribute('aria-hidden', 'true');
    const titreTransparent = creer(document, 'span', 'choice-title');
    carteTransparent.append(
      choixTransparent,
      apercuTransparent,
      titreTransparent
    );
    const zoneCouleurs = creer(document, 'div', 'theme-conv-couleurs');
    const titreCouleurs = creer(document, 'h3');
    const champsCouleurs = Editeur().JETONS_SIMPLES.map((id) => {
      const etiquette = creer(document, 'label', 'theme-conv-couleur');
      const texte = creer(document, 'span');
      const entree = creer(document, 'input');
      entree.type = 'color';
      entree.dataset.jeton = id;
      etiquette.append(texte, entree);
      zoneCouleurs.append(etiquette);
      return { id, entree, texte };
    });
    zoneCouleurs.prepend(titreCouleurs);
    const zonePhoto = creer(document, 'div', 'theme-conv-photo');
    const titrePhoto = creer(document, 'h3');
    const cadre = creer(document, 'div', 'theme-conv-cadre');
    cadre.tabIndex = 0;
    cadre.setAttribute('role', 'group');
    const aide = creer(document, 'p', 'theme-conv-aide');
    aide.id = 'theme-conv-aide';
    cadre.setAttribute('aria-describedby', aide.id);
    const choisirPhoto = creer(document, 'button', 'secondary-button');
    choisirPhoto.type = 'button';
    const retirerPhoto = creer(document, 'button', 'secondary-button');
    retirerPhoto.type = 'button';
    const fichier = creer(document, 'input');
    fichier.type = 'file';
    fichier.accept = 'image/png,image/jpeg,image/webp';
    fichier.hidden = true;
    const zoneCadrage = creer(document, 'div', 'theme-conv-cadrage');
    const titreCadrage = creer(document, 'h3');
    const reglages = [
      { cle: 'x', min: 0, max: 100, pas: 1, cleTexte: 'framingX' },
      { cle: 'y', min: 0, max: 100, pas: 1, cleTexte: 'framingY' },
      { cle: 'zoom', min: 1, max: 3, pas: 0.1, cleTexte: 'framingZoom' },
    ].map((reglage) => {
      const etiquette = creer(document, 'label', 'theme-conv-reglage');
      const texte = creer(document, 'span');
      const entree = creer(document, 'input');
      entree.type = 'range';
      entree.min = String(reglage.min);
      entree.max = String(reglage.max);
      entree.step = String(reglage.pas);
      entree.dataset.reglage = reglage.cle;
      etiquette.append(texte, entree);
      zoneCadrage.append(etiquette);
      return { ...reglage, entree, texte };
    });
    const recentrer = creer(document, 'button', 'secondary-button');
    recentrer.type = 'button';
    zoneCadrage.prepend(titreCadrage, cadre, aide);
    zoneCadrage.append(recentrer);
    zonePhoto.append(
      titrePhoto,
      choisirPhoto,
      retirerPhoto,
      fichier,
      zoneCadrage
    );
    const apercu = creer(document, 'div', 'theme-conv-apercu');
    const bulleAutre = creer(document, 'p', 'theme-conv-bulle autre');
    const bulleMoi = creer(document, 'p', 'theme-conv-bulle moi');
    apercu.append(bulleAutre, bulleMoi);
    const avertissements = creer(document, 'ul', 'theme-conv-avertissements');
    const statut = creer(document, 'p', 'theme-conv-statut');
    statut.setAttribute('role', 'status');
    const actions = creer(document, 'div', 'theme-conv-actions');
    const fermer = creer(document, 'button', 'secondary-button');
    fermer.type = 'button';
    const enregistrer = creer(document, 'button', 'primary-button');
    enregistrer.type = 'button';
    actions.append(fermer, enregistrer);
    racine.append(
      intro,
      perso,
      groupeMode,
      grille,
      zoneCouleurs,
      zonePhoto,
      apercu,
      avertissements,
      statut,
      actions
    );
    conteneur.replaceChildren(racine);

    function textes() {
      intro.textContent = t('conversationTheme.intro');
      titrePerso.textContent = t('conversationTheme.personal');
      legendeMode.textContent = t('theme.modeLabel');
      grille.setAttribute('aria-label', t('profile.themeLabel'));
      for (const { texte, mode } of choixMode) {
        texte.textContent = t(mode === 'clair' ? 'theme.light' : 'theme.dark');
      }
      titreCouleurs.textContent = t('theme.editor.title');
      for (const { id, texte } of champsCouleurs) {
        texte.textContent = t(`theme.editor.tokens.${id}`);
      }
      titrePhoto.textContent = t('conversationTheme.photo');
      choisirPhoto.textContent = t('privateGroups.choosePhoto');
      retirerPhoto.textContent = t('privateGroups.removePhoto');
      titreCadrage.textContent = t('conversationTheme.framing');
      cadre.setAttribute('aria-label', t('conversationTheme.framing'));
      aide.textContent = t('conversationTheme.framingHint');
      recentrer.textContent = t('conversationTheme.framingReset');
      for (const { texte, cleTexte } of reglages) {
        texte.textContent = t(`conversationTheme.${cleTexte}`);
      }
      bulleAutre.textContent = t('conversationTheme.sampleOther');
      bulleMoi.textContent = t('conversationTheme.sampleSelf');
      fermer.textContent = t('theme.editor.cancel');
      enregistrer.textContent = occupe
        ? t('theme.editor.saving')
        : t('theme.editor.save');
    }

    function rendre() {
      textes();
      choixPerso.checked = etat.theme === null && !etat.fond;
      for (const { entree, mode } of choixMode) {
        entree.checked = etat.mode === mode;
        entree.disabled = !pret || occupe;
      }
      choixPerso.disabled = !pret || occupe;
      SelecteurThemes().afficherGrille(grille, {
        catalogue,
        mode: etat.mode,
        themeActuel: etat.theme ?? '',
        t,
      });
      if (grille.lastElementChild !== carteTransparent) {
        grille.append(carteTransparent);
      }
      titreTransparent.textContent = t('conversationTheme.transparent');
      carteTransparent.hidden = !urlFond(etat.fond);
      choixTransparent.checked = Boolean(etat.transparent);
      apercuTransparent.style.backgroundImage = urlFond(etat.fond)
        ? `url("${urlFond(etat.fond)}")`
        : '';
      for (const entree of grille.querySelectorAll('input')) {
        entree.disabled = !pret || occupe;
      }
      afficherPhoto();
      zoneCouleurs.hidden = etat.theme !== PERSONNALISE || !etat.couleurs;
      for (const { id, entree } of champsCouleurs) {
        entree.value = etat.couleurs?.jetons[id] ?? '#000000';
        entree.disabled = occupe;
      }
      enregistrer.disabled =
        !pret ||
        occupe ||
        photoEnCours ||
        Object.keys(corps(etat, depart)).length === 0 ||
        avertissements.dataset.erreur === 'oui';
    }

    const reglable = () => pret && !occupe && !photoEnCours;

    function mesurer(url) {
      const courante = { url, taille: null };
      mesure = courante;
      if (!url) return;
      const lecture = options.mesurerImage ?? mesurerImage.bind(null, document);
      void lecture(url).then((taille) => {
        courante.taille = taille;
      });
    }

    function cadrer(cadrage) {
      statut.textContent = '';
      etat = choisirCadrage(etat, cadrage);
      rendre();
    }

    function zoomer(sens) {
      cadrer({ zoom: (etat.cadrage ?? CADRAGE_CENTRE).zoom + sens * 0.1 });
    }

    function afficherPhoto() {
      const sure = urlFond(etat.fond);
      if (sure) appliquerFond(cadre, sure, etat.cadrage);
      else retirerFond(cadre);
      cadre.setAttribute('aria-disabled', String(!reglable()));
      if (sure !== mesure.url) mesurer(sure);
      if (sure) appliquerFond(apercu, sure, etat.cadrage, etat.transparent);
      else retirerFond(apercu);
      apercu.classList.toggle('avec-photo', Boolean(sure));
      zoneCadrage.hidden = !sure;
      const courant = etat.cadrage ?? CADRAGE_CENTRE;
      for (const { cle, entree } of reglages) {
        entree.value = String(courant[cle]);
        entree.disabled = !pret || occupe || photoEnCours;
      }
      recentrer.disabled =
        !pret ||
        occupe ||
        photoEnCours ||
        sontCadragesEgaux(etat.cadrage, null);
      choisirPhoto.disabled = !pret || occupe || photoEnCours;
      retirerPhoto.disabled = !pret || occupe || photoEnCours || !sure;
    }

    function afficherAvertissements(liste, erreur) {
      avertissements.replaceChildren(
        ...liste.map((message) => creer(document, 'li', '', message))
      );
      avertissements.dataset.erreur = erreur ? 'oui' : 'non';
    }

    async function actualiserApercu() {
      const courant = ++numero;
      if (!etat.theme) {
        retirer(apercu);
        afficherAvertissements([], false);
        rendre();
        return;
      }
      const personnalise = etat.theme === PERSONNALISE;
      let resultat = null;
      try {
        resultat = personnalise
          ? await api.apercuTheme(Editeur().couleursPerso(etat.couleurs))
          : await api.resoudreTheme(etat.theme, null);
      } catch {
        resultat = null;
      }
      if (courant !== numero) return;
      const cle = Editeur().cleErreurValidation(resultat?.erreurs);
      if (resultat && !cle) appliquer(apercu, resultat);
      else retirer(apercu);
      afficherAvertissements(
        cle
          ? [t(cle)]
          : Editeur().messagesAvertissement(
              resultat?.avertissements,
              t,
              options.langue?.() ?? 'fr'
            ),
        Boolean(cle)
      );
      rendre();
    }

    async function departPersonnalise(source) {
      const complet = await api.resoudreTheme(source, null).catch(() => null);
      return Editeur().etatDepart({ ...(complet ?? {}), base: etat.mode });
    }

    async function choisir(theme) {
      statut.textContent = '';
      const source =
        etat.theme && etat.theme !== PERSONNALISE
          ? etat.theme
          : etat.mode === 'clair'
            ? 'clair'
            : 'sombre';
      etat = choisirTheme(etat, theme);
      if (theme === PERSONNALISE && !etat.couleurs) {
        const couleurs = await departPersonnalise(source);
        if (etat.theme === PERSONNALISE && !etat.couleurs) {
          etat = { ...etat, couleurs };
        }
      }
      await actualiserApercu();
    }

    choixPerso.addEventListener('change', () => {
      statut.textContent = '';
      etat = parDefaut(etat);
      void actualiserApercu();
    });
    grille.addEventListener('change', (evenement) => {
      if (evenement.target.name === 'theme') {
        void choisir(evenement.target.value);
      }
    });
    choixTransparent.addEventListener('change', () => {
      statut.textContent = '';
      etat = { ...etat, transparent: choixTransparent.checked };
      rendre();
    });
    for (const { entree, mode } of choixMode) {
      entree.addEventListener('change', () => {
        statut.textContent = '';
        etat = choisirMode(etat, mode);
        void actualiserApercu();
      });
    }
    for (const { id, entree } of champsCouleurs) {
      entree.addEventListener('input', () => {
        statut.textContent = '';
        etat = modifierCouleur(etat, id, entree.value);
        void actualiserApercu();
      });
    }
    choisirPhoto.addEventListener('click', () => fichier.click());
    retirerPhoto.addEventListener('click', () => {
      statut.textContent = '';
      etat = choisirFond(etat, null);
      rendre();
    });
    fichier.addEventListener('change', async () => {
      const choisi = fichier.files?.[0];
      fichier.value = '';
      if (!choisi) return;
      statut.textContent = '';
      photoEnCours = true;
      rendre();
      try {
        etat = choisirFond(etat, await preparerFond(choisi));
      } catch (erreur) {
        statut.textContent = t(
          erreur?.message === 'FOND_TROP_GRAND'
            ? 'conversationTheme.photoTooLarge'
            : 'conversationTheme.photoInvalid'
        );
      } finally {
        photoEnCours = false;
      }
      rendre();
    });
    for (const { cle, entree } of reglages) {
      entree.addEventListener('input', () => {
        statut.textContent = '';
        etat = choisirCadrage(etat, { [cle]: Number(entree.value) });
        rendre();
      });
    }
    recentrer.addEventListener('click', () => {
      statut.textContent = '';
      etat = { ...etat, cadrage: null };
      rendre();
    });
    cadre.addEventListener('pointerdown', (evenement) => {
      if (!reglable() || evenement.button !== 0) return;
      evenement.preventDefault();
      cadre.focus();
      cadre.setPointerCapture?.(evenement.pointerId);
      glisse = {
        x: evenement.clientX,
        y: evenement.clientY,
        cadrage: etat.cadrage,
      };
    });
    cadre.addEventListener('pointermove', (evenement) => {
      if (!glisse) return;
      cadrer(
        deplacerCadrage(
          glisse.cadrage,
          evenement.clientX - glisse.x,
          evenement.clientY - glisse.y,
          { largeur: cadre.clientWidth, hauteur: cadre.clientHeight },
          mesure.taille
        )
      );
    });
    for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      cadre.addEventListener(fin, () => {
        glisse = null;
      });
    }
    cadre.addEventListener(
      'wheel',
      (evenement) => {
        if (!reglable()) return;
        evenement.preventDefault();
        zoomer(evenement.deltaY < 0 ? 1 : -1);
      },
      { passive: false }
    );
    const TOUCHES = {
      ArrowLeft: ['x', 5],
      ArrowRight: ['x', -5],
      ArrowUp: ['y', 5],
      ArrowDown: ['y', -5],
      '+': ['zoom', 1],
      '-': ['zoom', -1],
    };
    cadre.addEventListener('keydown', (evenement) => {
      const action = TOUCHES[evenement.key];
      if (!action || !reglable()) return;
      evenement.preventDefault();
      const [cle, pas] = action;
      if (cle === 'zoom') zoomer(pas);
      else cadrer({ [cle]: (etat.cadrage ?? CADRAGE_CENTRE)[cle] + pas });
    });
    fermer.addEventListener('click', () => surFermer?.());
    enregistrer.addEventListener('click', async () => {
      const envoi = corps(etat, depart);
      if (occupe || photoEnCours || Object.keys(envoi).length === 0) return;
      occupe = true;
      statut.textContent = '';
      rendre();
      try {
        const resultat = await api.modifierThemeConversation({
          ...cible,
          ...envoi,
        });
        depart = etatDepuis(resultat);
        etat = depart;
        statut.textContent = t('conversationTheme.saved');
        surEnregistre?.(resultat);
        surFermer?.();
      } catch (erreur) {
        statut.textContent = messageErreur
          ? messageErreur(erreur)
          : t('conversationTheme.saveError');
      } finally {
        occupe = false;
        if (!demonte) await actualiserApercu();
      }
    });

    async function charger() {
      pret = false;
      statut.textContent = '';
      const forme = formeZone?.();
      const rapport =
        forme?.largeur > 0 && forme?.hauteur > 0
          ? forme.largeur / forme.hauteur
          : 1.6;
      cadre.style.aspectRatio = String(Math.round(rapport * 1000) / 1000);
      cadre.style.maxWidth = `${Math.round(280 * rapport)}px`;
      rendre();
      try {
        const [serveur, palettes] = await Promise.all([
          api.obtenirThemeConversation(cible),
          api.obtenirCatalogueThemes(),
        ]);
        catalogue = palettes;
        depart = etatDepuis(serveur);
        etat = depart;
        pret = true;
      } catch {
        statut.textContent = t('conversationTheme.loadError');
      }
      await actualiserApercu();
    }

    function retraduire() {
      rendre();
    }

    function demonter() {
      demonte = true;
      numero += 1;
      retirer(apercu);
      conteneur.replaceChildren();
    }

    return { charger, retraduire, demonter };
  }

  global.ThemeConversation = Object.freeze({
    PERSONNALISE,
    themeDansMode,
    etatDepuis,
    choisirTheme,
    choisirMode,
    modifierCouleur,
    choisirFond,
    parDefaut,
    choisirCadrage,
    deplacerCadrage,
    sontCadragesEgaux,
    CADRAGE_CENTRE,
    urlFond,
    corps,
    appliquer,
    appliquerFond,
    retirer,
    monter,
  });
})(globalThis);
