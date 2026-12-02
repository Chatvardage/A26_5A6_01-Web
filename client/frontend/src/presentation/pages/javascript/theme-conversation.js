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
    return { ...etat, fond, cadrage: null };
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
    if (etat.fond !== depart.fond) envoi.fond = etat.fond;
    if (!sontCadragesEgaux(etat.cadrage, depart.cadrage)) {
      envoi.fondCadrage = etat.cadrage;
    }
    return envoi;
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

  function appliquerFond(element, fond, cadrage = null) {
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
    } = options;
    const document = conteneur.ownerDocument;
    let catalogue = [];
    let depart = etatDepuis(null);
    let etat = depart;
    let numero = 0;
    let occupe = false;
    let photoEnCours = false;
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
    const vignette = creer(document, 'div', 'theme-conv-vignette');
    vignette.setAttribute('aria-hidden', 'true');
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
    zoneCadrage.prepend(titreCadrage);
    zoneCadrage.append(recentrer);
    zonePhoto.append(
      titrePhoto,
      vignette,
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
      choixPerso.checked = etat.theme === null;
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

    function afficherPhoto() {
      const sure = urlFond(etat.fond);
      vignette.style.backgroundImage = sure ? `url("${sure}")` : '';
      vignette.classList.toggle('vide', !sure);
      if (sure) appliquerFond(apercu, sure, etat.cadrage);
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

    choixPerso.addEventListener('change', () => void choisir(null));
    grille.addEventListener(
      'change',
      (evenement) => void choisir(evenement.target.value)
    );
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
        await actualiserApercu();
      }
    });

    async function charger() {
      pret = false;
      statut.textContent = '';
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
    choisirCadrage,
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
