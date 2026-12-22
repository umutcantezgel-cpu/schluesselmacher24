# Start-Prompt · Claude in Chrome · Medien-Paket (ZIP-Library, 5 bestehende Gemini-Tabs)

> **Wichtig:** Diesen gesamten Text in **Claude in Chrome** einfügen. Die **5 Gemini-Accounts sind bereits in einer bestehenden Chrome-Tab-Gruppe geöffnet** — **KEINE neuen Tabs öffnen!**

---

## Auftrag

Erzeuge mit den **5 bereits geöffneten Gemini-Tabs in der bestehenden Tab-Gruppe** für jede Zeile der Lose `L01` bis `L05` (`_werkstatt/meeting-2026-12-21/medien-paket/lose/`) genau **ein hochwertiges Bild bzw. Video/Frame-Set**, prüfe jedes Ergebnis streng und lade nur bestandene Dateien herunter.

Arbeite **ohne Rückfragen im Loop durch**, bis alle Lose fertig sind oder alle 5 Konten ihr Limit erreicht haben.
Sonst tust du nichts: nichts hochladen, nichts teilen oder posten, keine Einstellungen ändern, keine Konten anlegen, **keine E-Mail-Adressen notieren**, nichts kaufen.

---

## 1 · Bestehende Tab-Gruppe wiederverwenden (PFLICHT — keine neuen Tabs!)

**Absolute Regel:** **Öffne KEINEN neuen Tab** für Gemini (`new_page` / `tabs_create` für Gemini ist verboten!). Nutze **ausschließlich die 5 bereits geöffneten Gemini-Tabs in der bestehenden Tab-Gruppe**.

1. Lies zu Beginn einmal die **offenen Tabs in der aktuellen Tab-Gruppe** aus (`tabs_context` o. Ä.).
2. Ordne die 5 offenen Tabs anhand ihrer URL-Nummer (`/u/N/`) exakt `K1` bis `K5` zu:

| Konto | Erwartete URL (Referenz aus `runde4`) | Besonderheit |
|---|---|---|
| K1 | `gemini.google.com/u/2/app` | normal nutzbar |
| K2 | `gemini.google.com/u/7/app` | normal nutzbar |
| K3 | `gemini.google.com/u/9/app` | **Macht weiße Flächen grau → NIEMALS für `W`-Zeilen (reinweiß / Freisteller) verwenden!** |
| K4 | `gemini.google.com/u/1/app` | normal nutzbar |
| K5 | `gemini.google.com/u/8/app` | normal nutzbar |

3. **Falls ein Tab in der Tab-Gruppe eine andere `/u/N/`-Nummer trägt:** Nicht blind ignorieren und keinen neuen Tab öffnen — ordne die 5 tatsächlich offenen Gemini-Tabs in der Gruppe der Reihe nach als `K1`–`K5` zu und notiere einmal `Tab-Zuordnung: K1=/u/X, K2=/u/Y, …` (ohne E-Mail-Adressen!).
4. **Prompt-Abruf ohne neuen Gemini-Tab:** Lies die Prompt-Dateien über die Raw-GitHub-URLs **nur falls nötig in einem einzigen bereits freien Info-Tab** — falls in der Tab-Gruppe kein Info-Tab existiert, lies sie direkt aus den Inline-Prompts/Tabellen in den Losen oder frage nicht, sondern nutze **genau einen** temporären GitHub-Lese-Tab (niemals neue Gemini-Tabs!).
5. **Modellwahl:** Vor dem ersten Auftrag je Tab das stärkste verfügbare **Pro-Modell** wählen. Steht nur „Lite“ oder „Flash-Lite“ bereit → Konto ruht (Abschnitt 6).
6. **Downloads:** Bitte den Nutzer **einmalig zu Beginn**, Downloads von `gemini.google.com` zuzulassen (ändere selbst keine Browser-Einstellung).

---

