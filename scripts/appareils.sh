#!/bin/sh
# Refait public/modeles/ et src/js/coins.json : sh scripts/appareils.sh <dossier de travail> <python avec bpy et numpy> (environ 40 min sur 4 cœurs, ImageMagick requis)
# `sh scripts/appareils.sh <dossier>` seul reconvertit des images déjà calculées.
set -e
ICI=$(cd "$(dirname "$0")" && pwd); D=$1; M="$ICI/../public/modeles"
if [ -n "$2" ]; then
  mkdir -p "$D"; node "$ICI/touches.mjs" "$D/touches.png"
  for f in large haut; do
    B="$2 -W ignore $ICI/appareils.py -- $f $D"
    $B 0 23 100 0; $B 23 23 50 8 masque; $B 23 23 100 72; mv "$D/$f-23.png" "$D/$f-fin.png"
    [ $f = large ] && $B 0 23 50 28 || $B 0 23 60 28
  done
fi
mkdir -p "$M"
for f in large haut; do
  convert "$D/$f-fin.png" -quality 90 "$M/$f-fin.webp"
  convert "$D/$f-masque-23.png" -background black -flatten -colorspace gray -quality 80 "$M/$f-masque.webp"
  # Une position sur deux, dès que l'écran est visible : le site redresse le capot entre deux images.
  n=0; for i in 03 05 07 09 11 13 15 17 19 21 23; do convert "$D/$f-$i.png" -quality 86 "$M/$f-$(printf %02d $n).webp"; n=$((n + 1)); done
done
node -e "
const lire = (f) => { const v = JSON.parse(require('fs').readFileSync('$D/coins-' + f + '.json')); return { tel: v[0].tel, mac: v.filter((x, i) => i > 2 && i % 2).map((x) => x.mac) } }
require('fs').writeFileSync('$ICI/../src/js/coins.json', JSON.stringify({ large: lire('large'), haut: lire('haut') }) + '\n')"
