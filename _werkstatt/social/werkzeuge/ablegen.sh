#!/usr/bin/env bash
# Legt die fertig gesetzten Posts (bilder/, gitignored) als Commit in den Branch claude/social-posts, ohne den
# Arbeitsbaum oder den Arbeitsbranch zu berühren: Baum = aktueller HEAD + bilder/, Eltern = bisherige Spitze von
# claude/social-posts (falls vorhanden) und HEAD. Damit bleibt jeder Push ein Fast-Forward.
#   werkzeuge/ablegen.sh "Kennung und kurzer Text"
set -euo pipefail
NACHRICHT=${1:?Commit-Text fehlt}
ZIEL=claude/social-posts
cd "$(git rev-parse --show-toplevel)"
test -f _werkstatt/social/bilder/BEREIT.csv || { echo "bilder/BEREIT.csv fehlt: erst werkzeuge/rest.py"; exit 1; }
INDEX=$(mktemp)
trap 'rm -f "$INDEX"' EXIT
GIT_INDEX_FILE=$INDEX git read-tree HEAD
GIT_INDEX_FILE=$INDEX git add -f _werkstatt/social/bilder
BAUM=$(GIT_INDEX_FILE=$INDEX git write-tree)
ELTERN=(-p HEAD)
if git fetch -q origin "$ZIEL" 2>/dev/null; then
  SPITZE=$(git rev-parse FETCH_HEAD)
  if [ "$(git rev-parse "$SPITZE^{tree}")" = "$BAUM" ]; then echo "unverändert gegenüber $ZIEL"; exit 0; fi
  ELTERN=(-p "$SPITZE" -p HEAD)
fi
COMMIT=$(printf '%s\n' "$NACHRICHT" | git commit-tree "$BAUM" "${ELTERN[@]}" -F -)
git push origin "$COMMIT:refs/heads/$ZIEL"
echo "$ZIEL → $COMMIT"
