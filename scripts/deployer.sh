#!/usr/bin/env bash
set -euo pipefail

dest="${1:?Usage : scripts/deployer.sh utilisateur@hote:/var/www/chatvardage/site [dossier-source]}"
src="${2:-dist}"
retention_days="${ASSET_RETENTION_DAYS:-7}"
ssh_cmd="${DEPLOY_SSH:-ssh}"

[ -f "$src/index.html" ] || { echo "Source invalide : $src/index.html introuvable"; exit 1; }
[ -d "$src/assets" ] || { echo "Source invalide : $src/assets introuvable"; exit 1; }

flags=(-az --no-perms --chmod=D755,F644)
if [[ "$dest" == *:* ]]; then
  flags+=(-e "$ssh_cmd")
  host="${dest%%:*}"
  path="${dest#*:}"
else
  mkdir -p "$dest"
  host=""
  path="$dest"
fi

rsync "${flags[@]}" "$src/assets/" "$dest/assets/"

touch_current="cd '$path/assets' && xargs -0 -r touch --"
if [ -n "$host" ]; then
  (cd "$src/assets" && find . -type f -printf '%P\0') | $ssh_cmd "$host" "$touch_current"
else
  (cd "$src/assets" && find . -type f -printf '%P\0') | bash -c "$touch_current"
fi
rsync "${flags[@]}" --checksum --delete --exclude='/assets/' "$src/" "$dest/"

prune="find '$path/assets' -type f -mtime +$retention_days -delete"
if [ -n "$host" ]; then
  $ssh_cmd "$host" "$prune"
else
  eval "$prune"
fi
echo "Déploiement terminé : $dest (anciens assets conservés $retention_days jours après leur retrait)"
