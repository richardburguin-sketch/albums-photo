#!/usr/bin/env bash
# Profil Chrome réservé à la recette, distinct du Chrome de tous les jours.
# Sauvegardé avant tout test destructif, restauré en quelques secondes.
# Usage : scripts/recette/profil-chrome.sh lancer [url] | sauver | restaurer [dossier] | lister
set -euo pipefail
PROFIL="${AMBREA_PROFIL:-$HOME/.config/ambrea-recette-chrome}"
SAUV="${AMBREA_SAUVEGARDE:-/mnt/sauvegarde/ambrea-recette}"
URL_DEFAUT="https://richardburguin-sketch.github.io/ambrea/"

ferme() {
  if pgrep -f -- "--user-data-dir=$PROFIL" > /dev/null; then
    echo "Fermer d'abord le Chrome de recette" >&2
    exit 1
  fi
}

case "${1:?lancer, sauver, restaurer ou lister}" in
  lancer)
    mkdir -p "$PROFIL"
    LANG=fr_FR.UTF-8 LANGUAGE=fr nohup google-chrome --user-data-dir="$PROFIL" --no-first-run --lang=fr \
      --remote-debugging-port=9222 "${2:-$URL_DEFAUT}" > /dev/null 2>&1 &
    echo "Chrome de recette lancé (pilotable par Playwright sur le port 9222)"
    ;;
  sauver)
    ferme
    mkdir -p "$SAUV"
    CIBLE="$SAUV/$(date +%Y%m%d-%H%M%S)"
    rsync -a "$PROFIL/" "$CIBLE/"
    echo "Profil sauvegardé : $CIBLE"
    ;;
  restaurer)
    ferme
    SOURCE="${2:-$(ls -1d "$SAUV"/*/ | tail -1)}"
    rsync -a --delete "$SOURCE" "$PROFIL/"
    echo "Profil restauré depuis $SOURCE"
    ;;
  lister)
    ls -1 "$SAUV"
    ;;
esac
