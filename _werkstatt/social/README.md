# Social-Media-Paket · Schlüssel Schmiede Wetzlar (A-184)

Drei Posts am Tag vom 01.01. bis 31.03.2027 (270 Plätze) für Instagram, Facebook, LinkedIn und das Google-Profil.
Jede Sachaussage stammt aus geprüftem Bestand (sm24 `content/`, Seiten der Schmiede) und ist je Post wörtlich belegt.
Gemini erzeugt nur das Foto ohne Schrift. Schrift, Logo, Kontaktzeile und KI-Hinweis setzt der Baukasten.

## Ablauf

| Schritt | Werkzeug | Ergebnis |
|---|---|---|
| 1 Kalender | `python3 -I werkzeuge/kalender.py 2027-01-01 2027-03-31` | `plan/slots.json`: Platz, Säule, Serie, Quelle, Saison, Textzone |
| 2 Texte | Workflow mit `vorlagen/SCHREIBEN.md`; je Platz `werkzeuge/schreibhilfe.py zeige/pruefe` | `texte/<ID>.json` |
| 3 Prompts und Lose | `python3 -I werkzeuge/erzeugen.py` | `p/<ID>.txt` (300–750 Zeilen), `p/<ID>-zeile.txt`, `lose/L01–L09.md`, `plan/plan-2027-q1.json/.csv` |
| 4 Bilder | `START-CHROME.md` in Claude in Chrome, alle Gemini-Konten gleichzeitig | ZIP je Los mit Protokoll |
| 5 Annahme | `python3 -I werkzeuge/annahme.py social-L01.zip`; ohne Protokoll `annahme.py --zuordnung liste.tsv` (Bild, ID, Notiz je Zeile) | `eingang/<ID>.<ext>`, Kontaktbogen zum Prüfen; Abgelehntes nach `eingang/abgelehnt/` |
| 5b Rest | `python3 -I werkzeuge/rest.py` | `lose/R01.md` … nur Zeilen ohne angenommenes Bild, mit Ablehnungsgrund; `bilder/BEREIT.csv` mit allen fertigen Posts |
| 6 Setzen | `node werkzeuge/komponieren.mjs [ID …]` (Node 26, Playwright) | `bilder/<ID>/`: feed, story, google, Folien, Karussell-PDF |
| 7 Veröffentlichen | nur nach ausdrücklichem OK des Inhabers | Plan-CSV mit fertigen Texten je Kanal und Bildpfaden |

`eingang/` und `bilder/` stehen nicht im Arbeitsbranch. Die fertigen Bilder kommen mit `werkzeuge/ablegen.sh "Text"` in den eigenen Branch
`claude/social-posts`, damit das Website-Repo und seine Deployments schlank bleiben.

## Formate

| Kanal | Bild | Text |
|---|---|---|
| Instagram, Facebook | Feed 1080×1350 (4:5), Karussell als Folien 1080×1350 | `text.instagram`, `text.facebook` |
| Story (Instagram, Facebook) | 1080×1920 | `story_text` steht im Bild |
| LinkedIn (Profil Mina Saad) | Feed 1080×1350, Karussell als PDF | `text.linkedin` |
| Google-Profil | 1200×900 | `text.google` |

Gemini liefert ein Master-Foto im Format 3:4 mit ruhiger Textzone und Rand für alle Zuschnitte.

## Regeln, die der Prüfer erzwingt (`werkzeuge/pruefen.py`)

- Längen je Feld, Karussell mit 3 bis 5 Folien, Hashtag-Form.
- Gesperrt: Erreichbarkeit (24/7, rund um die Uhr, nachts, Feiertag, Notdienst) bis zur Freigabe des Inhabers,
  Preise, Versprechen, Auszeichnungen, Bewertungen, erfundene Erlebnisse, Angstmache, Floskeln, „MS Schlüsseldienst“.
- Jede Zahl und jede Herstellermarke muss in der Quelle stehen. Jedes Zitat in `belege` steht wörtlich in Quelle oder
  Fakten.
- Berechtigungsnachweis bei Schlüsseln, Öffnungen und Autoschlüsseln (R13).
- Motiv: Englisch, ASCII, keine Ziffern, keine Personen- oder Schriftwörter, keine Marken; nicht zu ähnlich zu
  Nachbarplätzen. Prompt: gültiges JSON, 300 bis 750 Zeilen, ASCII, keine Kennung.

## Offen beim Inhaber

1. Wortlaut der Erreichbarkeit (bis dahin keine Notdienst- oder Zeitangaben in Posts).
2. Hausnummer: Vorgabe vom 15.12.2026 ist Langgasse 61, die Schmiede-Daten nennen teils 70. Posts nennen nur „Laden in der Langgasse in Wetzlar“, bis die Schmiede-Seite überall 61 zeigt.
3. Adresse des Google-Profils; ohne sie bleiben die Google-Texte vorbereitet.
4. Gründungsjahr 2025 bestätigen (bis dahin nicht in Posts).
5. Welches Logo in Posts gilt (gesetzt ist das Emblem `logo-brand-dunkel.svg`) und ob es einen Slogan gibt.
6. LinkedIn: drei Posts am Tag auf einem persönlichen Profil sind viel; Vorschlag ein Post am Tag (Platz 2).
7. Tresoröffnung: Reicht der Ausweis (AGB 2.4), oder braucht es einen Eigentumsnachweis (Schmiede-Frage M-77 (8))? Bis dahin nennt der Tresor-Post nur den Ausweis.
