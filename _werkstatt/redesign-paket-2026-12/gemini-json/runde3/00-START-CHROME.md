# Runde 3 · Bilderzeugung mit fünf Gemini-Konten (Paket BP-JSON-3, Fassung 2 vom 7.12.2026, 03:42)

**Für:** den Chrome-Agenten (Claude in Chrome, mit oder ohne Claude Code). **Ziel:** Für alle 74 offenen
Bildaufträge (40 Bildstellen, Desktop und Mobil einzeln) bestandene Bilder erzeugen, reihum über die Konten
K1 bis K5, bis alle fünf Konten an ihrer Grenze sind. **Freigabe:** Der Nutzer hat die Rotation über alle fünf Konten
bis zur Limit-Meldung am 7.12. ausdrücklich beauftragt; du fragst vor einem Kontowechsel nicht nach.

Neu gegenüber den Losen J-01 bis J-15: Jeder Prompt hat ein Feld `critical_details` mit Vorgaben gegen genau die
Fehler, an denen die Bilder am 6.12. gescheitert sind. Neu ist auch **eine Korrektur je Versuch** im selben Chat mit
einem festen Satz aus dem Katalog (Abschnitt 8). Einzeiler: 1328 bis 5619 Zeichen.

## 0 · Kurzfassung

1. Betriebsart wählen (Abschnitt 1) und jedes Konto prüfen (Abschnitt 2).
2. Reihum arbeiten: nächster Auftrag → neuer Chat → Einzeiler → Regler → senden → nur das erste Bild prüfen
   (Abschnitte 3 bis 5).
3. Bestanden: herunterladen und ablegen. Genau ein Fehler aus dem Katalog: eine Korrektur. Sonst: Versuch 2 in
   neuem Chat, möglichst in einem anderen Konto. Zwei Versuche ohne Erfolg: zurückstellen (Abschnitt 6).
4. Limit-Meldung: Konto ruht bis zur angezeigten Erneuerung (Abschnitt 7). Ruhen alle fünf: Übergabe (Abschnitt 9),
   dann anhalten.

## 1 · Betriebsart

**A · mit Dateisystem (Claude Code mit den Chrome-Werkzeugen).** Das ZIP nach `~/SM24-Bilder/runde3/` entpacken.
Das Werkzeug `werkzeug/lauf.py` (nur Python 3, keine Zusatzpakete) führt Warteschlange, Konten und Protokoll und legt
jedes bestandene Bild als Kopie unter seinem Lieferdateinamen in `lieferung/` ab. Downloads werden nie verschoben
oder gelöscht.

```bash
cd ~/SM24-Bilder/runde3 && python3 werkzeug/lauf.py start --downloads ~/SM24-Bilder/eingang
```

Als Download-Ordner gibst du den Ordner an, in den Chrome speichert (bisher `~/SM24-Bilder/eingang`, sonst
`~/Downloads`). Alle Befehle stehen in Abschnitt 10.

**B · nur Browser (Claude in Chrome ohne Dateisystem).** Du liest das Paket über die Rohadressen (Abschnitt 11) im
Tab „Paket“. Warteschlange und Protokoll führst du selbst: in der Google-Tabelle „SM24-Protokoll“, Blatt
„Bildprotokoll“, wenn sie offen ist, sonst als CSV-Block in der Übergabe. Dateien kannst du nicht umbenennen. Notiere
darum je Download die Uhrzeit auf die Sekunde und die Sichtmerkmale (was man sieht, in fünf bis zehn Wörtern). Der
Nutzer packt den Download-Ordner am Ende als ZIP; CODE ordnet die Dateien über Zeit und Sichtmerkmale zu.

## 2 · Konten

| Konto | Tab, zuletzt | Hinweis |
|---|---|---|
| K1 | `gemini.google.com/u/2` | schmales Fenster |
| K2 | `gemini.google.com/u/7` | |
| K3 | `gemini.google.com/u/9` | macht weiße Hintergründe grau: Weißgrund-Aufträge nur, wenn sonst nichts offen ist |
| K4 | `gemini.google.com/u/1` | mit Seitenleiste |
| K5 | `gemini.google.com/u/8` | |

