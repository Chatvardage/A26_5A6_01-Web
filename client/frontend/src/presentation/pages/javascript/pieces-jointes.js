'use strict';

(function (global) {
  const LIMITES = Object.freeze({
    nombre: 10,
    taille: 10_000_000,
    total: 25_000_000,
  });
  const TYPES_IMAGES = Object.freeze([
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/webp',
  ]);
  const TAILLE_CACHE = 50_000_000;
  const NS = 'http://www.w3.org/2000/svg';
  const ICONES = {
    trombone:
      'M16.5 6.5 8.4 14.6a2 2 0 0 0 2.8 2.8l8.1-8.1a4 4 0 0 0-5.6-5.6L5.6 11.8a6 6 0 0 0 8.5 8.5l6.4-6.4',
    depot:
      'M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3',
    image: 'M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 18M15.5 9.5h.01',
    imageBarree: 'M4 5h16v14H4zM4 16l4.5-4.5 3.5 3.5 2.5-2.5L20 18M3 3l18 18',
    fichier: 'M6 3h8l4 4v14H6zM14 3v4h4',
    pdf: 'M6 3h8l4 4v14H6zM14 3v4h4M3 12h12v6H3zM6 15h1.5M10 15h2',
    archive: 'M6 3h8l4 4v14H6zM14 3v4h4M11 6v2m0 2v2m0 2v2',
    audio: 'M6 3h8l4 4v14H6zM14 3v4h4M10 17a1.5 1.5 0 1 1 0-.1V11l4-1',
    video: 'M6 3h8l4 4v14H6zM14 3v4h4M10 11v6l5-3z',
    document: 'M6 3h8l4 4v14H6zM14 3v4h4M9 11h6M9 14h6M9 17h4',
    tableur: 'M6 3h8l4 4v14H6zM14 3v4h4M9 11h6v6H9zM12 11v6M9 14h6',
    presentation: 'M6 3h8l4 4v14H6zM14 3v4h4M9 11h6v4H9zM12 15v3',
    telecharger: 'M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14',
    telechargerBarre: 'M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14M4 4l16 16',
    fermer: 'M6 6l12 12M18 6 6 18',
    precedent: 'M15 5l-7 7 7 7',
    suivant: 'M9 5l7 7-7 7',
  };
  const cache = new Map();
  const chargements = new Map();
  const remplacements = new Map();
  const progressions = new Map();
  let tailleCache = 0;
  let compteur = 0;
  let ecouteProgression = false;

  const t = (cle, params) => global.I18n.t(cle, params);

  function icone(nom, classe = 'pj-icone') {
    const svg = global.document.createElementNS(NS, 'svg');
    svg.setAttribute('class', classe);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const trace = global.document.createElementNS(NS, 'path');
    trace.setAttribute('d', ICONES[nom]);
    svg.appendChild(trace);
    return svg;
  }

  function element(balise, classe) {
    const noeud = global.document.createElement(balise);
    if (classe) noeud.className = classe;
    return noeud;
  }

  function bouton(classe) {
    const noeud = element('button', classe);
    noeud.type = 'button';
    return noeud;
  }

  function estImage(piece) {
    return TYPES_IMAGES.includes(piece.type);
  }

  function nomDe(piece) {
    return piece.nom || t('attachments.defaultName');
  }

  const UNITES = ['sizeB', 'sizeKB', 'sizeMB', 'sizeGB'];

  function arrondir(valeur) {
    return valeur < 10 ? Math.round(valeur * 10) / 10 : Math.round(valeur);
  }

  function formaterTaille(octets, locale = global.I18n.localeIntl()) {
    let valeur = octets;
    let rang = 0;
    while (rang < UNITES.length - 1 && arrondir(valeur) >= 1000) {
      valeur /= 1000;
      rang += 1;
    }
    const nombre = new Intl.NumberFormat(locale, {
      maximumFractionDigits: valeur < 10 ? 1 : 0,
    }).format(arrondir(valeur));
    return t(`attachments.${UNITES[rang]}`, { n: nombre });
  }

  function nomMilieu(nom, max = 32) {
    const caracteres = [...nom];
    if (caracteres.length <= max) return nom;
    const point = nom.lastIndexOf('.');
    const extension = point > 0 ? [...nom.slice(point)].length : 0;
    const fin = Math.min(
      max - 4,
      Math.max(extension + 3, Math.floor((max - 1) / 3))
    );
    return `${caracteres.slice(0, max - 1 - fin).join('')}…${caracteres
      .slice(-fin)
      .join('')}`;
  }

  function typeFichier(piece) {
    const type = piece.type ?? '';
    const extension = /\.([a-z0-9]{1,8})$/i.exec(nomDe(piece))?.[1] ?? '';
    const parExtension = {
      pdf: 'pdf',
      zip: 'archive',
      '7z': 'archive',
      rar: 'archive',
      tar: 'archive',
      gz: 'archive',
      csv: 'tableur',
      xls: 'tableur',
      xlsx: 'tableur',
      ods: 'tableur',
      txt: 'document',
      md: 'document',
      doc: 'document',
      docx: 'document',
      odt: 'document',
      rtf: 'document',
      ppt: 'presentation',
      pptx: 'presentation',
      odp: 'presentation',
      key: 'presentation',
      png: 'image',
      jpg: 'image',
      jpeg: 'image',
      gif: 'image',
      webp: 'image',
      bmp: 'image',
      svg: 'image',
      tif: 'image',
      tiff: 'image',
      heic: 'image',
      mp3: 'audio',
      wav: 'audio',
      ogg: 'audio',
      oga: 'audio',
      m4a: 'audio',
      flac: 'audio',
      aac: 'audio',
      opus: 'audio',
      mp4: 'video',
      m4v: 'video',
      mov: 'video',
      webm: 'video',
      mkv: 'video',
      avi: 'video',
    };
    if (type.startsWith('image/')) return 'image';
    if (type.startsWith('audio/')) return 'audio';
    if (type.startsWith('video/')) return 'video';
    if (type === 'application/pdf') return 'pdf';
    if (/zip|compressed|x-tar|gzip|x-7z|x-rar/.test(type)) return 'archive';
    if (/spreadsheet|excel|csv/.test(type)) return 'tableur';
    if (/presentation|powerpoint/.test(type)) return 'presentation';
    if (type.startsWith('text/') || /document|msword|rtf/.test(type)) {
      return 'document';
    }
    return parExtension[extension.toLowerCase()] ?? 'fichier';
  }

  function verifierAjout(selection, fichiers) {
    const acceptes = [];
    const erreurs = [];
    const signalees = new Set();
    let nombre = selection.length;
    let total = selection.reduce((somme, piece) => somme + piece.taille, 0);
    const signaler = (cle, nom) => {
      if (!nom && signalees.has(cle)) return;
      signalees.add(cle);
      erreurs.push(nom ? { cle, nom } : { cle });
    };
    for (const fichier of fichiers) {
      const nom = fichier.name || t('attachments.defaultName');
      if (fichier.size > LIMITES.taille) {
        signaler('attachments.errorTooLarge', nom);
      } else if (nombre >= LIMITES.nombre) {
        signaler('attachments.errorTooMany');
      } else if (total + fichier.size > LIMITES.total) {
        signaler('attachments.errorTotal');
      } else {
        acceptes.push(fichier);
        nombre += 1;
        total += fichier.size;
      }
    }
    return { acceptes, erreurs };
  }

  function mesurer(url) {
    return new Promise((resoudre) => {
      const image = new global.Image();
      image.onload = () =>
        resoudre({ largeur: image.naturalWidth, hauteur: image.naturalHeight });
      image.onerror = () => resoudre({ largeur: null, hauteur: null });
      image.src = url;
    });
  }

  function creerPieceLocale(fichier) {
    compteur += 1;
    const piece = {
      idLocal: `pj-${compteur}`,
      fichier,
      nom: fichier.name || t('attachments.defaultName'),
      type: fichier.type,
      taille: fichier.size,
      url: TYPES_IMAGES.includes(fichier.type)
        ? global.URL.createObjectURL(fichier)
        : null,
      largeur: null,
      hauteur: null,
    };
    piece.mesure = piece.url
      ? mesurer(piece.url).then((dimensions) =>
          Object.assign(piece, dimensions)
        )
      : Promise.resolve(piece);
    return piece;
  }

  function liberer(pieces) {
    const urls = (pieces ?? []).map((piece) => piece.url).filter(Boolean);
    const revoquer = () =>
      urls.forEach((url) => global.URL.revokeObjectURL(url));
    const visionneuse = global.document?.querySelector(
      'dialog.pj-visionneuse[open]'
    );
    if (visionneuse) visionneuse.addEventListener('close', revoquer);
    else revoquer();
  }

  async function preparerEnvoi(pieces) {
    return Promise.all(
      pieces.map(async (piece) => {
        await piece.mesure;
        const donnees = await piece.fichier.arrayBuffer().catch(() => {
          throw new Error('ERR_FICHIER_ILLISIBLE');
        });
        return {
          nom: piece.nom,
          type: piece.type,
          donnees,
          ...(piece.largeur && piece.hauteur
            ? { largeur: piece.largeur, hauteur: piece.hauteur }
            : {}),
        };
      })
    );
  }

  function creerMessageEnAttente(options) {
    compteur += 1;
    return {
      ...global.ChatUiShared.creerMessageEnAttente(options),
      piecesLocales: options.pieces,
      idEnvoi: `envoi-${compteur}`,
      ...(typeof options.chiffrer === 'boolean'
        ? { chiffrer: options.chiffrer }
        : {}),
    };
  }

  function suivreProgression() {
    if (ecouteProgression) return;
    ecouteProgression = true;
    global.electronAPI.onProgressionFichiers(({ idEnvoi, envoyes, total }) => {
      actualiserProgression(idEnvoi, total > 0 ? envoyes / total : 0);
    });
  }

  async function envoyer({ type, cibleId, message }) {
    suivreProgression();
    progressions.set(message.idEnvoi, 0);
    try {
      return await global.electronAPI.envoyerFichiers({
        type,
        cibleId,
        contenu: message.contenu,
        fichiers: await preparerEnvoi(message.piecesLocales),
        ...(message.reponseA?.id ? { reponseAId: message.reponseA.id } : {}),
        ...(typeof message.chiffrer === 'boolean'
          ? { chiffrer: message.chiffrer }
          : {}),
        idEnvoi: message.idEnvoi,
      });
    } finally {
      progressions.delete(message.idEnvoi);
    }
  }

  function actualiserProgression(idEnvoi, fraction) {
    if (!progressions.has(idEnvoi)) return;
    const valeur = Math.max(0, Math.min(1, fraction));
    progressions.set(idEnvoi, valeur);
    for (const barre of global.document.querySelectorAll(
      'progress.pj-progression'
    )) {
      if (barre.dataset.envoi === idEnvoi) barre.value = valeur;
    }
  }

  function creerProgression(message) {
    const conteneur = element('div', 'pj-envoi');
    const barre = element('progress', 'pj-progression');
    barre.max = 1;
    barre.value = progressions.get(message.idEnvoi) ?? 0;
    barre.dataset.envoi = message.idEnvoi;
    barre.setAttribute('aria-label', t('attachments.sending'));
    const libelle = element('span', 'pj-envoi-libelle');
    libelle.textContent = t('attachments.sending');
    libelle.setAttribute('aria-hidden', 'true');
    conteneur.append(barre, libelle);
    return conteneur;
  }

  function lireCache(id) {
    const entree = cache.get(id);
    if (!entree) return null;
    cache.delete(id);
    cache.set(id, entree);
    return entree;
  }

  function memoriser(id, blob) {
    const entree = { blob, url: global.URL.createObjectURL(blob) };
    cache.set(id, entree);
    tailleCache += blob.size;
    while (tailleCache > TAILLE_CACHE && cache.size > 1) {
      const [ancienId, ancienne] = cache.entries().next().value;
      cache.delete(ancienId);
      tailleCache -= ancienne.blob.size;
      global.URL.revokeObjectURL(ancienne.url);
    }
    return entree;
  }

  function adopter(locales, fichiers) {
    (fichiers ?? []).forEach((fichier, index) => {
      const locale = locales[index];
      if (locale?.taille !== fichier.taille) return;
      remplacements.set(locale.idLocal, fichier.id);
      if (!cache.has(fichier.id)) memoriser(fichier.id, locale.fichier);
    });
    liberer(locales);
  }

  function viderCache() {
    for (const { url } of cache.values()) global.URL.revokeObjectURL(url);
    cache.clear();
    chargements.clear();
    remplacements.clear();
    tailleCache = 0;
  }

  function charger(message, piece) {
    if (piece.fichier) {
      return Promise.resolve({ blob: piece.fichier, url: piece.url });
    }
    const connue = lireCache(piece.id);
    if (connue) return Promise.resolve(connue);
    const enCours = chargements.get(piece.id);
    if (enCours) return enCours;
    const chargement = global.electronAPI
      .lireFichier({
        messageId: message.id,
        fichierId: piece.id,
        chiffre: piece.chiffre === true,
      })
      .then((donnees) =>
        memoriser(
          piece.id,
          new global.Blob([donnees], {
            type: estImage(piece) ? piece.type : 'application/octet-stream',
          })
        )
      )
      .finally(() => chargements.delete(piece.id));
    chargements.set(piece.id, chargement);
    return chargement;
  }

  async function telecharger(
    message,
    piece,
    declencheur,
    options,
    etiqueter = () => {}
  ) {
    if (declencheur.getAttribute('aria-busy') === 'true') return;
    declencheur.setAttribute('aria-busy', 'true');
    declencheur.classList.remove('pj-echec');
    declencheur.classList.add('pj-en-cours');
    let reussi = true;
    try {
      const { blob } = await charger(message, piece);
      const resultat = await global.electronAPI.enregistrerFichier({
        nom: nomDe(piece),
        donnees: await blob.arrayBuffer(),
      });
      if (resultat.enregistre) options.notifier(t('attachments.saved'));
    } catch (erreur) {
      reussi = false;
      options.notifier(options.messageErreur(erreur), true);
    } finally {
      declencheur.removeAttribute('aria-busy');
      declencheur.classList.remove('pj-en-cours');
      declencheur.classList.toggle('pj-echec', !reussi);
      etiqueter(reussi);
    }
  }

  function observer(cible, rappel) {
    if (typeof global.IntersectionObserver !== 'function') {
      rappel();
      return;
    }
    const observateur = new global.IntersectionObserver(
      (entrees) => {
        if (!entrees.some((entree) => entree.isIntersecting)) return;
        observateur.disconnect();
        rappel();
      },
      { rootMargin: '200px' }
    );
    observateur.observe(cible);
  }

  function signalerPetite(image, cible, classe) {
    image.addEventListener('load', () => {
      if (
        image.naturalWidth > 0 &&
        image.naturalWidth < 64 &&
        image.naturalHeight < 64
      ) {
        cible.classList.add(classe);
      }
    });
  }

  function identifiant(piece) {
    return piece.id ?? piece.idLocal;
  }

  function dimensionsUnique(piece) {
    if (!piece.largeur || !piece.hauteur) return { largeur: 240, hauteur: 180 };
    const echelle = Math.min(1, 320 / piece.largeur, 360 / piece.hauteur);
    const borner = (valeur, max) =>
      Math.round(Math.min(max, Math.max(120, valeur * echelle)));
    return {
      largeur: borner(piece.largeur, 320),
      hauteur: borner(piece.hauteur, 360),
    };
  }

  function creerEchec(message, images, index, reste, options) {
    const piece = images[index];
    const echec = element('div', 'pj-tuile pj-tuile--echec');
    echec.dataset.pieceId = identifiant(piece);
    if (piece.fichier) {
      echec.setAttribute('role', 'img');
      echec.setAttribute(
        'aria-label',
        t('attachments.imageUnreadable', { name: nomDe(piece) })
      );
      echec.tabIndex = -1;
      echec.appendChild(icone('imageBarree', 'pj-icone-echec'));
      return echec;
    }
    const reessayer = bouton('pj-reessayer');
    reessayer.textContent = t('attachments.retry');
    reessayer.setAttribute(
      'aria-label',
      t('attachments.retryImage', { name: nomDe(piece) })
    );
    reessayer.addEventListener('click', () => {
      const tuile = creerTuile(message, images, index, reste, options, true);
      echec.replaceWith(tuile);
      tuile.focus();
    });
    echec.append(icone('imageBarree', 'pj-icone-echec'), reessayer);
    return echec;
  }

  function creerTuile(message, images, index, reste, options, immediat) {
    const piece = images[index];
    const tuile = bouton('pj-tuile pj-tuile--chargement');
    tuile.dataset.pieceId = identifiant(piece);
    tuile.setAttribute(
      'aria-label',
      reste
        ? t('attachments.imageMoreLabel', { name: nomDe(piece), count: reste })
        : t('attachments.imageLabel', { name: nomDe(piece) })
    );
    const image = element('img');
    image.alt = '';
    image.decoding = 'async';
    if (piece.largeur && piece.hauteur) {
      image.width = piece.largeur;
      image.height = piece.hauteur;
    }
    tuile.appendChild(image);
    if (reste) {
      const plus = element('span', 'pj-reste');
      plus.setAttribute('aria-hidden', 'true');
      plus.textContent = `+${reste}`;
      tuile.appendChild(plus);
    }
    const echouer = () => {
      if (!tuile.isConnected) return;
      const avaitFocus = global.document.activeElement === tuile;
      const echec = creerEchec(message, images, index, reste, options);
      tuile.replaceWith(echec);
      if (avaitFocus) (echec.querySelector('button') ?? echec).focus();
    };
    image.addEventListener('load', () =>
      tuile.classList.remove('pj-tuile--chargement')
    );
    signalerPetite(image, tuile, 'pj-tuile--petite');
    image.addEventListener('error', echouer);
    const afficher = () =>
      charger(message, piece).then(({ url }) => {
        image.src = url;
      }, echouer);
    if (piece.url || immediat || cache.has(piece.id)) void afficher();
    else observer(tuile, () => void afficher());
    tuile.addEventListener('click', () =>
      ouvrirVisionneuse({ message, images, index, origine: tuile, options })
    );
    return tuile;
  }

  function creerGrille(message, images, options) {
    const nombre = Math.min(images.length, 4);
    const grille = element('div', `pj-grille pj-grille--${nombre}`);
    images.slice(0, 4).forEach((_piece, index) => {
      const reste = index === 3 ? images.length - 4 : 0;
      grille.appendChild(
        creerTuile(message, images, index, reste, options, false)
      );
    });
    if (nombre === 1) {
      const { largeur, hauteur } = dimensionsUnique(images[0]);
      grille.style.setProperty('--pj-largeur', `${largeur}px`);
      grille.style.setProperty('--pj-ratio', `${largeur} / ${hauteur}`);
    }
    return grille;
  }

  function creerCarte(message, piece, options, locale) {
    const carte = element('div', 'pj-carte');
    carte.dataset.pieceId = identifiant(piece);
    const infos = element('span', 'pj-carte-infos');
    const nom = element('span', 'pj-carte-nom');
    nom.textContent = nomMilieu(nomDe(piece), 24);
    nom.title = nomDe(piece);
    const taille = element('span', 'pj-carte-taille');
    taille.textContent = formaterTaille(piece.taille, locale);
    infos.append(nom, taille);
    carte.append(icone(typeFichier(piece)), infos);
    if (!piece.fichier) {
      const action = bouton('pj-telecharger');
      const etiqueter = (reussi) => {
        const libelle = t(
          reussi ? 'attachments.downloadFile' : 'attachments.retryDownload',
          { name: nomDe(piece) }
        );
        action.setAttribute('aria-label', libelle);
        action.title = libelle;
        action.replaceChildren(
          icone(reussi ? 'telecharger' : 'telechargerBarre')
        );
      };
      etiqueter(true);
      action.addEventListener(
        'click',
        () => void telecharger(message, piece, action, options, etiqueter)
      );
      carte.appendChild(action);
    }
    return carte;
  }

  function creerPieces(message, options) {
    const pieces = message.piecesLocales ?? message.fichiers ?? [];
    if (!pieces.length || message.illisible) return null;
    const locale = global.I18n.localeIntl();
    const conteneur = element('div', 'pj-pieces');
    const images = pieces.filter(estImage);
    if (images.length) {
      conteneur.appendChild(creerGrille(message, images, options));
    }
    const autres = pieces.filter((piece) => !estImage(piece));
    if (autres.length) {
      const cartes = element('div', 'pj-cartes');
      cartes.append(
        ...autres.map((piece) => creerCarte(message, piece, options, locale))
      );
      conteneur.appendChild(cartes);
    }
    return conteneur;
  }

  function envelopper(pieces, texte) {
    const bulle = element('div', 'pj-bulle');
    const grille = pieces.querySelector('.pj-grille');
    const cartes = pieces.querySelector('.pj-cartes');
    bulle.append(...pieces.childNodes, texte);
    bulle.classList.toggle(
      'pj-bulle--images-seules',
      Boolean(grille) && bulle.children.length === 2 && texte.hidden
    );
    const largeurGrille =
      Number.parseInt(grille?.style.getPropertyValue('--pj-largeur'), 10) ||
      320;
    const largeur = cartes
      ? grille
        ? Math.max(largeurGrille, 240)
        : 320
      : texte.hidden
        ? largeurGrille
        : Math.max(largeurGrille, 200);
    bulle.style.setProperty('--pj-largeur-bulle', `${largeur}px`);
    return bulle;
  }

  function ouvrirVisionneuse({ message, images, index, origine, options }) {
    const document = global.document;
    const dialogue = element('dialog', 'pj-visionneuse');
    compteur += 1;
    const idTitre = `pj-visionneuse-${compteur}`;
    dialogue.setAttribute('aria-labelledby', idTitre);
    const entete = element('div', 'pj-visionneuse-entete');
    const titre = element('h2', 'pj-visionneuse-nom');
    titre.id = idTitre;
    const position = element('span', 'pj-visionneuse-position');
    const telechargerBouton = bouton(
      'pj-visionneuse-action pj-visionneuse-telecharger'
    );
    const libelle = element('span', 'pj-telecharger-libelle');
    telechargerBouton.append(icone('telecharger'), libelle);
    const fermer = bouton('pj-visionneuse-action');
    fermer.classList.add('pj-visionneuse-fermer');
    fermer.setAttribute('aria-label', t('attachments.close'));
    fermer.title = t('attachments.close');
    fermer.appendChild(icone('fermer'));
    entete.append(titre, position, telechargerBouton, fermer);
    const scene = element('div', 'pj-visionneuse-scene');
    const image = element('img', 'pj-visionneuse-image');
    const etat = element('div', 'pj-visionneuse-etat');
    etat.setAttribute('role', 'status');
    scene.append(image, etat);
    const precedent = bouton('pj-visionneuse-nav pj-visionneuse-precedent');
    precedent.setAttribute('aria-label', t('attachments.previous'));
    precedent.appendChild(icone('precedent'));
    const suivant = bouton('pj-visionneuse-nav pj-visionneuse-suivant');
    suivant.setAttribute('aria-label', t('attachments.next'));
    suivant.appendChild(icone('suivant'));
    precedent.hidden = suivant.hidden = images.length < 2;
    dialogue.append(entete, scene, precedent, suivant);
    let courant = index;
    let version = 0;
    let echecImage;

    const montrer = (nouvel) => {
      courant = (nouvel + images.length) % images.length;
      const piece = images[courant];
      const numero = ++version;
      titre.textContent = nomDe(piece);
      position.textContent = t('attachments.viewerPosition', {
        index: courant + 1,
        total: images.length,
      });
      position.hidden = images.length < 2;
      libelle.textContent = t('attachments.download');
      telechargerBouton.hidden = Boolean(piece.fichier);
      image.removeAttribute('src');
      image.alt = t('attachments.imageLabel', { name: nomDe(piece) });
      image.hidden = true;
      etat.replaceChildren();
      etat.className = 'pj-visionneuse-etat pj-visionneuse-etat--chargement';
      const echouer = () => {
        if (numero !== version) return;
        image.hidden = true;
        etat.className = 'pj-visionneuse-etat pj-visionneuse-etat--echec';
        etat.replaceChildren(icone('imageBarree', 'pj-icone-echec'));
        if (piece.fichier) {
          const texte = element('span');
          texte.textContent = t('attachments.imageUnreadable', {
            name: nomDe(piece),
          });
          etat.appendChild(texte);
          return;
        }
        const reessayer = bouton('pj-reessayer');
        reessayer.textContent = t('attachments.retry');
        reessayer.setAttribute(
          'aria-label',
          t('attachments.retryImage', { name: nomDe(piece) })
        );
        reessayer.addEventListener('click', () => montrer(courant));
        etat.appendChild(reessayer);
      };
      echecImage = echouer;
      charger(message, piece).then(({ url }) => {
        if (numero !== version) return;
        image.src = url;
        image.hidden = false;
        etat.className = 'pj-visionneuse-etat';
      }, echouer);
    };
    image.addEventListener('error', () => echecImage());

    precedent.addEventListener('click', () => montrer(courant - 1));
    suivant.addEventListener('click', () => montrer(courant + 1));
    fermer.addEventListener('click', () => dialogue.close());
    telechargerBouton.addEventListener(
      'click',
      () =>
        void telecharger(message, images[courant], telechargerBouton, options)
    );
    dialogue.addEventListener('keydown', (evenement) => {
      if (images.length < 2) return;
      if (evenement.key === 'ArrowLeft') {
        evenement.preventDefault();
        montrer(courant - 1);
      } else if (evenement.key === 'ArrowRight') {
        evenement.preventDefault();
        montrer(courant + 1);
      }
    });
    dialogue.addEventListener('click', (evenement) => {
      if (evenement.target === dialogue || evenement.target === scene) {
        dialogue.close();
      }
    });
    dialogue.addEventListener('close', () => {
      dialogue.remove();
      if (!document.querySelector('dialog.pj-visionneuse')) {
        document.documentElement.classList.remove('pj-defilement-bloque');
      }
      const id =
        remplacements.get(origine.dataset.pieceId) ?? origine.dataset.pieceId;
      const cible = origine.isConnected
        ? origine
        : [...document.querySelectorAll('[data-piece-id]')].find(
            (candidat) => candidat.dataset.pieceId === id
          );
      cible?.focus();
    });
    montrer(index);
    document.body.appendChild(dialogue);
    document.documentElement.classList.add('pj-defilement-bloque');
    dialogue.showModal();
    fermer.focus();
    return dialogue;
  }

  function initialiserSaisie({ prefixe = '', cible }) {
    const document = global.document;
    const trouver = (id) => document.getElementById(`${prefixe}${id}`);
    const joindre = trouver('bouton-fichiers');
    const entree = trouver('entree-fichiers');
    const bandeau = trouver('bandeau-fichiers');
    const etat = trouver('etat-fichiers');
    const brouillons = new Map();
    let affichee = null;
    let erreurs = [];

    const pieces = () => brouillons.get(affichee) ?? [];

    function afficherErreurs() {
      etat.hidden = !erreurs.length;
      etat.replaceChildren(
        ...erreurs.map(({ cle, nom }) => {
          const ligne = element('span', 'pj-erreur');
          ligne.textContent = nom ? `${nom} — ${t(cle)}` : t(cle);
          return ligne;
        })
      );
    }

    function creerElementBandeau(piece) {
      const item = element('li', 'pj-emplacement');
      item.dataset.pieceId = piece.idLocal;
      const carte = element(
        'div',
        piece.url ? 'pj-brouillon pj-brouillon--image' : 'pj-brouillon'
      );
      if (piece.url) {
        const vignette = element('img', 'pj-vignette');
        vignette.alt = t('attachments.imageLabel', { name: piece.nom });
        vignette.addEventListener('error', () => {
          const illisible = element(
            'span',
            'pj-vignette pj-vignette--illisible'
          );
          illisible.setAttribute('role', 'img');
          illisible.setAttribute(
            'aria-label',
            t('attachments.imageUnreadable', { name: piece.nom })
          );
          illisible.appendChild(icone('imageBarree', 'pj-icone-echec'));
          vignette.replaceWith(illisible);
        });
        signalerPetite(vignette, carte, 'pj-brouillon--petite');
        vignette.src = piece.url;
        carte.appendChild(vignette);
      } else {
        const infos = element('span', 'pj-carte-infos');
        const nom = element('span', 'pj-carte-nom');
        nom.textContent = nomMilieu(piece.nom, 16);
        nom.title = piece.nom;
        const taille = element('span', 'pj-carte-taille');
        taille.textContent = formaterTaille(piece.taille);
        infos.append(nom, taille);
        carte.append(icone(typeFichier(piece)), infos);
      }
      const retirer = bouton('pj-retirer');
      retirer.textContent = '×';
      retirer.setAttribute(
        'aria-label',
        t('attachments.remove', { name: piece.nom })
      );
      retirer.addEventListener('click', () => retirerPiece(piece.idLocal));
      item.append(carte, retirer);
      return item;
    }

    function afficher() {
      const liste = pieces();
      bandeau.hidden = !liste.length;
      if (!liste.length) {
        bandeau.replaceChildren();
        return;
      }
      const elements = element('ul', 'pj-bandeau-liste');
      elements.setAttribute('aria-label', t('attachments.title'));
      elements.append(...liste.map(creerElementBandeau));
      const total = element('span', 'pj-compteur');
      total.textContent = t('attachments.counter', {
        count: liste.length,
        max: LIMITES.nombre,
      });
      total.setAttribute('aria-hidden', 'true');
      const annonce = element('span', 'visually-hidden');
      annonce.textContent = t('attachments.counterLabel', {
        count: liste.length,
        max: LIMITES.nombre,
      });
      bandeau.replaceChildren(elements, total, annonce);
    }

    function retirerPiece(idLocal) {
      const liste = pieces();
      const position = liste.findIndex((piece) => piece.idLocal === idLocal);
      liberer([liste[position]]);
      const restantes = liste.filter((piece) => piece.idLocal !== idLocal);
      if (restantes.length) brouillons.set(affichee, restantes);
      else brouillons.delete(affichee);
      erreurs = [];
      afficherErreurs();
      afficher();
      const suivants = bandeau.querySelectorAll('.pj-retirer');
      (suivants[Math.min(position, suivants.length - 1)] ?? joindre).focus();
    }

    function actualiser() {
      const destination = cible() || null;
      joindre.disabled = !destination;
      if (destination === affichee) return;
      erreurs = [];
      afficherErreurs();
      affichee = destination;
      afficher();
    }

    function ajouter(fichiers) {
      actualiser();
      if (!affichee) return;
      const actuelles = pieces();
      const verification = verifierAjout(actuelles, [...fichiers]);
      if (verification.acceptes.length) {
        brouillons.set(affichee, [
          ...actuelles,
          ...verification.acceptes.map(creerPieceLocale),
        ]);
      }
      erreurs = verification.erreurs;
      afficherErreurs();
      afficher();
    }

    joindre.addEventListener('click', () => entree.click());
    entree.addEventListener('change', () => {
      ajouter(entree.files);
      entree.value = '';
    });
    global.addEventListener('i18n:change', () => {
      afficher();
      afficherErreurs();
    });
    global.addEventListener('pagehide', () => {
      for (const liste of brouillons.values()) liberer(liste);
      brouillons.clear();
      viderCache();
    });

    actualiser();
    return {
      ajouter,
      actualiser,
      obtenir: () => {
        actualiser();
        return pieces();
      },
      prendre() {
        actualiser();
        const liste = pieces();
        brouillons.delete(affichee);
        erreurs = [];
        afficherErreurs();
        afficher();
        return liste;
      },
    };
  }

  function brancherDepot({ zone, controleur }) {
    const document = global.document;
    const voile = element('div', 'pj-voile');
    voile.hidden = true;
    voile.setAttribute('aria-hidden', 'true');
    const texte = element('span', 'pj-voile-texte');
    texte.dataset.i18n = 'attachments.dropHere';
    texte.textContent = t('attachments.dropHere');
    voile.append(icone('depot', 'pj-voile-icone'), texte);
    const annonce = element('p', 'visually-hidden');
    annonce.setAttribute('aria-live', 'polite');
    zone.append(voile, annonce);

    const aDesFichiers = (evenement) =>
      [...(evenement.dataTransfer?.types ?? [])].includes('Files');
    const montrer = () => {
      if (!voile.hidden) return;
      voile.hidden = false;
      annonce.textContent = t('attachments.dropHere');
    };
    const cacher = () => {
      voile.hidden = true;
      annonce.textContent = '';
    };

    zone.addEventListener('dragenter', (evenement) => {
      if (!aDesFichiers(evenement) || !controleur()) return;
      evenement.preventDefault();
      montrer();
    });
    zone.addEventListener('dragover', (evenement) => {
      if (!aDesFichiers(evenement)) return;
      evenement.preventDefault();
      const actif = Boolean(controleur());
      evenement.dataTransfer.dropEffect = actif ? 'copy' : 'none';
      if (actif) montrer();
      else cacher();
    });
    voile.addEventListener('dragleave', (evenement) => {
      if (!zone.contains(evenement.relatedTarget)) cacher();
    });
    zone.addEventListener('drop', (evenement) => {
      if (!aDesFichiers(evenement)) return;
      evenement.preventDefault();
      cacher();
      controleur()?.ajouter(evenement.dataTransfer.files);
    });
    zone.addEventListener('paste', (evenement) => {
      const fichiers = [...(evenement.clipboardData?.files ?? [])];
      const actif = controleur();
      if (!fichiers.length || !actif) return;
      evenement.preventDefault();
      actif.ajouter(fichiers);
    });
    document.addEventListener('keydown', (evenement) => {
      if (evenement.key === 'Escape') cacher();
    });
    global.addEventListener('dragend', cacher);
    global.addEventListener('blur', cacher);
    return { voile, cacher };
  }

  global.PiecesJointes = Object.freeze({
    LIMITES,
    TYPES_IMAGES,
    formaterTaille,
    nomMilieu,
    typeFichier,
    verifierAjout,
    creerPieceLocale,
    liberer,
    preparerEnvoi,
    creerMessageEnAttente,
    envoyer,
    actualiserProgression,
    creerProgression,
    charger,
    adopter,
    viderCache,
    creerPieces,
    envelopper,
    ouvrirVisionneuse,
    initialiserSaisie,
    brancherDepot,
  });
})(globalThis);
