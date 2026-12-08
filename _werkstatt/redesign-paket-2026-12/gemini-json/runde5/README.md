# Runde 5 · offene Bildstellen schließen (BP-JSON-4, Fassung 1, Stand 8.12.2026)

**Ziel:** Jede Bildstelle, die heute einen Platzhalter zeigt und sich ohne den Inhaber schließen lässt, bekommt ein
Bild. Claude in Chrome erzeugt dafür 28 Bilder über die fünf Gemini-Konten, mit demselben Ablauf wie in Runde 4.
**Start:** den ganzen Text aus `START-CHROME.md` in Claude in Chrome einfügen. Die Prompt-Adressen funktionieren erst,
wenn der Arbeitsbranch gepusht ist.

| Datei | Zweck |
|---|---|
| `START-CHROME.md` | Text für Claude in Chrome: Ablauf, Prüfung, Korrektursätze, Sonderpflege und die Liste |
| `p/<ID>.txt` | je Zeile der Gemini-Prompt als Einzeiler (reines ASCII-JSON, Präfix wie Runde 4) |
| `UEBERSICHT.md` | je Zeile Nr, ID, Fassung, Format, Ziel im Code, Priorität, Lieferdatei und der ganze Prompt zum Kopieren |
| `reihe.json` | dieselbe Reihe für CODE beim Einlesen; Zeilenfelder wie Runde 4, dazu `zusatz`, `runde3_kandidaten`, `nicht_beauftragt` |

## Reihenfolge nach Priorität

| Teil | Priorität | Zeilen | Inhalt |
|---|---|---|---|
| 1 | hoch | DE-H1, DE-H1-mobil, H01a-M, DE-H2-mobil, DE-H3-mobil, DE-H4-mobil, DE-H5-mobil | Köpfe im ersten Bildschirm: DE-H1 und die Mobil-Köpfe im Hochformat |
| 2 | hoch | A04a, L32a, L36b, R03a, R05a, R10a | Live-Platzhalter mit Bild-ID: Aufgaben-Kachel, Türtechnik, Ratgeber, Tutorial |
| 3 | mittel | F01a, F02a, K17a, L05a, DE-06 | Live-Platzhalter mit vielen Ausschüssen in Runde 3 (F01, F02, K17, L05) und die Messhilfe-Zeichnung DE-06 |
| 4 | niedrig | DE-02, DE-04, DE-08, B03a, L55a, L56a, L57a, L58a, DE-T1 | Zusatz: CODE baut nach dem Bestehen ein (Zeichnungen, Partnerband, Zutritt-Objektseiten, dunkle Fläche) |
| 5 | niedrig, nur mit Einbauort | L27a | Zuletzt: Bild ohne entschiedenen Einbauort |

- **24 Zeilen** sind die offenen Zeilen der Runde 4. Ihr Prompt ist unverändert; das Werkzeug prüft jeden
  Einzeiler Zeichen für Zeichen gegen `runde4/p/`. Seit A-116 geliefert sind L06, L08, L24, L29, L52, R07, DE-01,
  DE-03, DE-05, DE-07 und DE-10.
- **Neu sind L55a bis L58a** für die vier Objektseiten der Zutrittslösungen: Hotels (Wellnesstür mit Wandleser),
  Klinik und Pflege (Zimmertür mit elektronischem Beschlag), Behörden und Verwaltung (Technikraumtür mit Wandleser),
  Gewerbe und Betriebe (Stahltür und Rolltor mit Wandleser). Es sind Szenen im Format 4:3 nach der Vorlage L52a: Die
  Familienblöcke sind wörtlich übernommen, nur das Motiv ist neu. Sie zeigen keine Schrift, keine Marke, kein Gesicht
  und kein echtes Gebäude, und sie unterscheiden sich von den Kopfbildern L22, L24, L25 und L26. Die Katalogzeilen
  stehen in `auftraege.csv`. Den Einbau übernimmt CODE als Codepunkt in `objekt-seite.tsx`: Das Bild ist dort nur
  Rückfall hinter dem Inhaberfoto.
- **L20 wird nicht neu erzeugt.** Der Runde-3-Kandidat L20na liegt im Eingang und wird nur eingelesen, sobald ein
  Einbauort feststeht. A04c gibt es im Eingang nur als Render, L27c gar nicht, R05b nicht eindeutig; deshalb
  werden A04a, L27a und R05a erzeugt. Einzelheiten stehen in `UEBERSICHT.md`.
