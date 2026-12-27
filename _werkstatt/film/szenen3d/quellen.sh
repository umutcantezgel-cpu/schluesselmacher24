#!/usr/bin/env bash
# quellen.sh <ordner>: lädt die gemeinfreien Vorlagen (CC0) für foto.py nach <ordner>/quelle und die Schriften nach <ordner>/schrift.
# Lichtkarte: Poly Haven, „studio_small_09“. Materialscans: ambientCG. Schriften: IBM Plex aus diesem Repo (OFL).
# Braucht curl, unzip und Python mit fonttools und brotli (anderer Interpreter über PYTHON=…).
set -euo pipefail
ORDNER=${1:?Aufruf: quellen.sh <ordner>}
WURZEL=$(cd "$(dirname "$0")/../../.." && pwd)
SAETZE='Concrete034 Fingerprints002 Metal061B PaintedPlaster017 Paper006 Scratches003 Scratches005 SurfaceImperfections001 Wood049'
mkdir -p "$ORDNER"/quelle/hdr "$ORDNER"/quelle/tex "$ORDNER"/schrift
[ -s "$ORDNER/quelle/hdr/studio_small_09.hdr" ] || curl -fsSL -o "$ORDNER/quelle/hdr/studio_small_09.hdr" https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/studio_small_09_2k.hdr
for s in $SAETZE; do
  ls "$ORDNER/quelle/tex/$s"/*_Color.jpg >/dev/null 2>&1 && continue
  mkdir -p "$ORDNER/quelle/tex/$s"
  k=1K; [ "$s" = Concrete034 ] && k=4K   # der Putz füllt die ganze Wand
  curl -fsSL -o "$ORDNER/quelle/tex/$s.zip" "https://ambientcg.com/get?file=${s}_$k-JPG.zip"
  unzip -qo "$ORDNER/quelle/tex/$s.zip" -d "$ORDNER/quelle/tex/$s" && rm "$ORDNER/quelle/tex/$s.zip"
done
"${PYTHON:-python3}" -I - "$WURZEL/src/fonts" "$ORDNER/schrift" <<'PY'
import sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
quelle, ziel = sys.argv[1:]
f = instantiateVariableFont(TTFont(os.path.join(quelle, 'ibm-plex-sans-latin-wght.woff2')), {'wght': 700}); f.flavor = None; f.save(os.path.join(ziel, 'sans700.ttf'))
f = TTFont(os.path.join(quelle, 'ibm-plex-mono-latin-600.woff2')); f.flavor = None; f.save(os.path.join(ziel, 'ibm-plex-mono-latin-600.ttf'))
PY
echo "Fertig: $ORDNER"
