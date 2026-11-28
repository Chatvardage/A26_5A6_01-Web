'use strict';
(function (racine) {
  const EMOJI_RGI = new RegExp('^\\p{RGI_Emoji}$', 'v');
  const PROPRIETE_EMOJI = /\p{Emoji}/u;
  const BASE_TEINTE = /^\p{Emoji_Modifier_Base}/u;
  const ZWJ = '‍';
  const PRESENTATION = '️';
  const POPULAIRES = [
    '❤️',
    '\u{1F44D}',
    '\u{1F602}',
    '\u{1F62E}',
    '\u{1F622}',
    '\u{1F64F}',
    '\u{1F525}',
    '\u{1F389}',
  ];
  const TEINTES = [
    '',
    '\u{1F3FB}',
    '\u{1F3FC}',
    '\u{1F3FD}',
    '\u{1F3FE}',
    '\u{1F3FF}',
  ];
  const PLAGES_SCAN = [
    [0xa9, 0x3299],
    [0x1f000, 0x1faff],
  ];
  const CLASSES = [
    [
      'visages',
      [
        [0x1f600, 0x1f644],
        [0x1f910, 0x1f92f],
        [0x1f970, 0x1f97f],
        [0x1fae0, 0x1fae8],
        [0x2639, 0x263a],
      ],
    ],
    [
      'gestes',
      [
        [0x1f440, 0x1f450],
        [0x1f466, 0x1f487],
        [0x1f4aa, 0x1f4aa],
        [0x1f590, 0x1f596],
        [0x1f645, 0x1f64f],
        [0x1f90c, 0x1f90f],
        [0x1f930, 0x1f93f],
        [0x1f9b0, 0x1f9bf],
        [0x1f9d0, 0x1f9df],
        [0x261d, 0x261d],
        [0x270a, 0x270d],
        [0x26f9, 0x26f9],
      ],
    ],
    [
      'nature',
      [
        [0x1f300, 0x1f3fa],
        [0x1f400, 0x1f43f],
        [0x1f980, 0x1f9af],
        [0x1f9c0, 0x1f9cf],
        [0x1fad0, 0x1fadf],
      ],
    ],
    [
      'symboles',
      [
        [0x1f493, 0x1f49f],
        [0x1f500, 0x1f53d],
      ],
    ],
    [
      'objets',
      [
        [0x231a, 0x23ff],
        [0x1f451, 0x1f465],
        [0x1f488, 0x1f4a9],
        [0x1f4ab, 0x1f5ff],
        [0x1f9e0, 0x1f9ff],
        [0x1fa70, 0x1facf],
      ],
    ],
  ];
  const ACTIVITES_GENREES =
    /^[\u{1F646}\u{1F647}\u{1F64B}\u{1F64D}\u{1F64E}\u{1F645}\u{1F481}\u{1F926}\u{1F937}\u{1F486}\u{1F487}\u{1F6B6}\u{1F3C3}\u{1F9D6}\u{1F9D7}\u{1F9D8}\u{1F3CC}\u{1F3C4}\u{1F6A3}\u{1F3CA}⛹\u{1F3CB}\u{1F6B4}\u{1F6B5}\u{1F938}\u{1F93C}\u{1F93D}\u{1F93E}\u{1F939}\u{1F9CD}\u{1F9CE}\u{1F9CF}\u{1F575}\u{1F482}\u{1F477}\u{1F46E}\u{1F935}\u{1F470}\u{1F9D9}\u{1F9DA}\u{1F9DB}\u{1F9DC}\u{1F9DD}\u{1F9DE}\u{1F9DF}\u{1F9B8}\u{1F9B9}\u{1F473}\u{1F471}\u{1F46F}\u{1F93A}\u{1F3C7}]/u;
  const PERSONNES = ['\u{1F9D1}', '\u{1F468}', '\u{1F469}'];
  const METIERS = [
    '\u{1F33E}',
    '\u{1F373}',
    '\u{1F37C}',
    '\u{1F393}',
    '\u{1F3A4}',
    '\u{1F3A8}',
    '\u{1F3EB}',
    '\u{1F3ED}',
    '\u{1F4BB}',
    '\u{1F4BC}',
    '\u{1F527}',
    '\u{1F52C}',
    '\u{1F680}',
    '\u{1F692}',
    '✈️',
    '⚕️',
    '⚖️',
    '\u{1F9AF}',
    '\u{1F9BC}',
    '\u{1F9BD}',
    '\u{1F9B0}',
    '\u{1F9B1}',
    '\u{1F9B3}',
    '\u{1F9B2}',
  ];
  const ENFANTS = [
    '\u{1F466}',
    '\u{1F467}',
    '\u{1F466}‍\u{1F466}',
    '\u{1F467}‍\u{1F466}',
    '\u{1F467}‍\u{1F467}',
  ];
  const PARENTS = [
    '\u{1F468}‍\u{1F469}',
    '\u{1F468}‍\u{1F468}',
    '\u{1F469}‍\u{1F469}',
    '\u{1F468}',
    '\u{1F469}',
  ];
  const SEQUENCES_DIVERSES = {
    visages: [
      '\u{1F62E}‍\u{1F4A8}',
      '\u{1F635}‍\u{1F4AB}',
      '\u{1F636}‍\u{1F32B}️',
    ],
    nature: [
      '\u{1F43B}‍❄️',
      '\u{1F415}‍\u{1F9BA}',
      '\u{1F408}‍⬛',
      '\u{1F426}‍⬛',
    ],
    symboles: ['❤️‍\u{1F525}', '❤️‍\u{1FA79}', '\u{1F441}️‍\u{1F5E8}️'],
    drapeaux: [
      '\u{1F3C1}',
      '\u{1F6A9}',
      '\u{1F38C}',
      '\u{1F3F4}',
      '\u{1F3F3}️',
      '\u{1F3F3}️‍\u{1F308}',
      '\u{1F3F3}️‍⚧️',
      '\u{1F3F4}‍☠️',
      '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}',
      '\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}',
      '\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}',
    ],
  };

  const ICONES_ONGLETS = {
    recents: '\u{1F550}',
    populaires: '\u2B50',
    visages: '\u{1F600}',
    gestes: '\u{1F44B}',
    nature: '\u{1F33F}',
    objets: '\u{1F4A1}',
    symboles: '\u2708\uFE0F',
    drapeaux: '\u{1F3C1}',
  };

  const estEmojiRgi = (texte) => EMOJI_RGI.test(texte);

  function emojiValide(point) {
    const brut = String.fromCodePoint(point);
    return [brut, `${brut}${PRESENTATION}`].find(estEmojiRgi);
  }

  function classe(point) {
    for (const [id, plages] of CLASSES) {
      if (plages.some(([debut, fin]) => point >= debut && point <= fin)) {
        return id;
      }
    }
    return 'symboles';
  }

  function emojisDeBase() {
    const parClasse = {
      visages: [],
      gestes: [],
      nature: [],
      objets: [],
      symboles: [],
    };
    for (const [debut, fin] of PLAGES_SCAN) {
      for (let point = debut; point <= fin; point += 1) {
        const exclu =
          (point >= 0x1f1e6 && point <= 0x1f1ff) ||
          (point >= 0x1f3fb && point <= 0x1f3ff);
        if (!exclu && PROPRIETE_EMOJI.test(String.fromCodePoint(point))) {
          parClasse[classe(point)].push(emojiValide(point));
        }
      }
    }
    return Object.fromEntries(
      Object.entries(parClasse).map(([id, liste]) => [
        id,
        liste.filter(Boolean),
      ])
    );
  }

  function drapeauxPays() {
    const drapeaux = [];
    for (let i = 0; i < 26; i += 1) {
      for (let j = 0; j < 26; j += 1) {
        const drapeau = String.fromCodePoint(0x1f1e6 + i, 0x1f1e6 + j);
        if (estEmojiRgi(drapeau)) drapeaux.push(drapeau);
      }
    }
    return drapeaux;
  }

  function touchesNumerotees() {
    return [...'0123456789#*']
      .map((c) => `${c}${PRESENTATION}⃣`)
      .concat(['\u{1F51F}']);
  }

  function personnesComposees(bases) {
    const candidats = [];
    for (const base of bases) {
      if (ACTIVITES_GENREES.test(base)) {
        const premier = String.fromCodePoint(base.codePointAt(0));
        for (const genre of ['♀️', '♂️']) {
          candidats.push(`${premier}${ZWJ}${genre}`);
        }
      }
    }
    for (const personne of PERSONNES) {
      for (const metier of METIERS)
        candidats.push(`${personne}${ZWJ}${metier}`);
    }
    for (const a of PERSONNES) {
      for (const b of PERSONNES) {
        candidats.push(`${a}${ZWJ}❤️${ZWJ}${b}`);
        candidats.push(`${a}${ZWJ}❤️${ZWJ}\u{1F48B}${ZWJ}${b}`);
      }
    }
    for (const parents of PARENTS) {
      for (const enfants of ENFANTS)
        candidats.push(`${parents}${ZWJ}${enfants}`);
    }
    return candidats.filter(estEmojiRgi);
  }

  const MODIFICATEURS = /[\u{1F3FB}-\u{1F3FF}]/gu;

  function sansTeinte(emoji) {
    const neutre = emoji.replace(MODIFICATEURS, '');
    const premier = String.fromCodePoint(neutre.codePointAt(0));
    const presentation = `${premier}${PRESENTATION}${neutre.slice(premier.length)}`;
    return [neutre, presentation].find(estEmojiRgi) ?? emoji;
  }

  function appliquerTeinte(emoji, teinte) {
    const neutre = sansTeinte(emoji);
    const modificateur = TEINTES[teinte] ?? '';
    if (!modificateur || !BASE_TEINTE.test(neutre)) return neutre;
    const premier = String.fromCodePoint(neutre.codePointAt(0));
    let reste = neutre.slice(premier.length);
    if (reste.startsWith(PRESENTATION)) reste = reste.slice(1);
    const teinte_ = `${premier}${modificateur}${reste}`;
    return estEmojiRgi(teinte_) ? teinte_ : neutre;
  }

  let catalogue = null;

  function construire() {
    if (catalogue) return catalogue;
    const base = emojisDeBase();
    const dejaVus = new Set(POPULAIRES);
    const unique = (liste) =>
      liste.filter((emoji) => {
        if (dejaVus.has(emoji)) return false;
        dejaVus.add(emoji);
        return true;
      });
    const diverses = (id) => SEQUENCES_DIVERSES[id].filter(estEmojiRgi);
    catalogue = [
      { id: 'populaires', emojis: [...POPULAIRES] },
      {
        id: 'visages',
        emojis: unique([...base.visages, ...diverses('visages')]),
      },
      {
        id: 'gestes',
        emojis: unique([...base.gestes, ...personnesComposees(base.gestes)]),
      },
      { id: 'nature', emojis: unique([...base.nature, ...diverses('nature')]) },
      { id: 'objets', emojis: unique(base.objets) },
      {
        id: 'symboles',
        emojis: unique([
          ...base.symboles,
          ...touchesNumerotees(),
          ...diverses('symboles'),
        ]),
      },
      {
        id: 'drapeaux',
        emojis: unique([...diverses('drapeaux'), ...drapeauxPays()]),
      },
    ];
    return catalogue;
  }

  function ajouterRecent(recents, emoji, maximum = 16) {
    return [emoji, ...(recents ?? []).filter((item) => item !== emoji)].slice(
      0,
      maximum
    );
  }

  racine.CatalogueEmojis = Object.freeze({
    POPULAIRES,
    TEINTES,
    ICONES_ONGLETS,
    construire,
    ajouterRecent,
    appliquerTeinte,
  });
})(globalThis);