Vor dem ersten Auftrag je Konto: Avatar und Kontopfad prüfen (keine E-Mail-Adressen notieren), angezeigtes Modell
lesen, Wasserzeichen-Einstellung wie bisher aus. Zeigt die Modell- oder Modusanzeige „Lite“ oder „Flash-Lite“, sendest
du in diesem Konto nichts. Betriebsart A: danach `python3 werkzeug/lauf.py konto K1 aktiv` (je Konto).

Abweichend von Dokument 16, Abschnitt 7.1 ruht ein Konto nicht schon bei 80 % Nutzung, sondern erst bei der
Limit-Meldung. Einstellungen, Modell und Modus änderst du nicht.

## 3 · Reihenfolge, Lückenregel, Reihum-Betrieb

| Stufe | Aufträge | Inhalt |
|---|---|---|
| A1 | 35 | Lücken mit Bildstelle auf der Seite, in dieser Reihenfolge: A04, K17, L08, DE-H1, F01, F02, L05, L06, L29, L32, L36b, L52, R07, R05, R03, L24, R10 |
| B | 8 | Mobil-Köpfe 9:16: H01a-M zuerst (passt zum Desktop-Bild), dann H01b/c-M, DE-H2 bis DE-H5 mobil, DE-H1 mobil zuletzt |
| A2 | im Lauf | übrige Varianten aus A1 und B, nachdem ihre Bildstelle ein bestandenes Bild hat (Auswahl des Inhabers) |
| C | 31 | ohne Bildstelle im Code oder Nachbesserung nach Wahl des Inhabers: K21, K20, DE-01 bis DE-08, DE-10, DE-T1, B03, L20, L27, L36a, H02 und H03 mobil |
| Z | im Lauf | übrige Varianten aus C |

- **Lückenregel:** Sobald ein Auftrag einer Bildstelle (gleiche Bild-ID und Fassung) besteht, rücken die übrigen
  offenen Aufträge dieser Bildstelle nach hinten (aus A1 und B nach A2, aus C nach Z). Beispiel: A04a besteht, dann
  folgen A04b und A04c erst in A2.
- **Klassenstopp B:** Scheitern die ersten zwei Versuche der Stufe B an KL-5 (Motiv zu hoch), auch nach `KS-LAGE`, ruht
  die ganze Stufe B. Die übrigen Mobil-Köpfe gehen zurückgestellt in die Übergabe.
- **Reihum:** In jedem Konto läuft höchstens ein Auftrag, derselbe Auftrag nie in zwei Konten zugleich. Während ein
  Konto erzeugt, sendest du im nächsten Tab. Zwischen zwei Sendungen im selben Konto liegen mindestens 60 Sekunden,
  auch bei Korrektursätzen. Zwei Varianten derselben Bildstelle laufen nicht gleichzeitig, solange anderes offen ist.
- **Versuch 2** möglichst in einem anderen Konto als Versuch 1.

## 4 · Ein Versuch Schritt für Schritt

1. Auftrag holen. A: `python3 werkzeug/lauf.py naechster K2` (Karte), dann `python3 werkzeug/lauf.py prompt <ID>`
   (Einzeiler). B: nächste offene Karte in `01-WARTESCHLANGE.md`, Einzeiler aus `prompts/<ID>.txt`.
2. Im Tab des Kontos: **Neuer Chat** → „+“ → **Bild erstellen**.
3. Den Einzeiler vollständig und unverändert einfügen, ohne Kennung und ohne Zusatz. Er beginnt mit „Generate exactly
   one image“ und endet mit `}`. Prüfe vor dem Senden Anfang und Ende im Eingabefeld.
4. Seitenverhältnis-Regler auf den Wert „Regler“ der Karte stellen. Der Regler kennt kein 21:9 und kein 3:2: dann
   16:9 bzw. 4:3, der Formatsatz im Prompt bleibt.
5. A: `python3 werkzeug/lauf.py senden <ID>` (wartet, bis 60 Sekunden Abstand im Konto erreicht sind) und sofort danach
   senden. B: Sendezeit notieren und senden.
