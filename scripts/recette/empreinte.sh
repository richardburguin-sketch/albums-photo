#!/usr/bin/env bash
# Règle n° 1 : prouve qu'une campagne n'a modifié aucune photo de la bibliothèque.
# Relève chemin, taille et date de chaque fichier, avant puis après la campagne.
# Usage : scripts/recette/empreinte.sh avant|apres [dossier]
set -euo pipefail
ETAPE="${1:?Préciser avant ou apres}"
SRC="${2:-${AMBREA_PHOTOS:-/media/richard/Lab/Photos}}"
DIR="${AMBREA_RECETTE_DIR:-$HOME/.local/share/ambrea-recette}"
mkdir -p "$DIR"
OUT="$DIR/empreinte-$ETAPE.txt"
(cd "$SRC" && find . -type f -printf '%P\t%s\t%T@\n' | LC_ALL=C sort) > "$OUT"
echo "$(wc -l < "$OUT") fichiers relevés dans $SRC"
if [ "$ETAPE" = "apres" ]; then
  if diff -q "$DIR/empreinte-avant.txt" "$OUT" > /dev/null; then
    echo "RÈGLE N° 1 : OK (aucune photo modifiée, ajoutée ou supprimée)"
  else
    echo "RÈGLE N° 1 : KO, différences :"
    diff "$DIR/empreinte-avant.txt" "$OUT" | head -50
    exit 1
  fi
fi
