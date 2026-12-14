#!/usr/bin/env bash
# Vue en lecture seule de la bibliothèque (bindfs, sans droits d'administrateur).
# C'est ce dossier, et lui seul, que l'on donne à Ambrea pendant la recette.
# Usage : scripts/recette/vue-lecture-seule.sh [ouvrir|fermer]
set -euo pipefail
SRC="${AMBREA_PHOTOS:-/media/richard/Lab/Photos}"
VUE="${AMBREA_PHOTOS_RO:-$HOME/ambrea-photos-lecture-seule}"
case "${1:-ouvrir}" in
  ouvrir)
    mkdir -p "$VUE"
    # Vue cassée (disque débranché puis rebranché) : on la referme avant de la rouvrir
    if mountpoint -q "$VUE" && ! ls "$VUE" > /dev/null 2>&1; then fusermount3 -u "$VUE"; fi
    if ! mountpoint -q "$VUE"; then bindfs -r --no-allow-other "$SRC" "$VUE"; fi
    if touch "$VUE/.ambrea-essai-ecriture" 2> /dev/null; then
      rm -f "$VUE/.ambrea-essai-ecriture"
      echo "ERREUR : la vue accepte l'écriture, recette interdite" >&2
      exit 1
    fi
    echo "Vue en lecture seule prête : $VUE (écriture refusée, vérifié)"
    ;;
  fermer)
    fusermount3 -u "$VUE" && echo "Vue fermée : $VUE"
    ;;
  *) echo "Usage : $0 [ouvrir|fermer]" >&2; exit 2 ;;
esac