6. Warten, bis das Bild vollständig geladen ist, höchstens 3 Minuten. Text, Rückfrage oder Fehlermeldung statt Bild:
   technischer Fehlschlag (6.4).
7. **Nur das erste Bild zählt.** Prüfen nach Abschnitt 5.

## 5 · Prüfen

Prüfe jedes Bild in Großansicht, ohne auf das Bild zu klicken (ein Klick öffnet den Editor). Du darfst den Tab
zoomen oder die Bildadresse in einer reinen Anzeige-Ebene vergrößern und diese danach entfernen.

| Kürzel | Prüfe |
|---|---|
| KL-1 | keine Schrift, keine Zeichen: Buchstaben, Ziffern, Pseudo-Schrift, Logos, Embleme, Prägungen mit Zeichen, Symbole auf Tasten, Kennzeichen, Hausnummern |
| KL-2 | kein Gemini-Zeichen, kein Wasserzeichen, Stempel, Rahmen, keine Signatur (Ecken, besonders unten rechts) |
| KL-3 | keine Personen, kein Gesicht, auch nicht gespiegelt; Hände nur, wo der Auftrag sie vorsieht, dann je fünf Finger, ohne Ringe und Tätowierungen |
| KL-4 | Mechanik plausibel: Schlüssel mit Reide, Schulter und gefrästem Bart; Zylinder mit richtigem Umriss; Klappschlüssel mit Gelenk; keine doppelten, verschmolzenen oder schwebenden Teile; genaue Anzahl |
| KL-5 | Format und Lage wie bestellt; Hero mobil: Motiv zwischen etwa 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel |
| KL-6 | Familie getroffen: Zeichnung oder Foto, Weißgrund wirklich weiß, Licht und Farbstimmung; keine Lichttechnik im Bild |
| KL-7 | richtiges Motiv: genau das, was der Auftrag beschreibt |
| KL-8 | keine Marke erkennbar: kein Fahrzeug, das an ein Modell erinnert; keine Herstellermerkmale |
| KL-9 | ehrliche Anmutung: wirkt nicht wie eigene Werkstatt, eigenes Team oder echter Kundenauftrag; keine Einbruchs- oder Anleitungsszene |
| KL-10 | Bildgüte: scharf, keine verwaschenen Flächen, keine Treppenkanten, keine groben Artefakte |

Dazu die **Prüfpunkte** und die Zeile **„Runde 3 besonders prüfen“** der Karte. Ein Bild mit Schrift, Logo, Person,
falscher Mechanik oder falschem Format wird nie heruntergeladen.

## 6 · Ergebnis

**6.1 Bestanden.** Download-Pfeil oben rechts **am Bild** (nie das Bild selbst anklicken); fragt Gemini nach der
Größe, „In Originalgröße herunterladen“. A: sofort danach `python3 werkzeug/lauf.py bestanden <ID> --sicht "…"`. Das
Werkzeug nimmt den neuesten Gemini-Download seit der Sendung, kopiert ihn als `lieferung/<Lieferdatei>` (Endung wie
geliefert), prüft das Seitenverhältnis und schreibt die Protokollzeile. Erst danach das nächste Bild herunterladen.
B: Protokollzeile mit `download_zeit` auf die Sekunde und `sichtmerkmale`.

**6.2 Korrektur (höchstens eine je Versuch).** Nur wenn **genau ein** Fehler vorliegt und sein Kürzel auf der Karte
unter „Korrektur erlaubt“ steht. A: `python3 werkzeug/lauf.py ausschuss <ID> --gruende "KL-1: Symbol auf Taste"
--korrektur KS-TASTEN`; das Werkzeug gibt den Satz aus. Dann `senden <ID>` und den Satz **wörtlich** im selben Chat
senden. Das neue Bild prüfst du wie ein erstes Bild, mit allen KL. Besteht es, lädst du **das neue Bild** herunter
(6.1). Fällt es durch: `ausschuss <ID> --gruende "…"` ohne Korrektur, weiter mit 6.3.
Nicht korrigierbar, sofort Versuch 2: aufrecht stehende Schlüssel, falsche Perspektive (Draufsicht ignoriert),
falsche Anzahl großer Teile, Fahrzeug erinnert an ein Modell, falsches Motiv, falsches Format, mehrere Fehler.

