# Publier un build

Le site est statique. Les builds (`.apk`, `.exe`, `.dmg`, `.AppImage`…) sont hébergés sur le serveur OVH, hors du dépôt, et `public/releases.json` est la seule source des versions et des liens.

## Où sont les fichiers

| Élément                          | Emplacement sur le serveur                     | URL publique                                               |
| -------------------------------- | ---------------------------------------------- | ---------------------------------------------------------- |
| Site (sortie de `npm run build`) | `/var/www/chatvardage/site/`                   | `https://chatvardage.xyz/`                                 |
| Builds                           | `/var/www/chatvardage/downloads/<plateforme>/` | `https://chatvardage.xyz/downloads/<plateforme>/<fichier>` |

`deploy/nginx.conf` configure les deux emplacements (et `deploy/nginx-security-headers.conf` les en-têtes de sécurité). Le déploiement du site (`rsync --delete`) ne touche jamais au dossier `downloads/`, car il est en dehors de `site/`.

## 1. Produire le build

| Plateforme            | Source                      | Commande / déclencheur                                                                                   |
| --------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------- |
| Android               | dépôt `A26_5A6_01-Mobile`   | `eas build --platform android --profile preview` (APK)                                                   |
| Windows, macOS, Linux | dépôt `A26_5A6_01-Frontend` | tag `v*` (workflow `builds.yml`), ou `npm run build:win` / `build:mac` / `build:linux` sur l'OS concerné |

Nommer le fichier avec la version : `chatvardage-1.0.2.apk`, `Chatvardage-Setup-2.1.0.exe`…

## 2. Téléverser le fichier

```bash
ssh <utilisateur>@<serveur-ovh> 'mkdir -p /var/www/chatvardage/downloads/android'
scp chatvardage-1.0.2.apk <utilisateur>@<serveur-ovh>:/var/www/chatvardage/downloads/android/
```

Ne jamais écraser un fichier existant : une nouvelle version a un nouveau nom.

## 3. Calculer le checksum et la taille

```bash
sha256sum chatvardage-1.0.2.apk
stat -c %s chatvardage-1.0.2.apk
```

Dans le manifeste, le checksum s'écrit `sha256:<64 caractères hexadécimaux>` et la taille est en octets.

## 4. Mettre à jour le manifeste

### Avec le script (recommandé)

```bash
npm run release:add -- \
  --platform android \
  --version 1.0.2 \
  --url https://chatvardage.xyz/downloads/android/chatvardage-1.0.2.apk \
  --file ./chatvardage-1.0.2.apk \
  --arch universal \
  --min-os "Android 9"
```

Le script calcule la taille et le checksum, passe la plateforme à `available`, fixe la date du jour (`--date AAAA-MM-JJ` pour une autre date) et conserve les `installSteps` et `restrictions` existantes.

Règles appliquées (le site applique les mêmes) :

- Le nom de fichier proposé au visiteur est le nom du fichier passé à `--file`. Si le fichier local porte un autre nom (fichier temporaire), donner le nom public avec `--file-name chatvardage-1.0.2.apk`. Le workflow _Mise à jour du manifeste_ le déduit de l'URL.
- Extensions autorisées pour un fichier hébergé sur `chatvardage.xyz` : `.apk` (Android), `.exe` (Windows), `.dmg` (macOS), `.AppImage` ou `.deb` (Linux). Un `.zip` est refusé, par le script comme par le site. Les liens de boutique (App Store, TestFlight, Play Store) n'ont pas de fichier.
- Si `--file` n'est pas fourni pour une nouvelle version, le nom, la taille et le checksum de la version précédente sont **effacés** (ils ne correspondent plus au nouveau fichier). Fournir `--file` pour les recalculer.
- Les instructions et restrictions sont liées au **format** du fichier (`installFormat` dans le manifeste : `apk`, `exe`, `dmg`, `appimage`, `deb` ou `testflight`, `appstore` ou `playstore`). Si le format ou le canal change (AppImage vers `.deb`, APK vers Play Store), le script **refuse** de garder les anciennes instructions : fournir les nouvelles avec `--install-step "…"` (une fois par étape). Les restrictions de l'ancien format sont alors effacées, sauf si `--restriction "…"` en donne de nouvelles. `--no-restrictions` vide les restrictions à tout moment.

```bash
npm run release:add -- --platform linux --version 2.1.0 \
  --url https://chatvardage.xyz/downloads/linux/chatvardage_2.1.0_amd64.deb \
  --file ./chatvardage_2.1.0_amd64.deb \
  --install-step "Télécharger le fichier .deb." \
  --install-step "Installer : sudo apt install ./chatvardage_2.1.0_amd64.deb"
```

### Avec GitHub Actions

