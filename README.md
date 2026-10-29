# Chatvardage – Site de téléchargement

Site web officiel pour télécharger les dernières versions de **Chatvardage** sur desktop et mobile.
Il détecte l'appareil du visiteur, met en avant le build adapté et affiche, pour chaque plateforme,
la version, la date de publication et les instructions d'installation.

🌐 **Site en production :** https://chatvardage.xyz

---

## Fonctionnalités

- Présentation de Chatvardage et des plateformes prises en charge
- Détection automatique de l'OS et bouton de téléchargement recommandé
- Une carte par plateforme : version, date, architecture, taille, version minimale de l'OS
- Instructions d'installation et restrictions propres à chaque plateforme (Android, iOS, Windows, macOS, Linux)
- Badge « Bientôt disponible » pour les builds pas encore publiés
- Interface responsive (mobile-first) et accessible (WCAG 2.1 AA)

## Plateformes prises en charge

| Plateforme | Canal de distribution                  | Statut                                             |
| ---------- | -------------------------------------- | -------------------------------------------------- |
| Android    | APK direct hébergé sur le serveur OVH  | Bientôt disponible (TODO : publier le premier APK) |
| Windows    | Installateur `.exe` sur le serveur OVH | Bientôt disponible                                 |
| macOS      | Image disque `.dmg` sur le serveur OVH | Bientôt disponible                                 |
| Linux      | `AppImage` sur le serveur OVH          | Bientôt disponible                                 |
| iOS        | App Store / TestFlight                 | Bientôt disponible                                 |

> Le statut réel de chaque build est défini dans `public/releases.json`.

---

## Stack technique

- [React](https://react.dev/) + TypeScript
- [Vite](https://vitejs.dev/)
- Style : CSS pur avec variables (mêmes tokens que le frontend Electron, voir `src/styles/tokens.css`)
- Tests : [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/)
- Hébergement : serveur OVH (SSH + nginx, HTTPS Let's Encrypt), domaine `chatvardage.xyz`
- Distribution des builds : même serveur, sous `/downloads/` (jamais dans le dépôt)

## Prérequis

- Node.js ≥ 20
- npm

## Démarrage rapide

```bash
git clone git@github.com:Chatvardage/A26_5A6_01-Web.git
cd A26_5A6_01-Web
npm install
npm run dev
```

Le site est alors accessible sur http://localhost:5173.

## Scripts disponibles

| Commande               | Description                                                             |
| ---------------------- | ----------------------------------------------------------------------- |
| `npm run dev`          | Lance le serveur de développement                                       |
| `npm run build`        | Génère la version de production dans `dist/`                            |
| `npm run preview`      | Sert localement le build de production                                  |
| `npm run lint`         | Vérifie le code avec ESLint                                             |
| `npm run format:check` | Vérifie le format avec Prettier                                         |
| `npm run typecheck`    | Vérifie les types TypeScript                                            |
| `npm run release:add`  | Met à jour `public/releases.json` (voir [RELEASING.md](./RELEASING.md)) |
| `npm test`             | Lance les tests                                                         |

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
├── config/                  # allowed-hosts.json : hôtes autorisés pour les liens
├── deploy/                  # Configuration nginx du serveur OVH
├── SECURITY.md              # Mesures de sécurité et durcissement du serveur
├── scripts/                 # ajouter-release.mjs : mise à jour du manifeste
├── tests/
├── AGENTS.md                # Consignes pour les agents de code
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

| Champ          | Obligatoire    | Description                                      |
| -------------- | -------------- | ------------------------------------------------ |
| `platform`     | oui            | `windows`, `macos`, `linux`, `android`, `ios`    |
| `status`       | oui            | `available` ou `coming_soon`                     |
| `version`      | si `available` | Numéro de version (SemVer)                       |
| `releaseDate`  | si `available` | Date ISO 8601                                    |
| `url`          | si `available` | Fichier direct, lien de store ou lien TestFlight |
| `fileName`     | fichier direct | Nom du fichier téléchargé                        |
| `fileSize`     | fichier direct | Taille en octets                                 |
| `checksum`     | fichier direct | Empreinte SHA-256                                |
| `architecture` | non            | `x64`, `arm64`, `universal`…                     |
| `minOsVersion` | non            | Version minimale de l'OS                         |
| `installSteps` | si `available` | Étapes d'installation                            |
| `restrictions` | non            | Avertissements et limitations                    |

---

## Publier une nouvelle version

La procédure complète (téléversement des builds, calcul des checksums, mise à jour du manifeste,
déploiement, vérifications) est décrite dans **[RELEASING.md](./RELEASING.md)**.

En résumé :

1. Téléverser le build sur le serveur OVH (`/var/www/chatvardage/downloads/<plateforme>/`).
2. Mettre à jour l'entrée de la plateforme dans `public/releases.json` (`npm run release:add` ou workflow _Mise à jour du manifeste_).
3. Ouvrir une pull request vers `develop` ; une fois `develop` fusionné dans `main`, le site est redéployé automatiquement.
4. Vérifier le téléchargement sur un appareil réel.

## Déploiement

Le site est déployé automatiquement sur le serveur OVH à chaque push sur `main` (workflow `.github/workflows/deploy.yml`, `rsync` par SSH vers `/var/www/chatvardage/site/`). Les pull requests passent par le CI (`.github/workflows/ci.yml`) mais n'ont pas d'aperçu.

nginx sert le site en HTTPS (certificat Let's Encrypt) pour `chatvardage.xyz` ; la configuration est dans [`deploy/nginx.conf`](./deploy/nginx.conf). La mise en place du serveur et la liste des secrets GitHub sont dans [RELEASING.md](./RELEASING.md).

## Guide pour les testeurs

Le [guide de la BETA](./doc/guide-beta.md) explique, pour une personne non programmeuse, comment installer Chatvardage, créer un compte, échanger des messages et signaler un problème.

## Design

Le visuel reprend celui de l'application mobile et du frontend Chatvardage :

- App mobile : https://github.com/Chatvardage/A26_5A6_01-Mobile
- Frontend desktop : https://github.com/Chatvardage/A26_5A6_01-Frontend

Les design tokens (couleurs, typographie, espacements, rayons, ombres) sont centralisés dans `src/styles/tokens.css`, repris de `Colors` (Mobile) et des variables CSS du Frontend, avec les thèmes sombre (par défaut) et clair (`prefers-color-scheme`).
Toute modification doit rester cohérente avec ces deux projets.

## Contribuer

1. Créer une branche depuis `develop` : `feat/…`, `fix/…`, `release/…`
2. Vérifier que `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` et `npm run build` passent. Voir [AGENTS.md](./AGENTS.md).
3. Ouvrir une pull request avec une description et des captures (mobile et desktop) si l'interface change.

## Licence

ISC (comme le Frontend). TODO : confirmer avec l'équipe.