## 2 · Paralleler Takt (alle 5 offenen Tabs gleichzeitig)

- Ein **Durchgang** geht reihum durch die 5 offenen Konto-Tabs: `K1 → K2 → K3 → K4 → K5 → K1 …`.
- In jedem Tab zuerst prüfen, ob ein laufender Auftrag fertig ist:
  - **Fertig:** prüfen (Abschnitt 4) → bei Bestehen herunterladen (Originalgröße) und sofort Protokollzeile schreiben → nächste Zeile absenden.
  - **Rechnet noch:** sofort weiter zum nächsten Konto-Tab (nicht warten/blockieren!).
- **Tab-Zustand:** Pro Konto immer nur **1 Auftrag gleichzeitig**; im selben Konto **mindestens 60 Sekunden** zwischen zwei Sendungen.
- **Neuer Chat im selben Tab:** Für jede neue Aufgabe im **bestehenden Konto-Tab** auf **„Neuer Chat“** klicken (also kein neuer Browser-Tab!).
- **Einzige Ausnahme `M10` (Los `L01`):** direkt nach dem bestandenen `M09` im **selben Chat** absenden, weil es denselben Schlüssel gewendet zeigt. Fällt `M10` durch, `M09` und `M10` zusammen im nächsten Konto-Tab neu erzeugen; das zählt als 2. Versuch.
- **Freisteller / weißer Hintergrund (`W`):** **Niemals in `K3` (`/u/9/`)!** Überspringe `K3` für `W`-Zeilen und gib sie an `K1`, `K2`, `K4` oder `K5`.
- **Zweiter Versuch** läuft immer in einem **anderen** offenen Konto-Tab als der erste.
- **Download-Abstand:** Mindestens **5 Sekunden** zwischen zwei Downloads, und direkt nach jedem Download sofort eine Protokollzeile schreiben, damit die Dateizeiten die Zuordnung eindeutig machen.

---

## 3 · Ablauf je Zeile (Bild vs. Video/Animation)

### A · Bild-Zeilen (`L01`–`L04` sowie Keyframe-Zeilen in `L05`)
1. Prompt holen (`https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/claude/meeting-paket-2026-12-21/_werkstatt/meeting-2026-12-21/medien-paket/p/` + `<ID>.txt` — alternativ inline im Los-Dokument).
2. Im freien Konto-Tab: **„Neuer Chat“** → Werkzeug **„Bild erstellen“** → gewünschtes **Format** (`1:1`, `4:3`, `16:9` oder `9:16`) einstellen.
3. Prompt **vollständig und unverändert** einfügen, Anfang und Ende prüfen, absenden.
4. Auf Rückfragen von Gemini **nicht** antworten (Abschnitt 6).
5. Nach max. 3 Minuten prüfen (Abschnitt 4):
   - **Bestanden:** über Download-Pfeil (Originalgröße) herunterladen, **nie ins Bild klicken**. Sofort protokollieren.
   - **Genau 1 korrigierbarer Fehler (Abschnitt 5):** Korrektursatz genau **1×** wörtlich im selben Chat senden und erneut prüfen.
   - **Sonst:** 2. Versuch im nächsten freien Konto-Tab (bei `W` nicht `K3`). Fällt auch der durch → `zurückgestellt`.

### B · Video-Zeilen (`V01`–`V04` in `L05`)
1. Prüfe, ob das aktive Konto-Tab das **Video-Werkzeug (Veo / Video erstellen)** anbietet.
   - **Ja:** Prompt aus `p/<ID>.txt` einfügen, Format `16:9` wählen, warten (max. 6 Minuten), auf Ruckler/Text/Logos/Verzerrungen prüfen, `.mp4` herunterladen.
   - **Nein (kein Video-Werkzeug im Konto):** **Nicht abbrechen!** Nutze die in `L05` notierten **Frame-/Keyframe-Alternativen** (Start-, Mittel-, Endframe als `Bild erstellen` in `16:9` — mit Hinweis `fallback-frames` im Protokoll!).

