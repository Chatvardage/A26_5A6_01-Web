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

run_on_site() {
  if [ -n "$host" ]; then
    $ssh_cmd "$host" "bash -s -- '$path'"
  else
    bash -s -- "$path"
  fi
}

current_assets="$(cd "$src/assets" && find . -type f | sed 's|^\./||' | sort)"
if printf '%s\n' "$current_assets" | grep -qv '^[A-Za-z0-9._/-]*$'; then
  echo "Nom d'asset inattendu, déploiement annulé"
  exit 1
fi

rsync "${flags[@]}" "$src/assets/" "$dest/assets/"

{
  cat <<'SCRIPT'
set -euo pipefail
cd "$1/assets"
state=".courants"
new=$(mktemp)
cat > "$new" <<'LIST_EOF'
SCRIPT
  printf '%s\n' "$current_assets"
  cat <<'SCRIPT'
LIST_EOF
sed '/^$/d' "$new" > "$new.liste"
mv "$new.liste" "$new"
if [ -f "$state" ]; then
  previous="$state"
else
  previous=$(mktemp)
  find . -type f ! -name "$state" | sed 's|^\./||' | sort > "$previous"
fi
comm -23 "$previous" "$new" | while IFS= read -r removed; do
  if [ -e "$removed" ]; then touch -- "$removed"; fi
done
tr '\n' '\0' < "$new" | xargs -0 -r touch --
cp "$new" "$state"
rm -f "$new"
SCRIPT
} | run_on_site

rsync "${flags[@]}" --checksum --delete --exclude='/assets/' "$src/" "$dest/"

prune="find '$path/assets' -type f -mtime +$retention_days -delete"
if [ -n "$host" ]; then
  $ssh_cmd "$host" "$prune"
else
  eval "$prune"
fi
echo "Déploiement terminé : $dest (anciens assets conservés $retention_days jours après leur retrait)"