**6.3 Versuch 2.** Neuer Chat, möglichst in einem anderen Konto, derselbe Einzeiler, wieder höchstens eine Korrektur.
Fällt auch Versuch 2 durch, ist der Auftrag zurückgestellt (Gründe ins Protokoll); weiter mit dem nächsten.

**6.4 Technischer Fehlschlag** (Fehlermeldung, Abbruch, mehr als 3 Minuten ohne Bild, Rückfrage, nur Text, leeres
Bild): zählt nicht als Versuch. Auf Rückfragen antwortest du nicht. Neuer Chat, derselbe Auftrag. A: `technisch <ID>
--grund "…"`. Zwei in Folge im selben Konto: Konto ruht 30 Minuten oder bis zur angezeigten Erneuerung. Nach drei
technischen Fehlschlägen desselben Auftrags: zurückstellen.

**6.5 Inhaltliche Ablehnung** (Verweis auf Richtlinien): genau ein Neuversuch in neuem Chat mit demselben Einzeiler,
ohne Umformulierung. Zweite Ablehnung: Auftrag zurückgestellt, Konto ruht 15 Minuten, Wortlaut in die Übergabe.
A: `ablehnung <ID> --wortlaut "…"`.

## 7 · Grenzen der Konten

| Auslöser | Konto ruht bis | A |
|---|---|---|
| Limit-Meldung, etwa „Limit erreicht. Einige Funktionen sind nicht verfügbar.“ | angezeigte Erneuerung | `limit K2 --bis 01:19 --wortlaut "…"` |
| Modell- oder Modusanzeige springt auf Lite, Flash-Lite oder einen anderen Modus als zu Beginn | angezeigte Erneuerung, ohne Anzeige 5 Stunden | `limit K2 --bis +5h --wortlaut "Modus …"` |
| zwei technische Fehlschläge in Folge | 30 Minuten oder angezeigte Erneuerung | automatisch |
| Captcha, „ungewöhnlicher Datenverkehr“, Wochenlimit | Ende des Tages bzw. angezeigtes Datum, Nutzer informieren | `konto K2 ruht --bis … --grund "…"` |

Der Auftrag, der im ruhenden Konto lief, geht ohne Zählung zurück in die Warteschlange. Nach der Erneuerung: Modell
prüfen, A: `konto K2 aktiv`. **Ruhen alle fünf Konten**, schreibst du die Übergabe (Abschnitt 9) und hältst an. Der
Nutzer startet später neu; in Betriebsart A bleibt der Stand in `stand.json`, dann einfach mit `naechster` weiter.

## 8 · Korrekturkatalog (nur diese Sätze, wörtlich)

