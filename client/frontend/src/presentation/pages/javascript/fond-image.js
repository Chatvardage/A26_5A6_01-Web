'use strict';

(function (global) {
  const TAILLE_MAX_FICHIER = 20 * 1024 * 1024;
  const TAILLE_MAX_OCTETS = 1_048_576;
  const DIMENSION_MAX = 1600;
  const DIMENSIONS = [DIMENSION_MAX, 1280, 1024, 800];
  const PIXELS_MAX = 40_000_000;
  const OCTETS_ENTETE = 1_048_576;
  const QUALITES = [0.82, 0.7, 0.55, 0.4];
  const FORMAT_FOND =
    /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

  function octetsDeLUrl(url) {
    const base64 = url.slice(url.indexOf(',') + 1);
    const remplissage = base64.endsWith('==')
      ? 2
      : base64.endsWith('=')
        ? 1
        : 0;
    return (base64.length * 3) / 4 - remplissage;
  }

  function urlFondSure(fond) {
    return typeof fond === 'string' && FORMAT_FOND.test(fond) ? fond : null;
  }

  const SIGNATURE_PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

  function dimensionsPng(o) {
    if (o.length < 24 || SIGNATURE_PNG.some((octet, i) => o[i] !== octet)) {
      return null;
    }
    const lire = (debut) =>
      ((o[debut] << 24) |
        (o[debut + 1] << 16) |
        (o[debut + 2] << 8) |
        o[debut + 3]) >>>
      0;
    return { largeur: lire(16), hauteur: lire(20) };
  }

  function dimensionsJpeg(o) {
    let position = 2;
    while (position + 8 < o.length && o[position] === 0xff) {
      const marqueur = o[position + 1];
      if (marqueur === 0xff) {
        position += 1;
        continue;
      }
      if (
        marqueur >= 0xc0 &&
        marqueur <= 0xcf &&
        ![0xc4, 0xc8, 0xcc].includes(marqueur)
      ) {
        return {
          hauteur: (o[position + 5] << 8) | o[position + 6],
          largeur: (o[position + 7] << 8) | o[position + 8],
        };
      }
      position += 2 + ((o[position + 2] << 8) | o[position + 3]);
    }
    return null;
  }

  function dimensionsWebp(o) {
    if (o.length < 30) return null;
    const type = String.fromCharCode(o[12], o[13], o[14], o[15]);
    if (type === 'VP8 ') {
      return {
        largeur: (o[26] | (o[27] << 8)) & 0x3fff,
        hauteur: (o[28] | (o[29] << 8)) & 0x3fff,
      };
    }
    if (type === 'VP8L') {
      return {
        largeur: 1 + (((o[22] & 0x3f) << 8) | o[21]),
        hauteur:
          1 + (((o[24] & 0x0f) << 10) | (o[23] << 2) | ((o[22] & 0xc0) >> 6)),
      };
    }
    if (type === 'VP8X') {
      return {
        largeur: 1 + (o[24] | (o[25] << 8) | (o[26] << 16)),
        hauteur: 1 + (o[27] | (o[28] << 8) | (o[29] << 16)),
      };
    }
    return null;
  }

  function dimensionsDeLEntete(octets) {
    if (octets[0] === 0x89) return dimensionsPng(octets);
    if (octets[0] === 0xff && octets[1] === 0xd8) return dimensionsJpeg(octets);
    if (octets[0] === 0x52 && octets[8] === 0x57) return dimensionsWebp(octets);
    return null;
  }

  async function decoder(fichier) {
    const entete = new Uint8Array(
      await fichier.slice(0, OCTETS_ENTETE).arrayBuffer()
    );
    const dimensions = dimensionsDeLEntete(entete);
    if (dimensions && dimensions.largeur * dimensions.hauteur > PIXELS_MAX) {
      throw new Error('FOND_TROP_GRAND');
    }
    if (!dimensions) throw new Error('FOND_INVALIDE');
    const grand = Math.max(dimensions.largeur, dimensions.hauteur);
    if (grand <= DIMENSION_MAX) return global.createImageBitmap(fichier);
    return global.createImageBitmap(fichier, {
      ...(dimensions.largeur >= dimensions.hauteur
        ? { resizeWidth: DIMENSION_MAX }
        : { resizeHeight: DIMENSION_MAX }),
      resizeQuality: 'high',
    });
  }

  async function preparer(fichier) {
    if (!fichier || fichier.size > TAILLE_MAX_FICHIER) {
      throw new Error('FOND_TROP_GRAND');
    }
    let bitmap;
    try {
      bitmap = await decoder(fichier);
    } catch (erreur) {
      throw erreur?.message === 'FOND_TROP_GRAND'
        ? erreur
        : new Error('FOND_INVALIDE');
    }
    try {
      for (const dimension of DIMENSIONS) {
        const echelle = Math.min(
          1,
          dimension / Math.max(bitmap.width, bitmap.height)
        );
        const canvas = global.document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(bitmap.width * echelle));
        canvas.height = Math.max(1, Math.round(bitmap.height * echelle));
        const contexte = canvas.getContext('2d');
        if (!contexte) throw new Error('FOND_INVALIDE');
        contexte.imageSmoothingQuality = 'high';
        contexte.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        for (const qualite of QUALITES) {
          const donnees = canvas.toDataURL('image/webp', qualite);
          if (
            urlFondSure(donnees) &&
            octetsDeLUrl(donnees) <= TAILLE_MAX_OCTETS
          ) {
            return donnees;
          }
        }
      }
    } finally {
      bitmap.close();
    }
    throw new Error('FOND_TROP_GRAND');
  }

  global.FondImage = Object.freeze({
    TAILLE_MAX_FICHIER,
    TAILLE_MAX_OCTETS,
    urlFondSure,
    octetsDeLUrl,
    dimensionsDeLEntete,
    preparer,
  });
})(globalThis);