---

## 4 · Strenge Qualitätsprüfung

Jedes Ergebnis in Großansicht prüfen (Tab zoomen erlaubt; **nie** ins Bild klicken):

1. **Keine Schrift, Zahlen, Logos, Embleme, Wasserzeichen:** keine Markenlogos, keine Kennzeichen, keine Hausnummern, keine Tastensymbole, keine Beschriftungen auf Schlüsseln oder Karten (Ausnahme: nur wenn die Zeile ausdrücklich neutrale Fantasie-Beschriftung wie `GHS`/`HGS` oder abstrakten Beispielcode verlangt — sonst **0 Schrift**!). Kleines App-eigenes Gemini-Eckzeichen ist erlaubt (im Protokoll `Zeichen` vermerken, nicht beschneiden).
2. **Keine Personen / Gesichter** (auch nicht gespiegelt). Hände nur, wenn die Spalte `Hände` = `ja` sagt: genau **5 Finger**, keine Ringe, keine Uhr, kein Gesicht/Körper jenseits der Unterarme.
3. **Mechanik & Motivlogik:** Schlüssel haben korrekte Reide und gefrästen Bart (nur Rohling `Z04` darf glatt sein!). Profilzylinder haben echtes Europrofil, keine schwebenden oder verschmolzenen Teile, korrekte Anzahl laut Zeile.
4. **Freisteller (`W`):** Hintergrund bis an alle 4 Ränder **rein weiß (`#FFFFFF`)** — kein Grauschleier, keine Vignette, keine Lichttechnik!
5. **Echtheitswirkung:** Echte Studio-/Dokumentarfotografie (kein Plastik-/Wachs-/CGI-Glanz). Bei X-Ray-Paaren (`Z01`/`Z01-X`, `Z02`/`Z02-X`) müssen Perspektive, Länge und Proportionen **exakt übereinstimmen**, damit sie im Hover übereinanderliegen können!
6. **Rechtssicherheit (`R12`):** Keine Warner-Bros.-/Matrix-Optik, keine Comicfiguren, keine erkennbaren geschützten Fremdmarken-Embleme.

Im Zweifel gilt eine Datei als **nicht bestanden**.

---

## 5 · Korrektursätze (genau 1× wörtlich im selben Chat)

| Kürzel | Fehler | Satz (wörtlich senden) |
|---|---|---|
| `SCHRIFT` | Ungewollte Schrift, Ziffer, Logo | `Please edit this image: keep everything exactly as it is, but remove every letter, number, logo, emblem and stamped or engraved mark from all surfaces; the surfaces stay plain.` |
| `TASTEN` | Symbole auf Tasten | `Please edit this image: keep everything exactly as it is, but make every button completely smooth and blank. Remove all symbols, pictograms, arrows, dots, letters and embossed marks from all buttons.` |
| `WEISS` | Hintergrund grau/Verlauf (nur `W`) | `Please edit this image: keep the subject exactly as it is, but make the whole background pure white (#FFFFFF) right up to all four edges, with no grey floor, no vignette and no visible lighting equipment.` |
| `PERSON` | Person, Gesicht oder Spiegelbild | `Please edit this image: keep everything exactly as it is, but remove every person and every face completely, also in reflections and in the background.` |
| `HAND` | Hand unnatürlich / Schmuck | `Please edit this image: keep everything exactly as it is, but show only natural hands with five fingers each, without rings, watch or nail polish, and nothing of the body beyond the forearms.` |
| `AUFLAGE` | Teil schwebt / unmöglich platziert | `Please edit this image: keep everything exactly as it is, but make sure nothing floats: every object rests on a surface or is mounted in a physically plausible way, with a matching contact shadow.` |
| `BART` | Schlüsselbart glatt statt gefräst | `Please edit this image: keep everything exactly as it is, but give the key blade clearly milled cuts like a real cut key, not a smooth blank.` |
| `RAND` | Motiv angeschnitten | `Please edit this image: keep everything exactly as it is, but move the camera back slightly so that the whole subject sits well inside the frame with generous empty space on all four sides.` |

