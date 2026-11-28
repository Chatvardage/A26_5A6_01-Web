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
- Bouton désactivé « Bientôt disponible » pour les builds pas encore publiés
- Interface responsive (mobile-first) et accessible (WCAG 2.1 AA)

## Plateformes prises en charge

| Plateforme | Canal de distribution                                        |
| ---------- | ------------------------------------------------------------ |
| Android    | APK direct sur le serveur OVH                                |
| Windows    | Installateur `.exe` x64 sur le serveur OVH                   |
| macOS      | Image disque `.dmg` arm64 (Apple Silicon) sur le serveur OVH |
| Linux      | `AppImage` x64 sur le serveur OVH                            |
| iOS        | App Store / TestFlight, bientôt disponible                   |

Les versions, les dates et la disponibilité figurent dans le [manifeste de téléchargement](public/releases.json). Le [guide d’utilisation](https://chatvardage.xyz/guide-beta.html) présente les instructions d’installation. La procédure de publication est décrite dans [RELEASING.md](./RELEASING.md).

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

| Commande                | Description                                                             |
| ----------------------- | ----------------------------------------------------------------------- |
| `npm run dev`           | Lance le serveur de développement                                       |
| `npm run build`         | Génère la version de production dans `dist/`                            |
| `npm run preview`       | Sert localement le build de production                                  |
| `npm run lint`          | Vérifie le code avec ESLint                                             |
| `npm run format:check`  | Vérifie le format avec Prettier                                         |
| `npm run typecheck`     | Vérifie les types TypeScript                                            |
| `npm run release:add`   | Met à jour `public/releases.json` (voir [RELEASING.md](./RELEASING.md)) |
| `npm test`              | Lance les tests                                                         |
| `npm run test:coverage` | Tests avec couverture, seuil de 100 %                                   |

---

## Structure du projet

```
.
├── demo/                    # releases.demo.json : données fictives, mode démo (dev seulement)
├── doc/                     # guide-beta.md : guide pour les testeurs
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
├── deploy/                  # Configuration nginx du serveur OVH (voir RELEASING.md)
├── SECURITY.md              # Mesures de sécurité et durcissement du serveur
├── scripts/                 # ajouter-release.mjs : mise à jour du manifeste
├── tests/
├── AGENTS.md                # Consignes pour les agents de code
├── RELEASING.md             # Procédure de publication des builds
└── README.md
```

## Mode démo (développement)

`npm run dev`, puis ouvrir http://localhost:5173/?demo : le site charge `demo/releases.demo.json` (Android 1.0.2 et Windows 2.1.0 « disponibles », valeurs fictives, bandeau d'avertissement, clics de téléchargement bloqués). Ce mode n'existe pas dans le build de production et le fichier de démo n'est jamais déployé.

## Le manifeste `releases.json`

Toutes les versions et tous les liens viennent de ce fichier. Un fichier hébergé sur `chatvardage.xyz` doit avoir l'extension de sa plateforme (`.apk`, `.exe`, `.dmg`, `.AppImage`, `.deb`) : voir `config/allowed-hosts.json` et [RELEASING.md](./RELEASING.md). **Aucune URL ni aucun numéro de version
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

| Champ           | Obligatoire            | Description                                                                                                                                       |
| --------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `platform`      | oui                    | `windows`, `macos`, `linux`, `android`, `ios`                                                                                                     |
| `status`        | oui                    | `available` ou `coming_soon`                                                                                                                      |
| `version`       | si `available`         | Numéro de version (SemVer)                                                                                                                        |
| `releaseDate`   | si `available`         | Date ISO 8601                                                                                                                                     |
| `url`           | si `available`         | Fichier direct, lien de store ou lien TestFlight                                                                                                  |
| `fileName`      | fichier direct         | Nom du fichier téléchargé                                                                                                                         |
| `fileSize`      | fichier direct         | Taille en octets                                                                                                                                  |
| `checksum`      | fichier direct         | Empreinte SHA-256                                                                                                                                 |
| `architecture`  | non                    | `x64`, `arm64`, `universal`…                                                                                                                      |
| `minOsVersion`  | non                    | Version minimale de l'OS                                                                                                                          |
| `installSteps`  | si `available`         | Étapes d'installation                                                                                                                             |
| `installFormat` | géré par `release:add` | Format des instructions (`apk`, `exe`, `dmg`, `appimage`, `deb`, `testflight`, `appstore`, `playstore`) : sert à détecter un changement de format |
| `restrictions`  | non                    | Avertissements et limitations                                                                                                                     |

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

**État actuel (2026-10-28)** : le site est en ligne sur https://chatvardage.xyz (serveur OVH, nginx, certificat Let's Encrypt renouvelé automatiquement, redirection HTTP vers HTTPS, en-têtes de sécurité). Le DNS est dans la zone Cloudflare, en « DNS only ». Le déploiement se fait pour l'instant à la main (`npm run build` puis `rsync`, voir [RELEASING.md](./RELEASING.md)).

**Prévu** : déploiement automatique à chaque push sur `main` (workflow `.github/workflows/deploy.yml`, `rsync` par SSH vers `/var/www/chatvardage/site/`). Il n'est pas actif tant que les secrets GitHub `OVH_SSH_*` ne sont pas créés. Les pull requests passent par le CI (`.github/workflows/ci.yml`) mais n'ont pas d'aperçu.

**Dev** : chaque push sur `develop` publie le site sur https://dev.chatvardage.xyz (job `dev` de `deploy.yml`). Le job tourne sur le runner `chatvardage-dev` du VPS de dev, qui copie le build dans `/var/www/chatvardage-dev/site/`. Sur ce VPS, nginx écoute seulement sur `127.0.0.1:3081` ([`deploy/nginx-dev.conf`](./deploy/nginx-dev.conf)) et le tunnel Cloudflare publie le site en HTTPS. Ses en-têtes sont dans [`deploy/nginx-dev-headers.conf`](./deploy/nginx-dev-headers.conf). Ce sont ceux de [`deploy/nginx-security-headers-http.conf`](./deploy/nginx-security-headers-http.conf), plus `X-Robots-Tag: noindex, nofollow` pour que le site de dev ne soit pas indexé. Le manifeste (`/releases.json`) et les builds (`/downloads/`) de l'édition dev sont servis depuis `/var/www/chatvardage-dev/releases.json` et `/var/www/chatvardage-dev/downloads/`, **hors** de `site/` : le déploiement du site les laisse intacts. Ils pointent vers `https://dev.chatvardage.xyz/downloads/…`, autorisé dans [`config/allowed-hosts.json`](./config/allowed-hosts.json) avec les mêmes règles d'extension que `chatvardage.xyz` (voir « Édition dev » dans [RELEASING.md](./RELEASING.md)). Installation sur le VPS de dev :

```bash
sudo install -m 644 deploy/nginx-dev-headers.conf /etc/nginx/snippets/chatvardage-dev-headers.conf
sudo install -m 644 deploy/nginx-dev.conf /etc/nginx/sites-available/chatvardage-dev-site
sudo ln -sf /etc/nginx/sites-available/chatvardage-dev-site /etc/nginx/sites-enabled/chatvardage-dev-site
sudo install -d -o dev -g dev -m 755 /var/www/chatvardage-dev/site /var/www/chatvardage-dev/downloads
# Manifeste de départ, seulement s'il n'existe pas encore (ne jamais écraser celui de l'édition dev).
[ -e /var/www/chatvardage-dev/releases.json ] || sudo install -o dev -g dev -m 644 public/releases.json /var/www/chatvardage-dev/releases.json
sudo nginx -t && sudo systemctl reload nginx
```

La configuration nginx est dans [`deploy/nginx.conf`](./deploy/nginx.conf). La mise en place du serveur et la liste des secrets sont dans [RELEASING.md](./RELEASING.md) ; les mesures de sécurité dans [SECURITY.md](./SECURITY.md).

## Problèmes connus et points ouverts (2026-10-28)

| Sujet                              | Détail                                                                                                                                                                                                                                                            | Action                                                                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Distribution des builds            | Versions et fichiers déclarés dans le manifeste.                                                                                                                                                                                                                  | Publier le manifeste avec chaque nouvelle version.                                                                                 |
| Réseau Wi-Fi qui filtre le domaine | Sur un Wi-Fi à filtre web, `http://chatvardage.xyz` est redirigé vers une page d'avertissement (`safebrowse.io`) et HTTPS échoue (`ERR_SSL_PROTOCOL_ERROR`). Le site répond 200 en LTE et depuis 6 pays testés. `api.chatvardage.xyz` peut subir le même blocage. | Faire autoriser ou catégoriser le domaine par l'administrateur du réseau. Mentionné dans [doc/guide-beta.md](./doc/guide-beta.md). |
| Déploiement automatique inactif    | Les secrets GitHub `OVH_SSH_*` ne sont pas créés : le workflow construit et teste le site puis s'arrête avec un avertissement ; le déploiement se fait à la main (`rsync`).                                                                                       | Créer les secrets ([RELEASING.md](./RELEASING.md)).                                                                                |
| Support et contact                 | chatvardage@outlook.com, visible sur le site et dans le guide.                                                                                                                                                                                                    | Renseigné.                                                                                                                         |
| Lighthouse mobile                  | Pas encore mesuré (pas de navigateur dans l'environnement de développement).                                                                                                                                                                                      | Mesurer en production, viser ≥ 90.                                                                                                 |
| Inscription et mot de passe oublié | Inscription avec confirmation du courriel et réinitialisation par lien ; elles exigent le fournisseur de courriel (`EMAIL_PROVIDER`) en production.                                                                                                               | Activer et tester l’envoi de courriel séparément.                                                                                  |
| Licence                            | ISC supposée, à confirmer.                                                                                                                                                                                                                                        | À confirmer.                                                                                                                       |

## Critères d'acceptation

| Critère                                                        | État                                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Site accessible publiquement en HTTPS                          | Fait côté serveur (certificat valide, redirection). À confirmer depuis un navigateur |
| Lien fonctionnel vers la dernière version de chaque plateforme | Liens des quatre plateformes vérifiés ; mise en ligne du site en attente             |
| Version et plateforme identifiables avant le téléchargement    | Fait (cartes, testé)                                                                 |
| Instructions et restrictions, surtout mobile                   | Fait (`releases.json`, `doc/guide-beta.md`)                                          |
| Affichage et téléchargements sur ordinateur et téléphone       | Affichage prévu mobile-first ; téléchargements à tester avec de vrais builds         |
| Builds indisponibles signalés, sans lien mort                  | Fait (testé)                                                                         |
| Style cohérent avec le Mobile et le Frontend                   | Fait (tokens repris)                                                                 |
| Lighthouse mobile ≥ 90                                         | À mesurer                                                                            |

## Guide d’utilisation

Le [guide de la BETA](./doc/guide-beta.md) explique, pour une personne non programmeuse, comment installer Chatvardage, créer un compte, échanger des messages et signaler un problème.

La page `/guide-beta.html`, accessible dans la navigation et le pied de page, reprend les informations du guide : installation, compte, messages, rôles, limites, dépannage et mises à jour. Les versions et instructions d'installation sont lues dans `public/releases.json`. Le contact [chatvardage@outlook.com](mailto:chatvardage@outlook.com) reste visible même lorsque le manifeste ne charge pas.

Le build génère deux pages HTML autonomes, compatibles avec la configuration nginx actuelle. Les vérifications du rendu couvrent 320, 375, 768 et 1280 px.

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
