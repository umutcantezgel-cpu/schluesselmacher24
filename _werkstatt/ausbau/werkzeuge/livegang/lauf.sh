#!/usr/bin/env bash
# Livegang-Prüfung nach einem Fast-Forward von main (nur lesend, höchstens ein Abruf je Sekunde; entstanden in LG20).
# Aufruf: bash _werkstatt/ausbau/werkzeuge/livegang/lauf.sh <dpl-Kennung des neuen Deployments> <ordner Grundlinie> <ordner neu>
# Die Grundlinie ziehst du VOR dem Push mit http.mjs; beide Ordner liegen außerhalb des Repos (Scratchpad), das HTML ist groß.
# Ablauf: warten, bis die Startseite die neue Kennung trägt (alle 20 s, höchstens 15 min), dann http.mjs, vergleich.mjs,
# vergleich-tief.mjs, robots.txt gegen die Grundlinie und die fünf Nebendomains (müssen mit 308 auf www leiten).
set -u
D="$1"; ALT="$2"; NEU="$3"
B=https://www.schluesselmacher24.de
H="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$NEU"
echo "Start $(TZ=Europe/Berlin date +%H:%M:%S)"
GEFUNDEN=
for i in $(seq 1 45); do
  if curl -s --max-time 20 -A 'Mozilla/5.0 (X11; Linux x86_64) Livegang-Pruefung' "$B/" | grep -q "$D"; then
    echo "Neues Deployment ausgeliefert ab $(TZ=Europe/Berlin date +%H:%M:%S) (Versuch $i)"; GEFUNDEN=1; break
  fi
  sleep 20
done
[ -z "$GEFUNDEN" ] && { echo "Deployment nach 15 min nicht ausgeliefert"; exit 3; }
node "$H/http.mjs" "$B" "$NEU" > "$NEU/http.txt" 2>&1; RC=$?; echo "http Ende $(TZ=Europe/Berlin date +%H:%M:%S) exit $RC"
node "$H/vergleich.mjs" "$ALT" "$NEU" > "$NEU/vergleich.txt" 2>&1; echo "vergleich exit $?"
node "$H/vergleich-tief.mjs" "$ALT" "$NEU" > "$NEU/vergleich-tief.txt" 2>&1; echo "vergleich-tief exit $?"
sleep 1.1; curl -s --max-time 20 -D "$NEU/robots.kopf" -o "$NEU/robots.txt" "$B/robots.txt"
if [ -f "$ALT/robots.txt" ]; then cmp -s "$ALT/robots.txt" "$NEU/robots.txt" && echo "robots.txt gleich Grundlinie" || echo "robots.txt ANDERS"; fi
for d in schluesselmacher-24.de schluesselmacher24.com schluesselmacher24.de www.schluesselmacher-24.de www.schluesselmacher24.com; do
  sleep 1.1; echo "Domain $d: $(curl -s -o /dev/null --max-time 20 -w '%{http_code} -> %{redirect_url}' "https://$d/")"
done
echo "Ende $(TZ=Europe/Berlin date +%H:%M:%S)"