Bei **falschem Motiv, falscher Anzahl, X-Ray-Deckungsfehler, erkennbarem Markenlogo oder mehreren Fehlern gleichzeitig** → **kein** Korrektursatz, sondern sofort 2. Versuch im nächsten freien Konto-Tab!

---

## 6 · Fehler, Ablehnung & Limits

- **Technischer Fehler** (Rückfrage, Fehlerbox, Timeout 3 min Bild / 6 min Video): zählt nicht als Versuch → neuer Chat im nächsten offenen Konto-Tab. Nach 3 technischen Fehlern derselben Zeile → `zurückgestellt`. Nach 2 technischen Fehlern in Folge im selben Konto → Konto ruht 30 min.
- **Richtlinien-Ablehnung (Textantwort ohne Bild):** 1× in anderem Konto-Tab neu versuchen; bei 2. Ablehnung → `zurückgestellt` (Wortlaut notieren).
- **Limit / Lite-Downgrade / Captcha:**
  - Limit-Meldung → Konto ruht bis zur angezeigten Zeit (ohne Anzeige: 5 Std.).
  - Wechsel auf „Lite“ / „Flash-Lite“ → Konto ruht.
  - Captcha / ungewöhnlicher Datenverkehr → Konto ruht bis morgen.
  - Ruhen alle 5 offenen Tabs → Übergabe schreiben und sauber stoppen!

---

## 7 · Protokoll & ZIP-Übergabe

Nach jedem Download **sofort** eine Zeile in diesem Chat ausgeben:
`Nr · ID · Konto · ok · hh:mm:ss · Format · Kurze Beschreibung (5–8 Wörter)` (ggf. mit `Zeichen`, `fallback-frames`, `Korrektur KÜRZEL`).

Bei Zurückstellung:
`Nr · ID · zurückgestellt · Grund`

Am Ende jedes Loses (`L01` → `L05`) eine kompakte Übergabe mit allen Zeilen (`ok`, `zurückgestellt`, `offen`) sowie den Ruhezeiten der Konten ausgeben und den Nutzer bitten:
- Die neuen Downloads als **`medien-L01.zip`**, **`medien-L02.zip`**, **`medien-L03.zip`**, **`medien-L04.zip`**, **`medien-L05.zip`** zu packen,
- und die zugehörigen Protokollzeilen als **`protokoll-L01.txt`** … **`protokoll-L05.txt`** beizulegen (ohne E-Mail-Adressen!).

---

## 8 · Reihenfolge der Lose

Starte direkt mit **`L01`**, dann ohne Pause weiter mit **`L02` → `L03` → `L04` → `L05`**:

1. `L01-code-und-fotos.md` (10 Bilder) — Freisteller Code-Seite, Beispielbild Schlüsselcode & Briefkasten, Sicherungskarte, 3-Foto-Anleitung (Seite 1, Seite 2, Spitze von vorn)
2. `L02-zylinder-xray-und-schliessanlagen.md` — Profilzylinder, X-Ray-Schnittansicht-Paare, Rohling, GHS/HGS-Hierarchie, markenfreier Muster-Schließplan
3. `L03-autos-marken-12.md` — 12 Kernmarken-Studiofahrzeuge (neutral/logofrei, sauber für `vehicles.json`)
4. `L04-panik-zubehoer-und-icons.md` — Panikschloss-Funktionen `E/B/D/C`, Vorhängeschloss `30/0`, Stulpschraube, Stahlsteg-Modularität, DHL-Paket, Aufmaß-Helfer
5. `L05-animationen-und-videos.md` — Auto-Einfahr-Animation, Stiftbewegungs-Animation, X-Ray-Übergang, 3-Winkel-Foto-Tutorial-Video
