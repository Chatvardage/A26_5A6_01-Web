'use strict';

(function (global) {
  const ERR_FILTRE_INDISPONIBLE = 'ERR_FILTRE_INDISPONIBLE';
  const LISSAGE = 0.5;
  const SAUT_MAX = 0.6;
  const PAUSE_MAX_MS = 500;

  const REPERES = Object.freeze({
    sommet: 10,
    menton: 152,
    oeilDroit: 33,
    oeilGauche: 263,
    nez: 1,
    sousNez: 2,
    levreHaut: 13,
    levreBas: 14,
    joueDroite: 234,
    joueGauche: 454,
  });

  const CATALOGUE = Object.freeze({
    'oreilles-chien': [
      {
        image: 'oreilles-chien',
        ancre: 'sommet',
        largeur: 1.6,
        point: [0.5, 0.75],
        decalage: [0, -0.05],
      },
      {
        image: 'chien-nez',
        ancre: 'nez',
        largeur: 0.38,
        point: [0.5, 0.5],
        decalage: [0, 0],
      },
      {
        image: 'chien-langue',
        ancre: 'levreBas',
        largeur: 0.26,
        point: [0.5, 0.08],
        decalage: [0, 0],
      },
    ],
    'oreilles-chat': [
      {
        image: 'oreilles-chat',
        ancre: 'sommet',
        largeur: 1.4,
        point: [0.5, 0.85],
        decalage: [0, -0.05],
      },
    ],
    'haut-de-forme': [
      {
        image: 'haut-de-forme',
        ancre: 'sommet',
        largeur: 1.25,
        point: [0.5, 0.92],
        decalage: [0, 0.05],
      },
    ],
    'chapeau-fete': [
      {
        image: 'chapeau-fete',
        ancre: 'sommet',
        largeur: 0.6,
        point: [0.5, 0.95],
        decalage: [0.1, 0.02],
      },
    ],
    couronne: [
      {
        image: 'couronne',
        ancre: 'sommet',
        largeur: 0.95,
        point: [0.5, 0.92],
        decalage: [0, 0.03],
      },
    ],
    'lunettes-soleil': [
      {
        image: 'lunettes-soleil',
        ancre: 'yeux',
        largeur: 1.15,
        point: [0.5, 0.3],
        decalage: [0, 0],
      },
    ],
    'lunettes-rondes': [
      {
        image: 'lunettes-rondes',
        ancre: 'yeux',
        largeur: 1.1,
        point: [0.5, 0.5],
        decalage: [0, 0],
      },
    ],
    moustache: [
      {
        image: 'moustache',
        ancre: 'moustache',
        largeur: 0.6,
        point: [0.5, 0.35],
        decalage: [0, 0],
      },
    ],
    'nez-clown': [
      {
        image: 'nez-clown',
        ancre: 'nez',
        largeur: 0.32,
        point: [0.5, 0.5],
        decalage: [0, 0],
      },
    ],
  });

  function enPixels(repere, largeurImage, hauteurImage) {
    return { x: repere.x * largeurImage, y: repere.y * hauteurImage };
  }

  function milieu(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  function distance(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function pointsDuVisage(visage, largeurImage, hauteurImage) {
    const p = (nom) =>
      enPixels(visage[REPERES[nom]], largeurImage, hauteurImage);
    const yeux = milieu(p('oeilDroit'), p('oeilGauche'));
    return {
      sommet: p('sommet'),
      nez: p('nez'),
      levreBas: p('levreBas'),
      yeux,
      moustache: milieu(p('sousNez'), p('levreHaut')),
      angle: Math.atan2(
        p('oeilGauche').y - p('oeilDroit').y,
        p('oeilGauche').x - p('oeilDroit').x
      ),
      largeurVisage: distance(p('joueDroite'), p('joueGauche')),
    };
  }

  function visageComplet(visage) {
    return (
      Array.isArray(visage) &&
      Object.values(REPERES).every(
        (indice) =>
          Number.isFinite(visage[indice]?.x) &&
          Number.isFinite(visage[indice]?.y)
      )
    );
  }

  function placer(partie, points, ratioImage) {
    const largeur = partie.largeur * points.largeurVisage;
    const hauteur = largeur * ratioImage;
    const [dx, dy] = partie.decalage.map((v) => v * points.largeurVisage);
    const cos = Math.cos(points.angle);
    const sin = Math.sin(points.angle);
    const ancre = points[partie.ancre];
    return {
      x: ancre.x + dx * cos - dy * sin,
      y: ancre.y + dx * sin + dy * cos,
      largeur,
      hauteur,
      angle: points.angle,
      pointX: partie.point[0],
      pointY: partie.point[1],
    };
  }

  function lisser(precedent, courant, horodatage) {
    if (
      !precedent ||
      horodatage - precedent.horodatage > PAUSE_MAX_MS ||
      Math.hypot(courant.x - precedent.x, courant.y - precedent.y) >
        SAUT_MAX * courant.largeur
    ) {
      return { ...courant, horodatage };
    }
    const m = (a, b) => a + (b - a) * LISSAGE;
    return {
      ...courant,
      x: m(precedent.x, courant.x),
      y: m(precedent.y, courant.y),
      largeur: m(precedent.largeur, courant.largeur),
      hauteur: m(precedent.hauteur, courant.hauteur),
      angle: m(precedent.angle, courant.angle),
      horodatage,
    };
  }

  function dessinerPlacement(ctx, image, placement) {
    ctx.save();
    ctx.translate(placement.x, placement.y);
    ctx.rotate(placement.angle);
    ctx.drawImage(
      image,
      -placement.pointX * placement.largeur,
      -placement.pointY * placement.hauteur,
      placement.largeur,
      placement.hauteur
    );
    ctx.restore();
  }

  function nouvelleImage() {
    return new global.Image();
  }

  function cheminImage(nom, base) {
    return new URL(`../../../assets/filtres/${nom}.svg`, base).href;
  }

  function imagePrete(image) {
    return Boolean(
      image?.complete && image.naturalWidth && image.naturalHeight
    );
  }

  function activerAccessoires({ moteur, detection, base, creerImage }) {
    const images = new Map();
    const etats = new Map();
    let detecteur = null;
    let echec = false;
    let demarrage = null;

    const echouees = new Set();

    function image(nom) {
      if (!images.has(nom)) {
        const element = creerImage();
        element.onerror = () => echouees.add(nom);
        element.src = cheminImage(nom, base);
        images.set(nom, element);
      }
      return images.get(nom);
    }

    function verifierRessources(parties) {
      if (echec) {
        echec = false;
        demarrage = null;
        throw new Error(ERR_FILTRE_INDISPONIBLE);
      }
      const manquantes = parties.filter((partie) => echouees.has(partie.image));
      if (manquantes.length === 0) return;
      manquantes.forEach((partie) => {
        echouees.delete(partie.image);
        images.delete(partie.image);
      });
      throw new Error(ERR_FILTRE_INDISPONIBLE);
    }

    function demarrerDetection() {
      if (!demarrage) {
        demarrage = Promise.resolve()
          .then(() => detection.creerDetecteurVisage())
          .then(
            (cree) => {
              detecteur = cree;
            },
            () => {
              echec = true;
            }
          );
      }
      return demarrage;
    }

    function creerRendu(id) {
      const parties = CATALOGUE[id];
      return function rendu({ ctx, source, largeur, hauteur, horodatage }) {
        ctx.drawImage(source, 0, 0, largeur, hauteur);
        verifierRessources(parties);
        parties.forEach((partie) => image(partie.image));
        if (!detecteur) {
          void demarrerDetection();
          return;
        }
        detecteur
          .detecter(ctx.canvas, horodatage)
          .filter(visageComplet)
          .forEach((visage, indiceVisage) => {
            const points = pointsDuVisage(visage, largeur, hauteur);
            parties.forEach((partie, indicePartie) => {
              const element = image(partie.image);
              if (!imagePrete(element)) return;
              const cle = `${id}:${indiceVisage}:${indicePartie}`;
              const placement = lisser(
                etats.get(cle),
                placer(
                  partie,
                  points,
                  element.naturalHeight / element.naturalWidth
                ),
                horodatage
              );
              etats.set(cle, placement);
              dessinerPlacement(ctx, element, placement);
            });
          });
      };
    }

    const enregistres = Object.keys(CATALOGUE).filter((id) =>
      moteur.enregistrerFiltre(id, creerRendu(id))
    );

    return {
      enregistres,
      demarrerDetection,
      fermer() {
        detecteur?.fermer();
      },
    };
  }

  global.Accessoires = Object.freeze({
    ERR_FILTRE_INDISPONIBLE,
    REPERES,
    CATALOGUE,
    pointsDuVisage,
    visageComplet,
    placer,
    lisser,
    dessinerPlacement,
    cheminImage,
    nouvelleImage,
    activerAccessoires,
  });

  if (global.PipelineFiltres && global.DetectionVisage && global.document) {
    activerAccessoires({
      moteur: global.PipelineFiltres,
      detection: global.DetectionVisage,
      base: global.location.href,
      creerImage: nouvelleImage,
    });
  }
})(globalThis);