- **Zugabe:** Bleibt Kontingent übrig, gibt es für die Zeilen 1 bis 13 je ein Zweitbild zur Auswahl.
- Die Einzeiler sind 1668 bis 7275 Zeichen lang.

## Sonderpflege für die Ausschussmotive

| ID | Runde 3 | Worauf achten | Korrektur |
|---|---|---|---|
| DE-H1 | 4 Ausschüsse | Linke 55 bis 60 % sehr dunkel und leer, ohne Licht; Auto ohne Marke und Kennzeichen; Schlüssel liegen mit glatter Rückseite oben. Format 16:9 oder 21:9. | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON. Licht in der linken Zone oder Marke erkennbar: zweiter Versuch. LAGE gilt nur für DE-H1-mobil. |
| R03a | 11 Ausschüsse, das schwierigste Motiv | Zollstock zusammengeklappt, flach und quer auf dem ausgefahrenen Riegel; nur Striche, keine Zahlen; keine Hände. | SCHRIFT gegen Ziffern auf dem Zollstock, AUFLAGE wenn er schwebt oder steht, PERSON. Zollstock aufgeklappt oder Riegel fehlt: zweiter Versuch. |
| F01a | 9 Ausschüsse | Reines Weiß bis an alle Ränder, nur der weiche Schatten direkt unter dem Auto; keine Marke, Front ohne Logo, Kennzeichenfeld leer. Nie in K3. | WEISS mit dem Schattensatz, SCHRIFT, PERSON. Auto erinnert an ein echtes Modell: zweiter Versuch. |
| F02a | 5 Ausschüsse | Reines Weiß wie bei F01a; das Motorrad lehnt leicht nach links auf dem Seitenständer; Tank und Verkleidung ohne Schrift. Nie in K3. | WEISS mit dem Schattensatz, SCHRIFT, PERSON. Marke erkennbar: zweiter Versuch. |
| K17a | 10 Versuche, alle Ausschuss | Zweimal derselbe Schlüssel, links zu, rechts auf; Tasten leer, Bart gefräst; Freisteller ohne Schatten auf reinem Weiß. Nie in K3. Der Prompt nennt Spiegelungen von Studiolicht im Metall; ist das Licht selbst im Bild, gilt WEISS. | TASTEN, BART, WEISS, SCHRIFT, PERSON. Zwei verschiedene Schlüssel: zweiter Versuch. |
| L05a | 4 Ausschüsse | Genau sechs Teile in einer Reihe, genau von oben, die Werkbank füllt das Bild; Bart gefräst, Tasten leer. Beim Einlesen wird 4:3 auf 3:2 beschnitten (oben und unten je etwa 6 %). | TASTEN, BART, AUFLAGE, SCHRIFT, PERSON. Falsche Anzahl oder Schrägsicht: zweiter Versuch. LAGE gilt hier nicht, nur für Mobil-Köpfe. |

Diese Korrektursätze werden wörtlich gesendet, jeweils nur bei genau einem Fehler. Den ganzen Katalog enthält
`START-CHROME.md` in Abschnitt 4.

- **TASTEN:** `Please edit this image: keep everything exactly as it is, but make every button completely smooth and blank. Remove all symbols, pictograms, arrows, dots, letters and embossed marks from all buttons.`
- **SCHRIFT:** `Please edit this image: keep everything exactly as it is, but remove every letter, number, logo, emblem and stamped or engraved mark from all surfaces; the surfaces stay plain.`
- **BART:** `Please edit this image: keep everything exactly as it is, but give the folded-out key blade clearly milled cuts: a distinct wavy track along the blade like a real cut car key, not a smooth blank.`
- **AUFLAGE:** `Please edit this image: keep everything exactly as it is, but make sure nothing floats: every object rests on a surface or is mounted in a physically plausible way, with a matching contact shadow.`
- **WEISS:** `Please edit this image: keep the subject exactly as it is, but make the whole background pure white (#FFFFFF) right up to all four edges, with no grey floor, no vignette and no visible lighting equipment.`
- **PERSON:** `Please edit this image: keep everything exactly as it is, but remove every person and every face completely, also in reflections and in the background.`