| Kürzel | Nur wenn genau dieser eine Fehler vorliegt | Satz, wörtlich im selben Chat senden |
|---|---|---|
| `KS-TASTEN` | Symbole, Pfeile, Punkte oder Prägungen auf Tasten (KL-1) | Please edit this image: keep everything exactly as it is, but make every button completely smooth and blank. Remove all symbols, pictograms, arrows, dots, letters and embossed marks from all buttons. |
| `KS-SCHRIFT` | Schrift, Ziffern, Logo, Emblem oder Prägezeichen irgendwo im Bild (KL-1) | Please edit this image: keep everything exactly as it is, but remove every letter, number, logo, emblem and stamped or engraved mark from all surfaces; the surfaces stay plain. |
| `KS-BART` | ausgeklappter Bart glatt, ohne sichtbare Fräsung (KL-4) | Please edit this image: keep everything exactly as it is, but give the folded-out key blade clearly milled cuts: a distinct wavy track along the blade like a real cut car key, not a smooth blank. |
| `KS-SPUR` | Original und Kopie mit verschiedener Spur (KL-4) | Please edit this image: keep everything exactly as it is, but make the cut pattern on both key blades identical: the same wavy track, the same length and the same number and position of waves, like an exact copy. |
| `KS-RING` | Schlüsselring steht aufrecht statt flach zu liegen (KL-4) | Please edit this image: keep everything exactly as it is, but let the steel key ring lie flat on the paper in the same plane as the keys, not standing upright. |
| `KS-AUFLAGE` | ein Teil schwebt oder liegt physikalisch unplausibel (KL-4) | Please edit this image: keep everything exactly as it is, but make sure nothing floats: every object rests on a surface or is mounted in a physically plausible way, with a matching contact shadow. |
| `KS-WEISS` | Weißgrund grau, mit Boden, Verlauf, Vignette oder sichtbarer Lichttechnik (KL-6) | Please edit this image: keep the subject exactly as it is, but make the whole background pure white (#FFFFFF) right up to all four edges, with no grey floor, no vignette and no visible lighting equipment. |
| `KS-LAGE` | Mobil-Kopf: Motiv sitzt zu hoch, obere 65 % nicht leer (KL-5) | Please edit this image: zoom out and move the whole scene down. Keep the scene exactly as it is, but make it smaller so that its highest point sits at two thirds of the image height and its base rests just above the lower edge. Fill the entire upper two thirds with more of the same very dark, plain, empty wall: no lamps, no windows, no sky, no light spots, no objects. |
| `KS-PERSON` | Person, Gesicht oder Spiegelbild einer Person (KL-3) | Please edit this image: keep everything exactly as it is, but remove every person and every face completely, also in reflections and in the background. |
| `KS-DRUECKER` | L24: ein Drücker zeigt zur Mittelfuge statt zur Bandseite seines Flügels (KL-4) | Please edit this image: keep everything exactly as it is, but mirror the lever handle of the right door leaf so that it points to the right, away from the central joint; each lever points toward the hinge side of its own leaf and neither crosses the joint. |

## 9 · Protokoll und Übergabe

Je bewertetes Bild, technischen Fehlschlag, Ablehnung und Limit eine Zeile mit der bisherigen Kopfzeile
(`protokoll-vorlage.csv`, 34 Spalten). A schreibt `protokoll-runde3.csv` selbst. Werte: `schritt_id` `R3-<Stufe>`;
`versuch` `1`, `1K` (Bild nach Korrektur), `2`, `2K`; `qa_ergebnis` `KL-bestanden`, `KL-ausschuss`,
`fehlschlag-technisch`, `ablehnung` oder `limit`; `qa_gruende` mit KL-Kürzel und kurzem Befund; `prompt_ref`
`prompts/<ID>.txt`; `bemerkung` beginnt mit `runde3`.

**Übergabe** (wenn alle Konten ruhen oder alles erledigt ist):
- A: `python3 werkzeug/lauf.py bericht` schreibt `bericht-runde3.md`. Dann ein ZIP aus `lieferung/`,
  `protokoll-runde3.csv`, `bericht-runde3.md` und `stand.json` an CODE (Ordner-Verbindung `~/SM24-Bilder` oder Upload
  im Chat von CODE).
- B: Bericht als Text (bestanden mit Download-Zeit und Sichtmerkmalen, zurückgestellt mit Gründen, offen, Ruhezeiten
  der Konten), Protokoll als CSV-Block mit Kopfzeile, höchstens 40 Zeilen je Nachricht. Den Nutzer bittest du, die
  heruntergeladenen `Gemini_Generated_Image_*`-Dateien als ZIP an CODE zu geben (die Zeitstempel bleiben erhalten).
- Meldung an CODE: `[CHROME] R3 · Übergabe · bestanden n, zurückgestellt n, offen n · Konten ruhen bis …`

## 10 · Befehle in Betriebsart A

| Befehl | Wirkung |
|---|---|
| `start --downloads ORDNER` | Lauf anlegen (ein zweiter Aufruf behält den Stand) |
| `konto K1 aktiv` | Konto geprüft, darf arbeiten |
| `naechster K1` | nächsten passenden Auftrag für K1 reservieren und die Karte zeigen |
| `prompt ID` | Einzeiler ausgeben |
| `senden ID` | wartet bis 60 Sekunden Abstand, trägt die Sendezeit ein; dann sofort senden |
| `bestanden ID --sicht "…"` | neuesten Download ablegen, Protokoll, Lückenregel |
| `ausschuss ID --gruende "…" [--korrektur KS-…]` | Ausschuss; mit Korrektur: Satz ausgeben, Versuch bleibt offen |
| `technisch ID --grund "…"` | technischer Fehlschlag, zählt nicht |
| `ablehnung ID --wortlaut "…"` | inhaltliche Ablehnung |
| `limit K2 --bis 01:19 --wortlaut "…"` | Konto ruht, laufender Auftrag zurück |
| `konto K2 ruht --bis +30m --grund "…"` | Konto ruht aus anderem Grund |
| `zurueck ID` | Reservierung ohne Sendung lösen |
| `karte ID`, `status`, `bericht` | Karte, Überblick, Übergabebericht |

Optionen bei `bestanden` und `ausschuss`: `--modell "…"` (angezeigtes Modell), `--screenshot HH:MM:SS`; bei
`bestanden` notfalls `--datei PFAD`, wenn der Download anders heißt.

## 11 · Dateien und Rohadressen

Rohadresse jeder Datei: `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/claude/charming-heisenberg-q4ocfc/_werkstatt/redesign-paket-2026-12/gemini-json/runde3/<DATEI>`

| Datei | Inhalt |
|---|---|
| `00-START-CHROME.md` | diese Anleitung |
| `01-WARTESCHLANGE.md` | Reihenfolge mit allen Karten (ohne Prompttext) |
| `RUNDE3-KOMPLETT.md` | Anleitung, Katalog und alle Karten mit Einzeiler in einer Datei |
| `prompts/<ID>.txt` | Einzeiler je Auftrag |
| `warteschlange.json` | alles maschinenlesbar |
| `protokoll-vorlage.csv` | Kopfzeile des Protokolls |
| `werkzeug/lauf.py` | Laufwerkzeug für Betriebsart A |

Kopfzeile des Protokolls:

```text
zeile,datum,schritt_id,auftrag_id,stil,akzent,versuch,konto,modell_angezeigt,mit_pro,prompt_ref,seitenverhaeltnis_soll,start,ende,screenshot_zeit,download_zeit,datei_original,pixel_b,pixel_h,format,dateigroesse_kb,wasserzeichen_sichtbar,nutzung_vorher,nutzung_nachher,sichtmerkmale,qa_ergebnis,qa_gruende,sha256,datei_arbeit,code_ergebnis,code_gruende,q_summe,inhaber_wahl,bemerkung
```

## 12 · Neue Fassung des Pakets

Kommt eine neue Fassung, entpackst du sie über den bisherigen Ordner. `stand.json`, `protokoll-runde3.csv`,
`lieferung/` und `bericht-runde3.md` bleiben erhalten; `lauf.py` liest die Warteschlange bei jedem Befehl neu, und
jede Protokollzeile nennt die Fassung (`runde3 F<n>`). Laufende Versuche führst du zu Ende. In Betriebsart B liest du
Einzeiler immer frisch über die Rohadresse und hast damit stets die neueste Fassung.

## 13 · Was du nicht tust

- Prompts nie umformulieren, kürzen oder ergänzen. Einzige Folgeeingaben sind die Sätze aus Abschnitt 8.
- Kein Modellwechsel, kein „Mit Pro wiederholen“, keine Einstellungen ändern, keine Uploads, keine fremden Bilder als
  Vorlage.
- Bilder nicht bearbeiten, beschneiden oder filtern; Ausschuss nicht herunterladen; nichts löschen, auch keine
  Downloads.
- Nichts auf GitHub, keine Mails, keine Formulare, keine Käufe; nur Tabs der Gruppe „SM24 Bilder“.
- Keine E-Mail-Adressen, Namen oder Kontodaten in Protokoll und Übergabe.
- E01 bis E08 sind echte Fotos des Inhabers und werden nie erzeugt.
