# Guide de la BETA de Chatvardage

Ce guide s'adresse à toute personne qui veut essayer Chatvardage, sans connaissance technique. Pour l'utiliser, il suffit d'un téléphone Android ou d'un ordinateur Windows : **il n'y a rien à cloner ni aucun serveur à démarrer.**

> **BETA** : l'application est en cours de test. Des bogues sont possibles. Lisez la section [Limites et avertissements](#limites-et-avertissements) avant de commencer.

## Sommaire

1. [Liens utiles](#liens-utiles)
2. [Installer Chatvardage](#installer-chatvardage)
3. [Créer un compte et se connecter](#créer-un-compte-et-se-connecter)
4. [Autoriser les notifications](#autoriser-les-notifications)
5. [Échanger des messages](#échanger-des-messages)
6. [Signaler un problème](#signaler-un-problème)
7. [Limites et avertissements](#limites-et-avertissements)
8. [Questions fréquentes](#questions-fréquentes)

## Liens utiles

| Besoin                                       | Lien                                                                             |
| -------------------------------------------- | -------------------------------------------------------------------------------- |
| Télécharger Chatvardage (Android et Windows) | https://chatvardage.xyz                                                          |
| Support et signalement                       | **TODO : indiquer le canal de support (courriel, serveur Discord, formulaire…)** |

Sur la page de téléchargement, chaque carte indique la **version**, la **date**, la **taille** et la **version minimale du système** avant le clic. Prenez toujours la version affichée sur le site : ce guide correspond aux versions qui y sont distribuées.

| Plateforme        | Disponibilité de la BETA (au 2026-10-28)            |
| ----------------- | --------------------------------------------------- |
| Android           | Prévue : fichier APK. **Pas encore publié**         |
| Windows           | Prévue : installateur `.exe`. **Pas encore publié** |
| macOS, Linux, iOS | « Bientôt disponible » sur le site                  |

> **Important :** pour l'instant, toutes les cartes du site affichent « Bientôt disponible » et aucun fichier n'est téléchargeable. Les étapes d'installation ci-dessous s'appliqueront dès qu'un build sera publié sur le site.
>
> TODO : inscrire ici les numéros de version publiés (Android et Windows) une fois les builds en ligne.

## Installer Chatvardage

### Sur Android

Vous aurez besoin d'un téléphone Android (la version minimale est indiquée sur la carte Android du site).

1. Ouvrez https://chatvardage.xyz **depuis le navigateur du téléphone**.
2. Dans la carte **Android**, touchez le bouton **Télécharger Chatvardage … pour Android**. Un fichier se termine par `.apk`.
3. Une fois le téléchargement terminé, touchez la notification ou ouvrez le fichier depuis le dossier **Téléchargements**.
4. Si Android affiche « Pour votre sécurité, l'installation d'applications inconnues est bloquée » :
   - touchez **Paramètres** ;
   - activez **Autoriser depuis cette source** pour le navigateur utilisé (Chrome, Firefox…) ;
   - revenez en arrière, puis touchez **Installer**.
5. Si **Play Protect** affiche un avertissement (« Application non reconnue ») : touchez **Plus de détails**, puis **Installer quand même**. Cet avertissement apparaît parce que l'application n'est pas encore publiée sur le Play Store.
6. Touchez **Ouvrir**. Vous pouvez ensuite retirer l'autorisation donnée au navigateur dans les paramètres Android.

Les mises à jour ne sont pas automatiques : pour obtenir une nouvelle version, revenez sur la page de téléchargement et installez le nouveau fichier par-dessus l'ancien.

### Sur Windows

1. Ouvrez https://chatvardage.xyz dans votre navigateur.
2. Dans la carte **Windows**, cliquez sur **Télécharger Chatvardage … pour Windows**. Un fichier se termine par `.exe`.
3. Ouvrez le fichier téléchargé (double-clic). Si le navigateur affiche « Ce fichier n'est pas couramment téléchargé », choisissez de le **conserver**.
4. Si Windows affiche **« Windows a protégé votre ordinateur »** (SmartScreen), cliquez sur **Informations complémentaires**, puis **Exécuter quand même**. Cet avertissement apparaît parce que l'installateur n'est pas encore signé numériquement.
5. Suivez l'assistant d'installation, puis lancez **Chatvardage** depuis le menu Démarrer.

> Téléchargez toujours Chatvardage depuis https://chatvardage.xyz. Chaque carte du site affiche l'empreinte SHA-256 du fichier : elle permet de vérifier qu'il n'a pas été modifié (facultatif).

## Créer un compte et se connecter

Chatvardage fonctionne avec un **compte** : vous le créez vous-même dans l'application, aucune invitation n'est nécessaire pour s'inscrire.

> TODO : confirmer si l'inscription reste ouverte à tous pendant la BETA ou si un code d'invitation est exigé, et mettre à jour cette section.

### Créer un compte

1. Ouvrez Chatvardage. À l'écran de connexion, touchez **Créer un compte** (ou **S'inscrire**).
2. Remplissez les champs :
   - **Pseudo** : 3 à 20 caractères (lettres, chiffres, `_` ou `-`). C'est le nom que les autres verront.
   - **Courriel** : une adresse valide.
   - **Mot de passe** : de 8 à 128 caractères.
   - **Confirmation du mot de passe** : le même mot de passe.
3. Touchez **S'inscrire**. Si le pseudo ou le courriel est déjà pris, un message vous le dit : essayez-en un autre.

### Se connecter

1. Entrez votre identifiant et votre mot de passe, puis touchez **Se connecter**.
2. Si le message « Identifiant ou mot de passe incorrect » s'affiche, vérifiez la saisie.
3. Après trop d'essais, « Trop de tentatives » apparaît : attendez quelques instants.

Votre session se renouvelle automatiquement. Si l'application affiche « Votre session a expiré », reconnectez-vous. Pour vous déconnecter, ouvrez les **Paramètres** (Préférences) puis choisissez la déconnexion. Vous pouvez aussi y modifier votre mot de passe, votre photo et votre alias.

## Autoriser les notifications

- **Android** : à la première connexion, Android demande l'autorisation d'envoyer des notifications. Touchez **Autoriser**. Plus tard, vous pouvez les activer dans **Paramètres > Notifications** de Chatvardage, ou dans les paramètres Android de l'application.
- **Windows** : les paramètres de notifications se trouvent dans l'application (icône de notifications) ; vérifiez aussi que les notifications ne sont pas coupées dans Windows (mode « Ne pas déranger »).

Même sans notification, une **pastille** de messages non lus reste visible dans l'application.

Chatvardage ne demande **aucun accès** à votre appareil photo, à votre micro ni à votre position. La galerie de photos n'est utilisée que si vous choisissez vous-même une photo de profil.

## Échanger des messages

Au premier lancement, un message de bienvenue vous présente l'application. Voici l'essentiel.

### Les serveurs et les salons

- Un **serveur** regroupe des personnes ; il contient des **salons** (par exemple `#général`).
- Dans l'onglet **Serveurs**, découvrez les serveurs publics ou créez le vôtre. Un serveur **privé** se rejoint sur **invitation** : une pastille signale vos invitations en attente, que vous pouvez accepter ou refuser.
- `#annonces` contient les nouvelles de l'application (seuls les administrateurs y écrivent). `#général` est ouvert à tous.

### Écrire un message

1. Ouvrez un salon, écrivez dans la zone de saisie en bas, puis envoyez.
2. Les messages arrivent en temps réel chez les autres participants.
3. Un message peut contenir jusqu'à **4 000 caractères**.

### Les messages privés

1. Ouvrez l'onglet **Messages**, puis **Nouveau message privé**.
2. Cherchez un pseudo (au moins 2 caractères) et choisissez la personne.
3. Écrivez votre message : seule cette personne le voit.

### Modifier ou supprimer un message

- Sur téléphone, **appuyez longtemps** sur l'un de vos messages pour le **modifier** ou le **supprimer pour tout le monde**.
- Les modérateurs peuvent supprimer le message d'une autre personne.

### Retrouver un message

L'onglet **Recherche** permet de chercher dans vos conversations et vos serveurs.

## Signaler un problème

Aucun bouton de signalement n'est encore intégré à l'application. Écrivez-nous plutôt via le canal de support : **TODO : indiquer le canal (courriel, Discord, formulaire…)**.

Pour qu'on puisse corriger rapidement, indiquez dans votre message :

1. **Ce que vous vouliez faire** et **ce qui s'est passé** (par exemple : « j'ai touché Envoyer, rien ne s'est passé »).
2. **Quand** c'est arrivé (date et heure).
3. **Votre appareil** : modèle du téléphone ou version de Windows, et la **version de Chatvardage** (celle du fichier téléchargé).
4. **Une capture d'écran** si possible. Cachez-y tout ce qui est privé.
5. Si le problème est reproductible, les **étapes** pour le refaire.

> Ne communiquez **jamais votre mot de passe**. L'équipe ne vous le demandera pas.

## Limites et avertissements

- **BETA** : des bogues, des lenteurs et des changements sont normaux. Ne confiez pas à Chatvardage d'informations sensibles ou confidentielles. Les comptes et messages de la BETA seront conservés à la fin de la période de test.
- **Installation hors des boutiques** : l'APK Android n'est pas publié sur le Play Store et l'installateur Windows n'est pas signé. Les avertissements Play Protect et SmartScreen décrits plus haut sont donc attendus ; n'installez que le fichier téléchargé depuis https://chatvardage.xyz.
- **Pas de notification quand l'application est fermée** (Android) : les alertes ne fonctionnent que lorsque l'application est ouverte ou active en arrière-plan. Les pastilles de non-lus restent visibles dans l'application.
- **Connexion Internet requise** : il n'y a pas de mode hors ligne ; sans réseau, l'application affiche « Impossible de joindre le serveur ».
- **Mises à jour manuelles** : il faut retélécharger la nouvelle version depuis le site.
- **Plateformes** : iOS, macOS et Linux ne sont pas encore disponibles (ils apparaissent comme « Bientôt disponible »).
- **Limites d'usage** : envoyer trop de messages trop vite affiche « Vous envoyez des messages trop rapidement » ; patientez un instant. Une session reste active tant que vous ne vous déconnectez pas.
- **Supprimer son compte** : possible depuis les **Paramètres** de l'application (« Supprimer mon compte »).

## Questions fréquentes

**« Le site chatvardage.xyz ne s'ouvre pas sur mon Wi-Fi (école, travail) »** : certains réseaux filtrent les sites récents ou non classés. Signes possibles : page d'avertissement d'un filtre (par exemple `safebrowse.io`) ou erreur `ERR_SSL_PROTOCOL_ERROR`. Essayez avec les **données mobiles**, ou demandez à l'administrateur du réseau d'autoriser `chatvardage.xyz` et `api.chatvardage.xyz`. L'application elle-même peut aussi être bloquée sur ces réseaux.

**« Ce site est inaccessible » (`DNS_PROBE_FINISHED_NXDOMAIN`)** : vérifiez l'orthographe. L'adresse est `https://chatvardage.xyz`, avec un **t** (comme « chat »).

**« Impossible de joindre le serveur »** : vérifiez votre connexion Internet (Wi-Fi ou données mobiles), puis réessayez. Si le message persiste, signalez-le.

**« L'installation est bloquée sur Android »** : autorisez l'installation depuis votre navigateur (étape 4 de l'installation Android).

**« Windows ne me laisse pas lancer l'installateur »** : cliquez sur **Informations complémentaires** puis **Exécuter quand même** (étape 4 de l'installation Windows).

**« Je n'ai pas reçu de notification »** : vérifiez l'autorisation dans les paramètres de l'application et du téléphone ; sur Android, l'application doit être ouverte (voir les limites).

**« J'ai oublié mon mot de passe »** : TODO : indiquer la procédure de récupération, ou contacter le support.

**« Comment savoir quelle version j'ai ? »** : comparez avec la version affichée sur la carte de votre plateforme sur https://chatvardage.xyz. Si une version plus récente est affichée, téléchargez-la et installez-la.
