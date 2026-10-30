# Préparation de la distribution BETA — 30 octobre 2026

Branche : `feature/distribution-guide-beta`, depuis `develop`. Le site et son manifeste de production ne sont pas déployés par cette préparation. Les exécutables sont hébergés hors Git, après accord explicite du demandeur ; les anciens fichiers ne sont pas remplacés. Les tailles, versions et empreintes affichées viennent uniquement de `public/releases.json`.

## Desktop

Source : tag Frontend `v2.2.0`, commit `d5ddf15577355f1382d7ecdd5f9b209b6b9dac9a`, [builds multiplateformes](https://github.com/Chatvardage/A26_5A6_01-Frontend/actions/runs/41000519681).

Les installateurs proviennent des artefacts `ChatVardage-windows`, `ChatVardage-macos` et `ChatVardage-linux`. Seuls les installateurs sont distribués, pas les dossiers unpacked, archives d'artefacts ni fichiers de diagnostic. Le fichier Windows est renommé pour utiliser une URL sans espaces ; son contenu est inchangé.

Windows et Linux ciblent x64 ; macOS cible Apple Silicon arm64. Aucune build macOS Intel n'est annoncée. Les trois téléchargements publics répondent 200 et leur taille et SHA-256 ont été comparés aux fichiers récupérés depuis Actions.

## Android

L'ancien APK EAS, encore en version 1.0.2, n'est pas présenté comme 1.1.0. Une nouvelle build `preview` est lancée depuis le tag Mobile `v1.1.0`, commit `37b0350b73c894ca0642d24fa5fe7f349470ebc6`, dans une copie isolée du dépôt sans fichiers privés locaux. Le profil configure `EXPO_PUBLIC_API_URL=https://api.chatvardage.xyz`.

Build réussie : [511eb102-3392-438e-96e0-dbe33a1c944c](https://expo.dev/accounts/chatvardage/projects/A26_5A6_01-Mobile/builds/511eb102-3392-438e-96e0-dbe33a1c944c). Les métadonnées de l'APK confirment `ca.chatvardage.mobile`, version `1.1.0`, versionCode `1` et les architectures arm64-v8a, armeabi-v7a, x86 et x86_64. Le bundle JavaScript contient l'URL HTTPS de la BETA. L'APK est publié après accord explicite du demandeur ; son téléchargement HTTPS répond 200, et sa taille et son SHA-256 correspondent au fichier EAS vérifié.

L'outillage EAS 27.1.0, déjà utilisé sur ce poste, est réinstallé depuis son lockfile dans un dossier temporaire séparé, puis testé avec un environnement sans secrets. Sa version exacte est fixée dans les deux manifestes de l'outillage et son `dist.integrity` est comparé à l'entrée du lockfile : `sha512-dTjzjpRWwADKAaKXAUy5I0kQFv5q2whJTIgRrnyXhd8eQUJRLEvCUNEQcokTw9vFsqk16i7zNbrUyPVbWCo4wg==`. Les manifestes d'outillage sont conservés hors du dépôt avec les preuves de build. Les [notes de publication 27.1.0](https://github.com/expo/eas-cli/releases/tag/v27.1.0) ont été consultées ; la version satisfait la contrainte du projet et fonctionne avec Node 22.23.2. Les signatures Android existantes sont réutilisées ; aucune clé n'est copiée dans le dépôt Web.

## Guide et contact

`guide-beta.html` est une seconde entrée Vite, avec navigation depuis l'accueil. La page reprend le guide Markdown des testeurs et lit les instructions d'installation dans le même manifeste que les cartes de téléchargement. Le contact est `chatvardage@outlook.com`, y compris en cas d'erreur de chargement des versions.

La réinitialisation par courriel est présentée comme non activée tant que Resend n'est pas configuré. Les vérifications sur navigateur portent sur le rendu et les liens ; elles ne prouvent pas l'installation et l'utilisation des exécutables sur de vrais appareils.