Après le téléversement, lancer le workflow **Mise à jour du manifeste** (onglet Actions) avec la plateforme, la version et l'URL. Pour un fichier sous `https://chatvardage.xyz/downloads/`, il le télécharge, calcule la taille et le checksum (nom public déduit de l'URL), puis ouvre une pull request vers `develop`. Pour un lien de boutique (App Store, TestFlight, Play Store), il ne télécharge rien et n'enregistre ni nom, ni taille, ni checksum. Les champs facultatifs `install_steps` et `restrictions` (éléments séparés par `|`, `-` pour tout effacer) servent à remplacer les instructions quand le format ou le canal change ; sans eux, le workflow échoue avec un message explicite.

### À la main

Modifier l'entrée dans `public/releases.json` :

```json
{
  "platform": "android",
  "status": "available",
  "version": "1.0.2",
  "releaseDate": "2026-10-20",
  "url": "https://chatvardage.xyz/downloads/android/chatvardage-1.0.2.apk",
  "fileName": "chatvardage-1.0.2.apk",
  "fileSize": 48234567,
  "checksum": "sha256:…",
  "architecture": "universal",
  "minOsVersion": "Android 9",
  "installSteps": ["…"],
  "restrictions": ["…"]
}
```

Règles de validation : version SemVer, `releaseDate` ISO 8601, `url` en HTTPS sur un hôte de `config/allowed-hosts.json`, `installSteps` non vide. Une entrée `available` qui ne respecte pas ces règles est affichée comme « Bientôt disponible » (sans lien) et un avertissement apparaît dans la console du navigateur, jamais un lien cassé.

### Passer une plateforme de `coming_soon` à `available`

Remplacer `"status": "coming_soon"` par `"status": "available"` et ajouter `version`, `releaseDate` et `url` (le script ci-dessus le fait). Conserver `installSteps` et `restrictions`.

### Publier iOS

L'entrée iOS existe déjà en `coming_soon`. Le workflow _Mise à jour du manifeste_ accepte directement le lien TestFlight ou App Store. Pour TestFlight ou l'App Store, `url` est le lien d'invitation ou de la fiche, sans `fileName`, `fileSize` ni `checksum`, et `installSteps` explique l'installation de TestFlight puis l'ouverture du lien d'invitation.

### Édition dev (dev.chatvardage.xyz)

La page de dev lit son propre manifeste, `/var/www/chatvardage-dev/releases.json`, et ses builds dans `/var/www/chatvardage-dev/downloads/<plateforme>/`, sur le VPS de dev. Les deux sont hors de `site/` : le déploiement automatique du site sur `develop` ne les touche pas, et `public/releases.json` (production) ne les remplace pas. Les builds de l'édition dev visent `api-dev.chatvardage.xyz` (`node scripts/configurer-build-dev.mjs` dans Frontend ; paquet `ca.chatvardage.mobile.dev` et `EXPO_PUBLIC_API_URL=https://api-dev.chatvardage.xyz` dans Mobile).

```bash
# 1. Déposer le build.
scp Chatvardage-Dev-android-1.3.0.apk <utilisateur>@<vps-dev>:/tmp/
ssh <utilisateur>@<vps-dev> 'sudo install -D -o dev -g dev -m 644 /tmp/Chatvardage-Dev-android-1.3.0.apk /var/www/chatvardage-dev/downloads/android/Chatvardage-Dev-android-1.3.0.apk'

# 2. Récupérer le manifeste dev en service (sans lui : partir de public/releases.json).
ssh <utilisateur>@<vps-dev> 'cat /var/www/chatvardage-dev/releases.json' > releases-dev.json

# 3. Le mettre à jour.
npm run release:add -- --manifest ./releases-dev.json --platform android --version 1.3.0 \
  --url https://dev.chatvardage.xyz/downloads/android/Chatvardage-Dev-android-1.3.0.apk \
  --file ./Chatvardage-Dev-android-1.3.0.apk

# 4. Le remettre en service (une copie de l'ancien est gardée).
scp releases-dev.json <utilisateur>@<vps-dev>:/tmp/
ssh <utilisateur>@<vps-dev> 'sudo cp /var/www/chatvardage-dev/releases.json /var/www/chatvardage-dev/releases.json.precedent && sudo install -o dev -g dev -m 644 /tmp/releases-dev.json /var/www/chatvardage-dev/releases.json'
```

`releases-dev.json` reste local : ne pas le committer. Une plateforme sans build dev garde le lien de production, qui vise l'API de production.

## 5. Déployer le site

Le build Vite produit deux pages statiques : `index.html` et `guide-beta.html`. Le script de déploiement envoie les deux après leurs assets communs ; aucun fallback SPA ni changement nginx n'est requis. Vérifier aussi l'accès direct à `/guide-beta.html`, le retour aux téléchargements et le contact par courriel après publication.