Bei WEISS für F01a und F02a hängst du an: `Keep the soft shadow directly under the vehicle; everything else around the
vehicle is pure white.` KS-LAGE schiebt ein Motiv nach unten und gilt deshalb nur für die Mobil-Köpfe, nicht für L05a
und nicht für DE-H1 im Querformat. Bei F01a, F02a und K17a nennt ein altes Feld „faint real softbox reflections“, also
Spiegelungen im Metall. Das Feld ist unverändert übernommen. Ist ein Leuchtkasten selbst im Bild, gilt WEISS.

## Bewusst nicht beauftragt

- **H04 bis H10 (Köpfe weiterer Themenwelten):** A-092-33: Im dunklen Kopf steht nur die Hero-Familie DE-H1 bis DE-H5; Sicherheitstechnik, Service und Termin, Partner werden, Shop, Standorte, BKS PZ 88 und ABUS Magtec behalten die ruhige dunkle Fläche. Neue Kopf-IDs erst nach einem neuen A-Eintrag.
- **H02 und H03 als Übergangskopf oder mobil:** Reserve nach D-HERO; beide haben keine Bildstelle.
- **E01 bis E08 und alle Inhaberfotos:** Eingang, Anfahrt, Produktfotos E03 und E04, Marken- und Modellseiten E08, Tutorial-Schritte E07 und die Beispielfotos auf /schluessel-nach-vorlage: nur echte Fotos des Inhabers (R4, R7, R12). E-IDs nimmt bilder-einlesen.mjs nicht an.
- **DE-06 als Ersatz der Messfigur:** Die Messfigur bleibt Funktionszeichnung mit Maß A/B (A-092-41). DE-06 kommt nur als kleine Zeichnung daneben.
- **DE-11 und höher für Info-Symbole:** Info-Symbole zeigen bewusst ein Fach-Icon (E7-L-42); ein Auftrag erst nach Entscheid des Orchestrators.
- **K15, K16, K18, K19, K20, L13 und K01 an neuen Stellen:** Die Bilder liegen im Register; es fehlen nur Codepunkte (Assistent, Warenkorb, Startseite).
- **K20 und K21 neu:** Beide sind live; neu nur, wenn der Inhaber das bei MA-73 so entscheidet.
- **Codelinien- und Artikelbilder:** Produktfotos kommen vom Inhaber beim Livegang mit Datenbank; Kategoriebilder stehen nie in Produktkarten (lib/shop/kategorie-bild.ts).
- **B02, B05, H02, H03 und L19 (im Register, unbenutzt):** Kein neues Bild nötig; B02 erst nach Freigabe F-15-7.
- **L20a:** Der Runde-3-Kandidat L20na liegt im Eingang: einlesen statt neu erzeugen.
- **Geliefert laut A-116:** L06, L08, L24, L29, L52, R07, DE-01, DE-03, DE-05, DE-07 und DE-10.
- **Varianten b und c:** Je Bildstelle genügt ein Auftrag.

## Nach dem Lauf (CODE)

1. Die ZIP kommt in einen neuen Scratchpad-Ordner, nie ins Repo. CODE ordnet jede Datei über die Reihenfolge der
   Downloads, die Uhrzeit und die Sichtmerkmale zu.
2. Die Auswahl kommt nach `_werkstatt/ausbau/bilder/arbeit/runde5/eingang-auswahl/`, zusammen mit `zuordnung.csv`
   (`fassung=mobil` für 9:16).
3. CODE liest zuerst mit `--trocken` ein, dann richtig, mit `_werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs`.
   Zieldatei, Alt-Text und Bildstelle stehen in `reihe.json`.
4. Die Codepunkte aus „Ziel im Code“ (`UEBERSICHT.md`) setzt CODE erst, wenn das Bild besteht.

## Neu bauen

Über die Datenweiche, aus dem Repo-Wurzelordner (`--als-root` nur, wenn Schreibrechte fehlen):

```bash
S=_werkstatt/ausbau/werkzeuge/sicher.sh; W=_werkstatt/redesign-paket-2026-12/werkzeuge/runde5_paket.py
$S --als-root -- python3 -B $W --katalog   # L55 bis L58 anhängen (idempotent) und bauen
$S --als-root -- python3 -B $W             # nur bauen
$S -- python3 -B $W --pruefen              # Platte gleich Bau? Prompts gleich Runde 4? Katalog passend?
$S -- python3 -B $W --selbsttest           # Unit-Tests der reinen Funktionen
```
