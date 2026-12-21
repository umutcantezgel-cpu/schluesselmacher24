#!/usr/bin/env bash
# Gestufte Prüftore (A-194 Ü3, Muster aus K-Aqua tor-a/tor-b, für sm24 neu geschnitten).
#
#   tore.sh a            Stufe A, schnell, vor jedem Commit: Typprüfung, ESLint der berührten Dateien,
#                        Tests zu den berührten Dateien samt Bewegungsregister, Selbsttests berührter Werkzeuge.
#   tore.sh b [--db]     Stufe B, vor jedem Livegang, am Arbeitsbaum: Typprüfung, ESLint gesamt, alle Unit-Tests
#                        (mit --db auch die Datenbanktests), Selbsttests der Werkzeuge, Build, JS-Budget,
#                        Vorab-Kollision, Server neu, Browserblick bei 390/1440 px, Rundgang aller Seitenarten
#                        (Konsole, Hydration, CLS), Onpage streng über die Sitemap.
#
# Alles über die Datenweiche. Stufe B ersetzt .next und startet den Server auf Port 3000 neu: nicht laufen lassen,
# solange ein anderer Lauf den Server liest. Protokolle je Schritt unter _werkstatt/ausbau/daten/tore/<stufe>-<zeit>/
# (nicht versioniert); die Ausgabe ist die Kurzfassung. Rückgabewert 0 nur, wenn jeder Schritt grün ist.
set -uo pipefail
cd "$(dirname "$0")/../../.." || exit 2
STUFE="${1:-}"; shift || true
DB=0; for arg in "$@"; do [ "$arg" = "--db" ] && DB=1; done
case "$STUFE" in a|b) ;; *) echo "Aufruf: tore.sh a | tore.sh b [--db]" >&2; exit 2;; esac

W=_werkstatt/ausbau/werkzeuge
WEICHE="$W/sicher.sh"
ORDNER="_werkstatt/ausbau/daten/tore/$STUFE-$(TZ=Europe/Berlin date +%Y%m%d-%H%M)"
mkdir -p "$ORDNER" && chmod a+rwx "$ORDNER"
export NODE_PATH=/opt/node22/lib/node_modules
ROT=0

schritt() { # Name Datei Befehl…
  local name="$1" datei="$ORDNER/$2.log" start; shift 2; start=$(date +%s)
  "$@" >"$datei" 2>&1; local code=$?
  echo "EXIT $code" >>"$datei"
  if [ "$code" -eq 0 ]; then echo "grün · $name · $(( $(date +%s) - start )) s"
  else echo "ROT  · $name · $(( $(date +%s) - start )) s · $datei"; sed 's/\x1b\[[0-9;]*m//g' "$datei" | tail -8 | sed 's/^/       /'; ROT=1; fi
}

# Geändert heißt: gegenüber HEAD verändert oder neu (vorgemerkt oder nicht), ohne Gelöschtes.
geaendert() { { git diff --no-renames --name-only --diff-filter=d HEAD; git ls-files -o --exclude-standard; } | sort -u; }

if [ "$STUFE" = a ]; then
  mapfile -t DATEIEN < <(geaendert)
  echo "Stufe A · HEAD $(git rev-parse --short HEAD) · ${#DATEIEN[@]} berührte Dateien · $ORDNER"
  CODE=(); for f in "${DATEIEN[@]}"; do case "$f" in *.ts|*.tsx|*.mjs|*.js) CODE+=("$f");; esac; done
  schritt "Typprüfung" tsc "$WEICHE" --json -- npx tsc --noEmit
  if [ "${#CODE[@]}" -gt 0 ]; then
    # --no-warn-ignored: Dateien, die die Konfiguration bewusst ausschließt (_werkstatt), sind kein Fehler.
    schritt "ESLint (berührte Dateien)" eslint "$WEICHE" --json -- npx eslint --max-warnings 0 --no-warn-ignored "${CODE[@]}"
    # „related“ statt „--changed“: Die Weiche läuft als ubuntu, und dort findet Vitest das Git-Verzeichnis nicht.
    schritt "Tests zu den Änderungen" vitest "$WEICHE" --json -- npx vitest related --run --passWithNoTests "${CODE[@]}"
  fi
  schritt "Bewegungsregister und -eigenschaften" register "$WEICHE" --json -- npx vitest run \
    src/lib/bewegungsregister.test.ts src/lib/bewegung-eigenschaften.test.ts
  if printf '%s\n' "${DATEIEN[@]}" | grep -q "^$W/"; then
    schritt "Selbsttests der Werkzeuge" werkzeuge "$WEICHE" --json -- node --test "$W/tore.test.mjs" "$W/onpage.test.mjs"
    schritt "Selbsttest der Sichtprüfung" sicht node "$W/livegang/browser/sichtpruefung-selbsttest.cjs"
  fi
else
  echo "Stufe B · HEAD $(git rev-parse --short HEAD) · $ORDNER"
  schritt "Typprüfung" tsc "$WEICHE" --json -- npx tsc --noEmit
  schritt "ESLint gesamt" eslint "$WEICHE" --json -- npx eslint . --max-warnings 0
  schritt "Unit-Tests" vitest "$WEICHE" --json -- npx vitest run
  [ "$DB" -eq 1 ] && schritt "Datenbanktests" db "$WEICHE" --pg -- npx vitest run -c vitest.db.config.ts
  schritt "Selbsttests der Werkzeuge" werkzeuge "$WEICHE" --json -- node --test "$W/tore.test.mjs" "$W/onpage.test.mjs"
  schritt "Selbsttest der Sichtprüfung" sicht node "$W/livegang/browser/sichtpruefung-selbsttest.cjs"
  schritt "Build" build env SM24_INDEXIERUNG=an "$WEICHE" --json -- npm run build
  schritt "JS-Budget (Ratsche je Route)" budget "$WEICHE" --json -- npm run -s gate:budget
  schritt "Vorab-Kollision" kollision "$WEICHE" --json -- npm run -s gate:kollision
  schritt "Server neu" server "$W/server.sh" neu
  schritt "Browserblick 390/1440 px" ansehen env ORDNER="$ORDNER/fotos" node .claude/skills/verify/ansehen.cjs \
    / /autoschluessel /schluessel-nach-code /gleichschliessende-zylinder /schliessanlagen /elektronische-zutrittsloesungen \
    /shop /artikel/bks-detect3000 /warenkorb /kasse /kundenservice /informationsportal/lexikon /ratgeber
  schritt "Rundgang aller Seitenarten (Konsole, Hydration, CLS)" rundgang node "$W/livegang/browser/rundgang.cjs"
  schritt "Onpage streng (Sitemap)" onpage "$WEICHE" --json --als-root -- node "$W/onpage.mjs" --streng --ausgabe "$ORDNER/onpage"
fi

if [ "$ROT" -eq 0 ]; then echo "Stufe $STUFE GRÜN · $ORDNER"; else echo "Stufe $STUFE ROT · $ORDNER"; exit 1; fi
