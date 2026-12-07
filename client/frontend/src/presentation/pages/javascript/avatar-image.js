'use strict';

(() => {
  const tailleMaxFichier = 10 * 1024 * 1024;
  const tailleImage = 256;

  async function redimensionner(fichier) {
    if (fichier.size > tailleMaxFichier) throw new Error('AVATAR_TROP_GRAND');
    const bitmap = await createImageBitmap(fichier);
    const canvas = document.createElement('canvas');
    canvas.width = tailleImage;
    canvas.height = tailleImage;
    try {
      const cote = Math.min(bitmap.width, bitmap.height);
      const contexte = canvas.getContext('2d');
      contexte.imageSmoothingQuality = 'high';
      contexte.drawImage(
        bitmap,
        (bitmap.width - cote) / 2,
        (bitmap.height - cote) / 2,
        cote,
        cote,
        0,
        0,
        tailleImage,
        tailleImage
      );
    } finally {
      bitmap.close();
    }
    for (const qualite of [0.85, 0.7, 0.5, 0.35]) {
      const donnees = canvas.toDataURL('image/webp', qualite);
      if (donnees.length <= 88_000) return donnees;
    }
    throw new Error('AVATAR_TROP_GRAND');
  }

  window.AvatarImage = { tailleMaxFichier, redimensionner };
})();