Pour préparer une release dans une branche feature, téléverser les fichiers sans remplacer les versions existantes et vérifier leurs SHA-256 avant de modifier le manifeste. Ne pas déployer `dist/` ni fusionner dans `main` tant que la branche reste en revue. Les fichiers peuvent déjà être hébergés dans `downloads/` ; seul le manifeste publié les présente aux visiteurs.

1. Ouvrir une pull request vers `develop`, vérifier que le CI passe, puis fusionner.
2. Fusionner `develop` dans `main` : le workflow **Déploiement** construit le site et l'envoie par `rsync` sur le serveur, puis vérifie `https://chatvardage.xyz/` et `releases.json`.

Sans ces secrets, le workflow construit et teste le site, puis signale par un avertissement que la publication reste manuelle, sans échouer. Secrets du dépôt, à créer dans l'environnement `production` : `OVH_SSH_HOST`, `OVH_SSH_USER`, `OVH_SSH_KEY` (clé privée dédiée au déploiement), `OVH_SSH_KNOWN_HOSTS` (sortie de `ssh-keyscan <hôte>`), `OVH_DEPLOY_PATH` (`/var/www/chatvardage/site`).

Le déploiement (workflow ou manuel) passe par `scripts/deployer.sh`, qui évite la page blanche pendant une mise à jour : les nouveaux fichiers `assets/` (noms avec empreinte) sont envoyés **en premier** sans rien supprimer, puis `index.html`, `releases.json` et les icônes sont remplacés, et seuls les assets retirés du site depuis plus de 7 jours sont purgés (`ASSET_RETENTION_DAYS`). Le fichier `assets/.courants` (non servi : nginx refuse les fichiers cachés) liste les assets du dernier déploiement. Un asset qui en disparaît est « retiré » : sa date est mise à jour à ce moment, et les 7 jours comptent depuis ce retrait, même si le site est resté longtemps sans déploiement. Les assets du déploiement courant sont retouchés à chaque fois : redéployer un ancien `dist` ne supprime jamais ses propres fichiers. Sur un site déployé avant ce suivi, la rétention démarre au premier déploiement. Un navigateur qui a encore l'ancienne page trouve donc toujours ses fichiers, et une interruption laisse un site cohérent.

Déploiement manuel de secours :

```bash
npm ci && npm run build
scripts/deployer.sh <utilisateur>@<serveur-ovh>:/var/www/chatvardage/site
```

## 6. Checklist après publication

