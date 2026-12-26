# Filmbaukasten für Reels und Trailer

Baut aus einem Drehbuch fertige Videos mit Sprecherstimme: 20 Reels (1080 × 1920), den Launch-Trailer hochkant und quer
(1920 × 1080) und einen kurzen Teaser. Videos, Tonspuren, Modelle und 3D-Bildfolgen liegen nicht im Repo, nur die Quelltexte.

| Datei | Aufgabe |
| --- | --- |
| `drehbuch.py` | Text, Stimme, Schlagzeile und Bilder je Satz. Hier entsteht ein neues Video. |
| `sprechen.py` | Sprachaufnahme mit den Katalogstimmen aus dem Repo `sprache-und-wort` (Qwen3-TTS Base, CPU). |
| `worte.py` | Stille kürzen, Tempo, Wortzeiten für die Untertitel; meldet Sätze, deren Wortlaut abweicht. |
| `fotos.py` | Fotos aus `_werkstatt/social/motive-katalog.json` mit Tiefenkarte (Depth Anything V2 small). |
| `seiten.cjs`, `berater.cjs` | Handyaufnahmen der echten Website (nur lesend). |
| `plan.py` | Zeitplan: Sätze, Schnitte, Listen, Schlussbild. |
| `film.py`, `zeichnen.py` | Bild: Kamerafahrten mit Tiefe, 3D-Szenen, Handy, Grafiken, Schrift, Untertitel, Titelbild. |
| `ton.py`, `klang.py`, `master.sh` | Musik und Klänge aus Formeln, Stimme, Mischung, −14 LUFS. |
| `ein.sh <name>` | Ein Video vollständig rechnen (Bild, Ton, Titelbild, fertige Datei). |
| `nurton.sh <name>` | Nur den Ton neu mischen, Bild unverändert übernehmen. |
| `texte.py` | Beitragstexte für Instagram, Facebook, TikTok und YouTube. |
| `szenen3d/` | Blender-Szenen (bpy) der 3D-Bildfolgen. |

## Regeln

- Nur belegte Fakten aus `content/`, keine Preise, keine erfundenen Zahlen oder Kundenstimmen.
- Das Schlussbild nennt „Stimme, Bilder und 3D computergeneriert“; beim Hochladen den KI-Hinweis einschalten.
- Zahlen und Kürzel in `s=` ausschreiben, wenn die Stimme sie falsch liest.

## Ablauf

Alles in einen Arbeitsordner außerhalb des Repos kopieren (Pfade in den Skripten anpassen), Pakete `qwen-tts`, `faster-whisper`,
`onnxruntime`, `opencv-python-headless`, `skia-python`, `uharfbuzz`, `scipy`, `soundfile` installieren, dann:
`sprechen.py` → `worte.py` → `fotos.py` → `plan.py` → `ein.sh <name>`.
