# Los L05 · Videos & Frame-Animationen

Gehört zu `../START-CHROME.md` (5 bestehende Gemini-Tabs wiederverwenden; **keine** neuen Tabs öffnen!).
**Wichtig:** Falls ein Konto-Tab **kein Video-Werkzeug (Veo)** anbietet, nutze die Spalte **„Frame-Fallback“** und erzeuge Start-, Mittel- und Endframe als separate `16:9`-Bilder (`<ID>-F1`, `<ID>-F2`, `<ID>-F3`)! Notiere `fallback-frames` im Protokoll.

| Nr | ID | Typ | Format | W | Hände | Motiv / Animation | Frame-Fallback (wenn kein Video-Tool) |
|---|---|---|---|---|---|---|---|
| 1 | V01 | video | 16:9 | nein | nein | Unbadged slate-grey compact car smoothly glides in from right to center in a calm dark matte studio, stops cleanly, soft rim lighting (für Frame-für-Frame-Einbau!) | 3 Stills (`V01-F1` rechts einfahrend, `V01-F2` halb im Bild, `V01-F3` zentriert gestoppt) |
| 2 | V02 | video | 16:9 | ja | nein | Clean technical cutaway animation of a euro profile cylinder: a brass key slowly slides in and pushes spring-loaded brass pins up to align smoothly at the shear line (kein Matrix-Look!) | 3 Stills (`V02-F1` Schlüssel vor Kanal, `V02-F2` halb eingeschoben / Stifte versetzt, `V02-F3` voll eingeschoben / Scherlinie exakt ausgerichtet) |
| 3 | V03 | video | 16:9 | ja | nein | Smooth horizontal X-ray wipe transition revealing the interior hardened steel bridge and pin chamber of a modular satin-nickel profile cylinder | Nutzt `Z02` (Start) & `Z02-X` (Ende) — CSS/SVG-Masken-Wipe reicht im Code! |
| 4 | V04 | video | 16:9 | nein | ja | Calm tutorial clip on pale wooden table: hands place a house key flat (side 1), flip it smoothly (side 2), then tilt to show the key tip front-on toward camera | 3 Stills (`V04-F1` Seite 1 oben, `V04-F2` gewendet Seite 2, `V04-F3` Spitze frontal zur Kamera) |

Prompt-Dateien: `../p/V01.txt` bis `../p/V04.txt`.
Ergebnis-ZIP: **`medien-L05.zip`** + **`protokoll-L05.txt`**.