- [ ] `curl -sI https://chatvardage.xyz/` répond `200` en HTTPS (certificat valide, HTTP redirigé vers HTTPS).
- [ ] `curl -s https://chatvardage.xyz/releases.json` contient la nouvelle version et date.
- [ ] `curl -sI <url du build>` répond `200`, avec la bonne taille (`content-length`).
- [ ] Le checksum du fichier téléchargé depuis le site est identique à celui du manifeste : `curl -sL <url> | sha256sum`.
- [ ] La carte de la plateforme affiche la bonne version, date, architecture, taille et version minimale **avant** le clic.
- [ ] Le bouton principal porte le libellé « Télécharger Chatvardage <version> pour <plateforme> » ; celui de chaque carte « Télécharger la version <version> » (nom accessible complété par la plateforme et l'architecture).
- [ ] Les plateformes encore `coming_soon` ont un bouton désactivé « Bientôt disponible sur … », sans lien.
- [ ] Les instructions d'installation et les avertissements de la plateforme sont corrects.
- [ ] Test sur appareil réel : téléchargement et installation sur un téléphone Android ; affichage du site sur iPhone/iPad (message « pas encore disponible sur iOS »).
- [ ] Test sur ordinateur : le bouton principal correspond à l'OS du poste et les autres plateformes restent visibles.
- [ ] Lighthouse mobile ≥ 90 en performance et en accessibilité.

## Mise en place unique du serveur

1. Pointer le DNS `chatvardage.xyz` (et `www`) vers le serveur OVH.
2. Installer nginx, puis copier les fichiers de `deploy/` (une seule fois) :

   ```bash
   sudo cp deploy/nginx.conf /etc/nginx/sites-available/chatvardage-site
   sudo ln -sf /etc/nginx/sites-available/chatvardage-site /etc/nginx/sites-enabled/chatvardage-site
   sudo cp deploy/nginx-http-directives.conf /etc/nginx/conf.d/chatvardage-limits.conf
   sudo cp deploy/nginx-security-headers.conf /etc/nginx/snippets/chatvardage-security-headers.conf
   sudo cp deploy/nginx-security-headers-http.conf /etc/nginx/snippets/chatvardage-security-headers-http.conf
   ```

   `nginx-http-directives.conf` déclare `server_tokens`, les zones `limit_req` (`chatvardage_site`, `chatvardage_downloads`) et la zone `limit_conn` (`connexions`) : sans lui, `nginx -t` échoue. Ne pas redéclarer ces zones ailleurs. Le snippet `-http` n'est requis que par la config de secours HTTP (`nginx-http-temporaire.conf`).

3. Créer `/var/www/chatvardage/site` et `/var/www/chatvardage/downloads`, propriété de l'utilisateur de déploiement.
4. Créer `/var/www/certbot`, puis émettre le certificat : `sudo certbot certonly --webroot -w /var/www/certbot -d chatvardage.xyz -d www.chatvardage.xyz`, puis `sudo nginx -t && sudo systemctl reload nginx`.
5. Ajouter la clé publique de déploiement dans `~/.ssh/authorized_keys` de l'utilisateur de déploiement.

Voir aussi [SECURITY.md](./SECURITY.md) pour le durcissement du serveur.

## Dépannage

| Symptôme                                                      | Cause probable                                                                                                                 | Solution                                                                                                          |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `DNS_PROBE_FINISHED_NXDOMAIN`                                 | Faute de frappe (`charvardage` au lieu de `chatvardage`), ou cache DNS négatif de moins de 30 minutes après l'ajout du domaine | Vérifier l'orthographe, `ipconfig /flushdns`.                                                                     |
| `ERR_SSL_PROTOCOL_ERROR` sur un Wi-Fi, mais pas en LTE        | Filtre web du réseau (page d'avertissement `safebrowse.io` en HTTP)                                                            | Faire autoriser `chatvardage.xyz`, `www` et `api` par l'administrateur du réseau. Rien à corriger sur le serveur. |
| Le site répond depuis le serveur mais pas depuis l'extérieur  | DNS Cloudflare : enregistrement manquant ou en « Proxied »                                                                     | Vérifier `A @` et `CNAME www` vers `54.39.108.185`, en « DNS only ».                                              |
| Test depuis un poste filtré peu fiable                        | Le réseau intercepte HTTP et TLS                                                                                               | Tester avec [check-host.net](https://check-host.net) ou depuis le serveur (`ssh` puis `curl`).                    |
| Avertissement nginx `protocol options redefined for [::]:443` | Le bloc API n'active pas `http2` sur la même adresse                                                                           | Sans effet, ignorer.                                                                                              |

## État du serveur (actualisé le 10 novembre 2026)

- Site déployé dans `/var/www/chatvardage/site/`, dossiers `downloads/android` et `downloads/windows` créés.
- Courriel de contact Let's Encrypt : celui du projet (enregistré avec `certbot update_account`).
- Installateurs desktop 2.3.0 disponibles dans `downloads/windows`, `downloads/macos` et `downloads/linux` ; téléchargements HTTPS, tailles et SHA-256 vérifiés depuis le serveur. Les installateurs 2.2.0 y restent. macOS : Apple Silicon arm64 uniquement ; Windows/Linux : x64. Le manifeste de la version 1.1.0 du site, qui les annonce, est publié avec le déploiement du site.
- DNS (zone Cloudflare, en « DNS only ») : `A chatvardage.xyz` et `CNAME www` vers `54.39.108.185`.
- Certificat Let's Encrypt `chatvardage.xyz` + `www` (webroot `/var/www/certbot`), renouvelé par certbot ; le hook `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh` recharge nginx.
- nginx : `deploy/nginx.conf` installé dans `sites-available/chatvardage-site`, `deploy/nginx-http-directives.conf` dans `conf.d/chatvardage-limits.conf`, et les deux snippets d'en-têtes dans `/etc/nginx/snippets/`. nginx 1.24 : pas de directive `http2 on` (utiliser `listen 443 ssl http2`). `deploy/nginx-http-temporaire.conf` ne sert plus qu'en secours (HTTP seulement).

**Client web** : les snippets d'en-têtes autorisent désormais le cadre de même origine et les appels à l'API (`connect-src https://api.chatvardage.xyz wss://api.chatvardage.xyz`). Après le premier déploiement qui contient le client web, réinstaller les deux snippets (commandes ci-dessus, puis `sudo nginx -t && sudo systemctl reload nginx`) et ajouter `https://chatvardage.xyz` à `CORS_ORIGINS` de l'API (dépôt Infra). Sur le VPS de dev : réinstaller `deploy/nginx-dev-headers.conf` et ajouter `https://dev.chatvardage.xyz` à `CORS_ORIGINS` de la pile de dev.

L’APK Android 1.2.0 est également hébergé dans `downloads/android` : téléchargement HTTPS, taille et SHA-256 vérifiés depuis le serveur. L’APK 1.1.0 y reste. Les sources, révisions et contrôles sont consignés dans [Distribution BETA](doc/distribution-beta.md).
