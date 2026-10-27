# Chatvardage – Site de téléchargement

Site web officiel pour télécharger les dernières versions de **Chatvardage** sur desktop et mobile.
Il détecte l'appareil du visiteur, met en avant le build adapté et affiche, pour chaque plateforme,
la version, la date de publication et les instructions d'installation.

🌐 **Site en production :** https://[DOMAINE À COMPLÉTER]

---

## Fonctionnalités

- Présentation de Chatvardage et des plateformes prises en charge
- Détection automatique de l'OS et bouton de téléchargement recommandé
- Une carte par plateforme : version, date, architecture, taille, version minimale de l'OS
- Instructions d'installation et restrictions propres à chaque plateforme (Android, iOS, Windows, macOS, Linux)
- Badge « Bientôt disponible » pour les builds pas encore publiés
- Interface responsive (mobile-first) et accessible (WCAG 2.1 AA)

## Plateformes prises en charge

| Plateforme | Canal de distribution | Statut |
|------------|-----------------------|--------|
| Windows    | [ex. GitHub Releases – .exe / .msi] | TODO |
| macOS      | [ex. GitHub Releases – .dmg]        | TODO |
| Linux      | [ex. AppImage / .deb]               | TODO |
| Android    | [ex. APK direct / Google Play]      | TODO |
| iOS        | [ex. App Store / TestFlight]        | TODO |

> Le statut réel de chaque build est défini dans `public/releases.json`.

---

## Stack technique

- [React](https://react.dev/) + TypeScript
- [Vite](https://vitejs.dev/)
- Style : [même système que le frontend Chatvardage, ex. Tailwind CSS]
- Tests : [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/)
- Hébergement : [à compléter, ex. Vercel / Netlify / Cloudflare Pages]
- Distribution des builds : [à compléter, ex. GitHub Releases / S3 + CDN]

## Prérequis

- Node.js ≥ 20
- npm (ou pnpm / yarn, à harmoniser avec les autres dépôts)

## Démarrage rapide

```bash
git clone [URL DU DÉPÔT]
cd chatvardage-download
npm install
npm run dev
```

Le site est alors accessible sur http://localhost:5173.

## Scripts disponibles

| Commande            | Description                                    |
|---------------------|------------------------------------------------|
| `npm run dev`       | Lance le serveur de développement              |
| `npm run build`     | Génère la version de production dans `dist/`   |
| `npm run preview`   | Sert localement le build de production         |
| `npm run lint`      | Vérifie le code avec ESLint                    |
| `npm run typecheck` | Vérifie les types TypeScript                   |
| `npm test`          | Lance les tests                                |

---

## Structure du projet

```
.
├── public/
│   ├── releases.json        # Source unique des versions et liens de téléchargement
│   └── icons/               # Logo, favicon, icônes des plateformes
├── src/
│   ├── components/          # Composants UI (Hero, PlatformCard, InstallSteps, Badge…)
│   ├── hooks/               # useReleases, useDetectedPlatform…
│   ├── lib/                 # Détection d'OS, formatage des dates et tailles
│   ├── styles/              # Design tokens et styles globaux (repris de l'app)
│   ├── types/               # Types TypeScript (Release, Platform…)
│   ├── App.tsx
│   └── main.tsx
├── tests/
├── AGENT.md                 # Consignes pour les agents de code
├── RELEASING.md             # Procédure de publication des builds
└── README.md
```

## Le manifeste `releases.json`

Toutes les versions et tous les liens viennent de ce fichier. **Aucune URL ni aucun numéro de version
ne doit être codé en dur dans les composants.**

```json
{
  "updatedAt": "2026-10-27T00:00:00Z",
  "platforms": [
    {
      "platform": "android",
      "status": "available",
      "version": "1.4.2",
      "releaseDate": "2026-10-20",
      "url": "https://[CDN]/chatvardage-1.4.2.apk",
      "fileName": "chatvardage-1.4.2.apk",
      "fileSize": 48234567,
      "checksum": "sha256:…",
      "architecture": "universal",
      "minOsVersion": "Android 9",
      "installSteps": [
        "Télécharger le fichier APK.",
        "Autoriser l'installation depuis des sources inconnues si Android le demande.",
        "Ouvrir le fichier et confirmer l'installation."
      ],
      "restrictions": [
        "Play Protect peut afficher un avertissement pour les APK installés hors du Play Store."
      ]
    },
    {
      "platform": "ios",
      "status": "coming_soon"
    }
  ]
}
```

| Champ          | Obligatoire           | Description                                        |
|----------------|-----------------------|----------------------------------------------------|
| `platform`     | oui                   | `windows`, `macos`, `linux`, `android`, `ios`      |
| `status`       | oui                   | `available` ou `coming_soon`                       |
| `version`      | si `available`        | Numéro de version (SemVer)                         |
| `releaseDate`  | si `available`        | Date ISO 8601                                      |
| `url`          | si `available`        | Fichier direct, lien de store ou lien TestFlight   |
| `fileName`     | fichier direct        | Nom du fichier téléchargé                          |
| `fileSize`     | fichier direct        | Taille en octets                                   |
| `checksum`     | fichier direct        | Empreinte SHA-256                                  |
| `architecture` | non                   | `x64`, `arm64`, `universal`…                       |
| `minOsVersion` | non                   | Version minimale de l'OS                           |
| `installSteps` | si `available`        | Étapes d'installation                              |
| `restrictions` | non                   | Avertissements et limitations                      |

---

## Publier une nouvelle version

La procédure complète (téléversement des builds, calcul des checksums, mise à jour du manifeste,
déploiement, vérifications) est décrite dans **[RELEASING.md](./RELEASING.md)**.

En résumé :

1. Téléverser le build sur [canal de distribution].
2. Mettre à jour l'entrée de la plateforme dans `public/releases.json`.
3. Ouvrir une pull request ; une fois fusionnée, le site est redéployé automatiquement.
4. Vérifier le téléchargement sur un appareil réel.

## Déploiement

Le site est déployé automatiquement sur [hébergeur] à chaque push sur `main`.
Les pull requests génèrent un aperçu (preview) quand l'hébergeur le permet.
Le HTTPS est géré par [hébergeur] pour le domaine `[DOMAINE]`.

## Design

Le visuel reprend celui de l'application mobile et du frontend Chatvardage :

- App mobile : [lien vers le dépôt mobile]
- Frontend web : [lien vers le dépôt frontend]

Les design tokens (couleurs, typographie, espacements) sont centralisés dans `src/styles/`.
Toute modification doit rester cohérente avec ces deux projets.

## Contribuer

1. Créer une branche depuis `main` : `feat/…`, `fix/…`, `release/…`
2. Vérifier que `npm run lint`, `npm run typecheck` et `npm test` passent.
3. Ouvrir une pull request avec une description et des captures (mobile et desktop) si l'interface change.

## Licence

[À compléter]
