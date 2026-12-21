# Los L03 · Die 12 Kern-Fahrzeugsegmente (aus `content/vehicles.json`)

Gehört zu `../START-CHROME.md` (5 bestehende Gemini-Tabs wiederverwenden; **keine** neuen Tabs öffnen!).
**WICHTIG:** Alle 12 Zeilen haben `W = ja` → **NIEMALS in `K3` (`/u/9/`)!**
**Rechtshinweis (`R12`):** Die Prompts erzeugen bewusst **logofreie, nicht-markengeschützte Studio-Fahrzeuge** passend zum jeweiligen deutschen Pkw-Segment (`content/vehicles.json`). Echte Herstellerlogos/Markenabbildungen erst nach Freigabe des Inhabers (`OFFEN-FUER-INHABER.md`).

| Nr | ID | Segment (`vehicles.json`) | Format | W | Hände | Prompt-Quelle | Inline-Kurzbeschreibung (identische Studio-Optik!) |
|---|---|---|---|---|---|---|---|
| 1 | A01 | `volkswagen` | 4:3 | ja | nein | `../p/A01.txt` | Compact five-door hatchback car, metallic slate grey, front three-quarter view facing left, smooth unbadged grille, blank licence plate, pure white studio background #FFFFFF, soft subtle contact shadow under tyres |
| 2 | A02 | `bmw` | 4:3 | ja | nein | `../p/A02.txt` | Executive sport sedan, deep midnight blue metallic, front three-quarter view facing left, unbadged smooth front, blank licence plate, pure white studio background #FFFFFF, soft subtle contact shadow |
| 3 | A03 | `mercedes-benz` | 4:3 | ja | nein | `../p/A03.txt` | Luxury midsize sedan, crisp satin silver metallic, front three-quarter view facing left, completely blank unbadged grille, blank licence plate, pure white studio background #FFFFFF, soft subtle contact shadow |
| 4 | A04 | `audi` | 4:3 | ja | nein | `../p/A04.txt` | Modern sleek station wagon estate car, graphite metallic grey, front three-quarter view facing left, smooth unbadged grille, blank licence plate, pure white studio background #FFFFFF, soft subtle contact shadow |
| 5 | A05 | `opel` | 4:3 | ja | nein | Inline-Template unten | Practical compact family five-door hatchback, crisp ocean blue metallic, front three-quarter view facing left, unbadged grille, blank plate |
| 6 | A06 | `ford` | 4:3 | ja | nein | Inline-Template unten | Modern dynamic compact hatchback, warm steel grey metallic, front three-quarter view facing left, unbadged grille, blank plate |
| 7 | A07 | `skoda` | 4:3 | ja | nein | Inline-Template unten | Spacious modern midsize estate wagon, pearl white-silver metallic, front three-quarter view facing left, unbadged grille, blank plate |
| 8 | A08 | `seat` | 4:3 | ja | nein | Inline-Template unten | Angular sporty compact hatchback, muted crimson-anthracite metallic, front three-quarter view facing left, unbadged grille, blank plate |
| 9 | A09 | `renault` | 4:3 | ja | nein | Inline-Template unten | Rounded urban subcompact five-door car, soft titanium grey metallic, front three-quarter view facing left, unbadged grille, blank plate |
| 10 | A10 | `toyota` | 4:3 | ja | nein | Inline-Template unten | Clean modern hybrid compact hatchback, cool glacier silver metallic, front three-quarter view facing left, unbadged grille, blank plate |
| 11 | A11 | `fiat` | 4:3 | ja | nein | Inline-Template unten | Small rounded European city car, pastel warm cream-grey, front three-quarter view facing left, unbadged grille, blank plate |
| 12 | A12 | `hyundai` | 4:3 | ja | nein | Inline-Template unten | Modern sleek crossover compact SUV, dark steel bronze-grey, front three-quarter view facing left, unbadged grille, blank plate |

## Copy-Paste-Template für `A05`–`A12` (und spätere Erweiterung auf `fahrzeugkatalog.json`)

Ersetze `[VEHICLE_DESCRIPTION]` mit der englischen Beschreibung aus der Tabelle (später auch Motorrad, Roller, Transporter etc. aus `content/fahrzeugkatalog.json`, 138 Marken / 2.987 Modelle):

```text
Generate exactly one studio photograph on a pure solid white background (#FFFFFF) right up to all four edges. Subject: [VEHICLE_DESCRIPTION]. Camera: clean eye-level front three-quarter angle facing left, generous white margin on all four sides, vehicle centered cleanly. Lighting: soft diffused neutral daylight studio lighting with crisp subtle reflections along the bodywork and only a soft natural contact shadow directly underneath the tyres. Strict rules: absolutely NO brand logo, NO emblem, NO badge, NO grille logo, NO letters, NO numbers, NO text, NO licence plate characters, NO watermark, NO driver, NO people, NO interior reflection of faces, NO background horizon, NO grey floor, NO vignette, NO lighting equipment. Aspect ratio 4:3.
```

Ergebnis-ZIP: **`medien-L03.zip`** + **`protokoll-L03.txt`**.
