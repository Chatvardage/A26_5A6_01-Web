'use strict';

(function (global) {
  const CLE_STOCKAGE = 'chatvardage:filtre-video';
  const FILTRE_AUCUN = 'aucun';
  const COULEURS = Object.freeze([
    'aucun',
    'noir-et-blanc',
    'sepia',
    'contraste-eleve',
    'chaud',
    'froid',
    'negatif',
  ]);
  const ACCESSOIRES = Object.freeze([
    'oreilles-chien',
    'oreilles-chat',
    'haut-de-forme',
    'chapeau-fete',
    'couronne',
    'lunettes-soleil',
    'lunettes-rondes',
    'moustache',
    'nez-clown',
  ]);
  const IDENTIFIANTS = Object.freeze([...COULEURS, ...ACCESSOIRES]);

  const montes = new WeakMap();

  function filtreValide(id) {
    return IDENTIFIANTS.includes(id) ? id : FILTRE_AUCUN;
  }

  function lireChoix(stockage) {
    try {
      const source = stockage ?? global.localStorage;
      return filtreValide(source.getItem(CLE_STOCKAGE));
    } catch {
      return FILTRE_AUCUN;
    }
  }

  function ecrireChoix(id, stockage) {
    try {
      const source = stockage ?? global.localStorage;
      source.setItem(CLE_STOCKAGE, filtreValide(id));
    } catch {
      return;
    }
  }

  function filtreCss(id) {
    return global.FiltresCouleur?.FILTRES_COULEUR[id] ?? 'none';
  }

  function creerVignette(document, id, base) {
    const vignette = document.createElement('span');
    vignette.className = 'filtre-vignette';
    vignette.setAttribute('aria-hidden', 'true');
    if (ACCESSOIRES.includes(id)) {
      const image = document.createElement('img');
      image.src = new URL(`../../../assets/filtres/${id}.svg`, base).href;
      image.alt = '';
      vignette.appendChild(image);
    } else {
      vignette.classList.add('filtre-vignette--couleur');
      vignette.style.filter = filtreCss(id);
    }
    return vignette;
  }

  function monter(conteneur, { filtreCourant, surChoix, t, base } = {}) {
    demonter(conteneur);
    const traduire = t ?? global.I18n.t;
    const document = conteneur.ownerDocument;
    const adresse = base ?? document.location.href;
    let courant = filtreValide(filtreCourant);
    let actif = true;
    const grille = document.createElement('div');
    grille.className = 'filtres-grille';
    grille.setAttribute('role', 'radiogroup');
    const options = IDENTIFIANTS.map((id) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'filtre-option';
      option.dataset.filtre = id;
      option.setAttribute('role', 'radio');
      option.append(creerVignette(document, id, adresse));
      const nom = document.createElement('span');
      nom.className = 'filtre-nom';
      option.append(nom);
      grille.append(option);
      return option;
    });

    function retraduire() {
      grille.setAttribute('aria-label', traduire('video.filtres'));
      options.forEach((option) => {
        option.lastChild.textContent = traduire(
          `video.filtre.${option.dataset.filtre}`
        );
      });
    }

    function afficher() {
      options.forEach((option) => {
        const choisi = option.dataset.filtre === courant;
        option.setAttribute('aria-checked', String(choisi));
        option.tabIndex = choisi && actif ? 0 : -1;
        option.disabled = !actif;
      });
    }

    function choisir(id, { focus = false } = {}) {
      courant = filtreValide(id);
      afficher();
      if (focus) options[IDENTIFIANTS.indexOf(courant)].focus();
    }

    function selectionner(id, focus) {
      if (!actif) return;
      const valide = filtreValide(id);
      const change = valide !== courant;
      choisir(valide, { focus });
      if (change) surChoix?.(valide);
    }

    grille.addEventListener('click', (evenement) => {
      const option = evenement.target.closest?.('[data-filtre]');
      if (option) selectionner(option.dataset.filtre, false);
    });

    grille.addEventListener('keydown', (evenement) => {
      const index = IDENTIFIANTS.indexOf(courant);
      const dernier = IDENTIFIANTS.length - 1;
      const cibles = {
        ArrowRight: Math.min(index + 1, dernier),
        ArrowDown: Math.min(index + 1, dernier),
        ArrowLeft: Math.max(index - 1, 0),
        ArrowUp: Math.max(index - 1, 0),
        Home: 0,
        End: dernier,
      };
      if (!Object.hasOwn(cibles, evenement.key)) return;
      evenement.preventDefault();
      selectionner(IDENTIFIANTS[cibles[evenement.key]], true);
    });

    retraduire();
    afficher();
    conteneur.replaceChildren(grille);

    const controle = {
      choisir: (id) => choisir(id),
      activer(valeur) {
        actif = Boolean(valeur);
        afficher();
      },
      retraduire,
      filtre: () => courant,
    };
    montes.set(conteneur, controle);
    return controle;
  }

  function demonter(conteneur) {
    if (!montes.has(conteneur)) return;
    montes.delete(conteneur);
    conteneur.replaceChildren();
  }

  global.SelecteurFiltres = Object.freeze({
    CLE_STOCKAGE,
    IDENTIFIANTS,
    lireChoix,
    ecrireChoix,
    monter,
    demonter,
  });
})(globalThis);
