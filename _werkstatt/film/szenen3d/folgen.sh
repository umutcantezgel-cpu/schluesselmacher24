#!/usr/bin/env bash
# folgen.sh <arbeitsordner> [zahl]: rechnet die Filme an der Hand (A-200) fertig, höchstens [zahl] Folgen je Aufruf (sonst alle).
# Darf jederzeit abbrechen und neu starten: Vorhandene Bilder und fertige Folgen (<arbeitsordner>/fertig.txt) bleiben.
# Je Zeile: Bühne, Format, Breite, Lichtwege, Schwelle, gerechnete Bilder, Stufen. Jede Stufe macht die Folge mit
# verdoppeln.py doppelt so fein; was sich nicht sauber einsetzen lässt, rechnet web.py nach. Telefon zuerst, dann Rechner.
# Zutaten holt quellen.sh <arbeitsordner>, danach verpackt packen_spule.py <arbeitsordner>/fein --nur <bühne>.
set -euo pipefail
A=$(realpath "${1:?Aufruf: folgen.sh <arbeitsordner> [zahl]}"); ZAHL=${2:-99}
PY=${PYTHON:-$HOME/.filmwerkstatt/venv/bin/python}
cd "$(dirname "$0")"; export SM24_FILM=$A; mkdir -p "$A"/roh "$A"/stufe "$A"/fein; touch "$A/fertig.txt"
LISTE='zylinder hoch 1080 36 .025 76 1
auto hoch 1024 40 .02 60 1
fraesen hoch 800 36 .025 20 2
tuer_haustuer quer 720 56 .02 10 2
tuer_buero quer 450 56 .02 10 2
tuer_werkstatt quer 450 56 .02 10 2
tuer_lager quer 450 56 .02 10 2
tuer_keller quer 450 54 .02 10 2
auto quer 1600 40 .02 40 2
fraesen quer 1600 36 .025 30 2
zylinder quer 1920 36 .025 48 2'
sagen() { echo "$(date +%H:%M) $*"; }
menge() { find "$1" -name '[0-9]*.png' 2>/dev/null | wc -l; }
web() { nice -n 10 "$PY" web.py "$@" 2>&1 | grep -aE --line-buffered '^BILD|^FERTIG|Traceback|Error:' || true; }

while read -r n f b p s k stufen; do
  grep -qx "$n-$f" "$A/fertig.txt" && continue
  [ "$ZAHL" -gt 0 ] || break
  sagen "BEGINN $n-$f"; q=$A/roh/$n-$f; mass=(--format "$f" --breite "$b" --proben "$p" --schwelle "$s")
  [ "$(menge "$q")" = "$k" ] || web "$n" "${mass[@]}" --ziel "$q" --bilder "$k"
  for i in $(seq "$stufen"); do
    [ "$(menge "$q")" = "$k" ] || { sagen "LÜCKE $n-$f: $(menge "$q") von $k"; exit 1; }
    z=$A/stufe/$n-$f-$i; k=$((2 * k - 1)); sagen "STUFE $i $n-$f: $(nice -n 10 "$PY" verdoppeln.py "$q" "$z")"
    [ "$(menge "$z")" = "$k" ] || web "$n" "${mass[@]}" --ziel "$z" --bilder "$k"
    q=$z
  done
  [ "$(menge "$q")" = "$k" ] || { sagen "LÜCKE $n-$f: $(menge "$q") von $k"; exit 1; }
  ln -sfn "$q" "$A/fein/$n-$f"; echo "$n-$f" >> "$A/fertig.txt"; sagen "FEIN $n-$f $k"; ZAHL=$((ZAHL - 1))
done <<< "$LISTE"
sagen ENDE
