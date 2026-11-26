# Sécurité

## Signaler une vulnérabilité

Écrire à [chatvardage@outlook.com](mailto:chatvardage@outlook.com) pour signaler un problème ou une vulnérabilité. Ne transmettre ni mot de passe ni jeton de session. Pour un signalement sensible, un avis privé via l'onglet _Security_ du dépôt GitHub reste possible ; éviter les issues publiques.

## Ce que le site met en place

| Risque                                         | Mesure                                                                                                                                                                                                                                                                                                                                                                                          | Où                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Interception                                   | HTTPS seul (HTTP redirigé), TLS 1.2+, HSTS un an                                                                                                                                                                                                                                                                                                                                                | `deploy/nginx.conf`, `deploy/nginx-security-headers.conf` |
| XSS, injection de contenu                      | CSP stricte (`default-src 'none'`, scripts et styles `'self'`), aucun script ni style inline, React échappe tout le texte du manifeste                                                                                                                                                                                                                                                          | en-têtes nginx, `src/`                                    |
| Clickjacking, fuite de référent, API sensibles | `X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'` (seul le client web s'encadre lui-même), `Referrer-Policy`, `Permissions-Policy`, COOP/CORP                                                                                                                                                                                                                                             | en-têtes nginx                                            |
| Manifeste altéré ou lien piégé                 | Chaque `url` doit être en HTTPS, sans identifiants, sans port non standard, sur un hôte de `config/allowed-hosts.json` ; et, pour un fichier hébergé chez nous, avoir l'extension attendue (`.apk`, `.exe`, `.dmg`, `.AppImage`, `.deb` : jamais `.zip`) ; sinon la carte passe en « Bientôt disponible » sans lien                                                                             | `src/lib/manifest.ts`, `scripts/ajouter-release.mjs`      |
| Fichier téléchargé modifié                     | SHA-256 affiché sur chaque carte, à comparer avec `sha256sum`                                                                                                                                                                                                                                                                                                                                   | `PlatformCard`                                            |
| Abus et surcharge                              | Limites de débit et de connexions, méthodes GET/HEAD seulement, délais courts, corps de requête bloqué                                                                                                                                                                                                                                                                                          | `deploy/nginx.conf`                                       |
| Fuite d'information                            | `server_tokens off`, fichiers cachés refusés, `autoindex off`                                                                                                                                                                                                                                                                                                                                   | nginx                                                     |
| Déploiement                                    | Clé SSH dédiée, `known_hosts` vérifié, secrets passés par variables d'environnement, clé supprimée en fin de job, permissions `contents: read`, bascule sans page blanche (assets d'abord, anciens assets conservés 7 jours)                                                                                                                                                                    | `.github/workflows/deploy.yml`                            |
| Workflow de release                            | Paramètres validés par expressions régulières, URL limitée à `https://chatvardage.xyz/downloads/`, téléchargement plafonné                                                                                                                                                                                                                                                                      | `.github/workflows/release-manifest.yml`                  |
| Chaîne CI/CD                                   | Actions GitHub épinglées par SHA de commit (mêmes versions que le Frontend), mises à jour par Dependabot                                                                                                                                                                                                                                                                                        | `.github/workflows/`                                      |
| Dépendances                                    | `npm audit --audit-level=high` en CI, Dependabot hebdomadaire                                                                                                                                                                                                                                                                                                                                   | `.github/`                                                |
| Client web                                     | Seuls l'API et le serveur vocal de Chatvardage sont joignables (`connect-src`) ; micro, caméra et partage d'écran limités au site (`Permissions-Policy`) ; session dans `localStorage` comme Discord sur le web, protégée par la CSP ; clés d'appareil des messages privés chiffrées dans IndexedDB par une clé WebCrypto non exportable ; cadre de même origine seulement (`frame-src 'self'`) | en-têtes nginx, `client/web/`                             |
| Pas de secret ni tracking                      | Aucun backend, cookie, analytics ni clé côté client ; `.env` ignoré                                                                                                                                                                                                                                                                                                                             |                                                           |

## À configurer sur le serveur OVH

- [ ] Connexion SSH par clé uniquement : `PasswordAuthentication no`, `PermitRootLogin no`.
- [ ] Utilisateur de déploiement dédié, sans sudo, propriétaire de `/var/www/chatvardage` seulement. Idéalement, restreindre sa clé dans `authorized_keys` : `restrict,command="rrsync /var/www/chatvardage/site"`.
- [x] Pare-feu `ufw` actif : 22, 80 et 443 seulement (constaté le 2026-10-28).
- [ ] Installer `fail2ban` pour SSH.
- [x] Renouvellement certbot vérifié (`certbot renew --dry-run` réussi le 2026-10-28), hook de rechargement nginx installé, courriel d'alerte du projet enregistré auprès de Let's Encrypt.
- [ ] Mises à jour de sécurité automatiques (`unattended-upgrades`).
- [x] nginx : `deploy/nginx.conf`, `deploy/nginx-http-directives.conf` (`server_tokens off`, limites) et les snippets d'en-têtes sont installés et testés (`nginx -t`).
- [ ] Le dossier `downloads/` n'est jamais exécutable ni écrit par nginx.
- [ ] Protéger la branche `main` sur GitHub (revue obligatoire, CI requis) et activer 2FA, alertes Dependabot et _secret scanning_.
- [ ] Après déploiement, tester l'hôte sur https://www.ssllabs.com/ssltest/ et https://securityheaders.com/ (viser A ou A+).

## Limites connues

- HSTS avec `includeSubDomains` : tous les sous-domaines de `chatvardage.xyz` (aujourd'hui `api` et `admin`, tous deux en HTTPS avec certificat valide) doivent rester servis en HTTPS. Un nouveau sous-domaine uniquement en HTTP serait inaccessible dans les navigateurs ayant visité le site. Les applications mobile et desktop ne sont pas concernées (pas de cache HSTS).
- Client web : un script injecté dans la page (extension malveillante, faille XSS) pourrait lire la session ou utiliser les clés d'appareil, comme sur Discord web. L'application desktop, qui chiffre la session avec le trousseau du système, reste plus sûre sur un poste partagé.
- Certains réseaux filtrés (écoles, entreprises) bloquent le domaine récent : ce n'est pas une faille du site, mais cela empêche l'accès depuis ces réseaux (voir README, « Problèmes connus »).
- L'installateur Windows et l'APK Android ne sont pas signés : SmartScreen et Play Protect afficheront des avertissements. Le SHA-256 affiché sur chaque carte permet de vérifier l'intégrité du fichier.

## Vérifier les en-têtes

```bash
curl -sI https://chatvardage.xyz/ | grep -iE 'strict-transport|content-security|x-frame|x-content-type|referrer|permissions|server'
curl -sI http://chatvardage.xyz/ | head -3
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://chatvardage.xyz/
```

Attendu : tous les en-têtes présents, aucune version de nginx dans `Server`, redirection 301 depuis HTTP, `405` pour POST.
