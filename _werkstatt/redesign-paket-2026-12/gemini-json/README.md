# JSON-Prompts für alle fehlenden Bilder (Paket BP-JSON, 6. Dezember 2026)

Hier liegen die Prompts für jedes Bild, das der Seite noch fehlt, als JSON für Gemini. Stand der Zählung:
**129 Aufträge: 123 für 68 Bildlücken und 6 Nachbesserungen für 2 Bilder** (Bild-ID je Fassung; Desktop und Mobil
zählen einzeln). Fehlend heißt: Die Bild-ID hat noch keinen Eintrag im Bildregister `src/bilder/register.ts`. Bilder,
die schon geliefert und eingelesen sind, stehen hier nicht mehr, außer den Nachbesserungen in J-15.

**Nachtrag 6.12., 18:40 (MA-71):** L03, L04, L50 und R04 sind wieder offen. Ihre Rohbilder sind gelöscht, die vier
Bilder sind aus dem Register entfernt (A-100) und zeigen auf der Seite den Platzhalter. Ihre sieben Aufträge stehen
im neuen Los **J-14**. Die Lose J-01 bis J-13 sind unverändert: Wer dort schon arbeitet, macht einfach weiter.

**Nachtrag 6.12., abends (A-102):** Neu ist das Los **J-15** mit sechs Nachbesserungsaufträgen für K20 (Knaufzylinder)
und K21 (Halbzylinder). Beide Bilder sind seit Livegang 14 live, zeigen den Zylinder aber schräg statt in exakter
Seitenansicht (Sichtprüfung Livegang 15, A-101). Die Ursache liegt im Prompt: Der allgemeine Mechanik-Satz verlangt
einen sichtbaren Schlüsselkanal an der Stirnseite. Die neuen Zusatzvorgaben geben der exakten Seitenansicht
ausdrücklich Vorrang, wie es Dokument 14 in den Prüfpunkten schon vorsieht. Ob die neuen Bilder die alten ersetzen,
entscheidet der Inhaber (MA-73).

Außerdem berichtigt: Zehn Packshot-Aufträge (K04a bis K04c, K05a, K05b, K11a, K11b, K17a bis K17c in J-04 und J-07)
hatten eine Zusatzvorgabe, die einen Kontaktschatten erlaubte, obwohl ihr Original „no shadow“ verlangt. Sie lautet
jetzt „no shadow at all“. Platz und Nummer im Los bleiben. Wer diese Aufträge schon erzeugt hat, prüft wie bisher mit
KL-6 (Hintergrund wie im Familienblock, also ohne Schatten).

**Zwei Fassungen im selben Ordner (seit 4078bd0):** Hier liegt jetzt auch die JSON-Fassung aller 313 Bildaufträge aus
einer anderen Sitzung (`00-START.md`, `prompts/`, Lose `P1-PROBELAUF.md`, `P2-MUSTERRUNDE.md`, `G-P1-01.md` bis
`G-P3-02.md` und `DE-DESIGNELEMENTE.md`, Generator `../werkzeuge/json_prompts.py`). Sie deckt alle Aufträge ab, auch die
schon gelieferten. Die Lose J-01 bis J-15 hier enthalten nur, was der Seite noch fehlt, dazu die Nachbesserungen.

**Nachtrag 6.12., abends (F5c, A-103):** Aus der Lieferung von heute Abend sind neun Bilder eingelesen: L04, L13, L22,
L39, L42, L48, L50, R15 und R18. Ihre 13 Aufträge sind aus den Losen gefallen; Platz und Nummer der übrigen bleiben,
die Lücken in den Losen bleiben frei. Für R07, L08 und L32 hat kein Bild bestanden (R07 Tür offen, L08 Spur von
Original und Kopie verschieden, L32 Prägezeichen auf dem Stulp). Ihre Aufträge haben dafür neue Zusatzvorgaben.
A03 bis A05 kamen nur als Render, H03 mobil hielt die Messung der Textzone nicht: Diese Aufträge bleiben offen.

Die Lückenanalyse gegen sicher24 und die Bildmatrix (`LUECKENANALYSE.md`) hat keine weitere Lücke ohne Auftrag gefunden.
Offen sind dort nur gelieferte Bilder ohne Bildstelle und Stellen, die echtes Material des Inhabers brauchen.

**Nachtrag 7.12., 02:47 (Runde 3, BP-JSON-3, A-109):** Nach F5d sind noch **74 Aufträge für 40 Bildfassungen**
offen; die Lose J-01 bis J-15 enthalten nur noch diese. Für den nächsten Lauf gilt das Paket **`runde3/`**:
Startanleitung `runde3/00-START-CHROME.md` für den Chrome-Agenten mit fünf Konten (Rotation bis zur Limit-Meldung),
Reihenfolge nach Stufen (A1 Lücken mit Bildstelle, B Mobil-Köpfe, A2 Auswahlvarianten, C ohne Bildstelle oder
Nachbesserung, Z Rest), Einzeiler je Auftrag in `runde3/prompts/`, Protokollvorlage und das Laufwerkzeug
`runde3/werkzeug/lauf.py`. Jeder Prompt hat jetzt das Feld `critical_details` gegen die Fehler aus dem Protokoll vom
6./7.12. Abweichend von „Kein Nachbessern per Folgeanfrage“ (unten) erlaubt Runde 3 **eine Korrektur je Versuch** im
selben Chat, nur mit einem festen Satz aus dem Katalog und nur bei genau einem Fehler. Die Lose J-xx bleiben als
Nachschlagewerk; erzeugt wird nach `runde3/`.

**Fassung 2 (7.12., 03:42, A-109):** Die Gegenprüfung hat 28 Befunde zu den `critical_details` bestätigt.
Sie sind eingearbeitet, unter anderem: Shift-Objektiv für alle Mobil-Köpfe, der Zollstock bei R03 liegt nur auf dem
Riegel, der Lichtsatz ist positiv gefasst, und Fehlbilder werden nicht mehr aufgezählt. Lose und Nummern bleiben gleich.
Neue Versuche nehmen Fassung 2; die Fassung steht in jeder Protokollzeile.

**Nachtrag 7.12., 15:41 (Runde 4, BP-JSON-4, A-113):** Für den nächsten Lauf gilt das Paket **`runde4/`**. Es ist
einfacher als Runde 3 und enthält nur, was der Seite heute fehlt: 36 Zeilen, je Bildstelle ein Auftrag. Das sind 17
Platzhalter (Teil 1), 6 Mobil-Köpfe (Teil 2) und 13 geplante Bilder ohne Bildstelle (Teil 3). Claude in Chrome bekommt
einen einzigen Text, `runde4/START-CHROME.md`, und holt jeden Prompt über die Rohadresse aus `runde4/p/`. Ein
Laufwerkzeug und eine CSV gibt es nicht. Grundlage sind die gehärteten Aufträge der Runde 3 (Fassung 2). Dazu kommen
Felder für echte Fotosprache: Kamera, Maße, Lichtwirkung, Oberflächen und Echtheit, bei Zeichnungen die
Zeichengenauigkeit. `runde3/` bleibt als Nachschlagewerk.

## Was wo liegt

| Pfad | Inhalt |
|---|---|
| `lose/J-01.md` bis `lose/J-15.md` | **Arbeitsdateien.** Je Los bis zu zehn Aufträge: Kopfzeile mit Lieferdatei, Format, Ziel, Alt-Text und Prüfpunkten, darunter der JSON-Block zum Einfügen. |
| `auftraege/<auftrag_id>.json` | Ein Auftrag vollständig: `auftrag` (Angaben auf Deutsch), `gemini_prompt` (das JSON für Gemini), `prompt_text` (der Originalprompt als Fließtext, Rückfall). |
| `alle-prompts.json` | Alle 129 Aufträge in einer Datei, z. B. für die Gemini-API (Plan B, Dokument 16). |
| `LUECKENANALYSE.md` | Ergebnis der Lückenanalyse: was eingebaut wird, was nur der Inhaber liefern kann, was ohne Auftrag bleibt und warum. |
| `index.json` | Übersicht: Auftrag, Bild-ID, Variante, Fassung, Priorität, Los, Lieferdatei, Zieldatei, Format, Quelle. |
| `../werkzeuge/gemini_json.py` | Erzeugt alles hier neu (siehe unten). |
| `../werkzeuge/anreicherung.json` | Pflichtelemente (`must_show`) und Prüfpunkte (`checkpoints`) je Auftrag, aus dem Bildauftrag abgeleitet und gegengeprüft. |

## Ablauf je Auftrag

1. Los öffnen (Reihenfolge unten), beim nächsten offenen Auftrag beginnen.
2. **Neuer Chat** in Gemini. Den JSON-Block des Auftrags **vollständig und unverändert** einfügen, ohne Zusatz, absenden.
3. **Nur das erste Bild zählt.** Prüfen mit der Kurzliste KL-1 bis KL-10 (unten) und den Prüfpunkten des Auftrags.
4. Besteht es: „In Originalgröße herunterladen“ und unter dem Namen der **Lieferdatei** speichern.
5. Besteht es nicht (Dokument 16, Abschnitt 6.2): neuer Chat mit demselben JSON (Versuch 2). Bei Priorität P1 und
   Grund KL-1, KL-4 oder KL-3 (nur Hände) stattdessen einmal „Mit Pro wiederholen“ im selben Chat. Fällt auch
   Versuch 2 durch: neuer Chat mit Nano Banana 2 (Versuch 3). Danach den Auftrag zurückstellen und den Grund notieren.
   Kein Nachbessern per Folgeanfrage.

Die Varianten a, b und c sind je ein eigener Auftrag in einem eigenen Chat (Dokument 16, Abschnitt 6.1); welche
Fassung auf die Seite kommt, entscheidet der Inhaber. Bildet Gemini das JSON nicht sauber ab, gilt der Fließtext
`prompt_text` aus `auftraege/<auftrag_id>.json` (dieselben Sätze, nur ohne Gliederung).

**Eilweg:** Zuerst nur diese 68 Aufträge erzeugen. Sie füllen jede Lücke einmal; die Varianten b und c folgen danach.

H01a-M, DE-H1, DE-H1-mobil, DE-H2, DE-H2-mobil, DE-H3, DE-H3-mobil, DE-H4, DE-H4-mobil, DE-H5, DE-H5-mobil,
A03a, A04a, A05a, A06a, F01a, F02a, K04a, K17a, L08a, L16a, L17a, L20a, L27a, DE-01 bis DE-10, DE-T1, B03a, K05a,
K11a, L05a, L06a, L07a, L09a, L10a, L14a, L29a, L32a, L33a, L36a, L43a, L47a, L52a, L53a, R03a,
R05a, R06a, R07a, L24a, L26a, L51a, R09a, R10a, R13a, R14a, R16a, H02a-M, H03a-M, L03a, R04a.

Nachbesserung (J-15, keine Lücke): K20a und K21a, sobald der Inhaber neue Bilder will (MA-73).

**Erst nach Rückfrage:** L20, L27, DE-01 bis DE-08, DE-10, DE-T1, B03, H02 und H03 mobil haben im Code noch keine
Bildstelle. Nach der Lieferung erscheinen sie nirgends von selbst (Gründe in `LUECKENANALYSE.md`). Wer Zeit sparen will,
erzeugt zuerst alle anderen Aufträge.

## Namen der Lieferdateien

Der Name sagt dem Eingangswerkzeug, welches Bild es ist. Er steht bei jedem Auftrag in der Kopfzeile.

| Art | Muster | Beispiel |
|---|---|---|
| Bild mit Variante | `<Bild-ID><Variante>.png` | `L09a.png`, `R05b.png`, `K17c.png` |
| Kopfbild mobil | `<Bild-ID><Variante>-mobil.png` | `H01a-mobil.png` |
| Designelement | `<DE-Kennung>.png` | `DE-01.png`, `DE-T1.png` |
| Designelement-Kopf | `<DE-Kennung>.png`, mobil mit `-mobil` | `DE-H1.png`, `DE-H1-mobil.png` |

Eine ID je Datei. Endung `.png`, `.jpg` oder `.webp`. Kein Zuschnitt, keine Bearbeitung: Zuschnitt auf das Master-Maß und WebP macht das Werkzeug.

## Reihenfolge der Lose

| Los | Aufträge | Priorität | Bild-IDs |
|---|---|---|---|
| J-01 | 10 | P1 | H01 mobil, DE-H1, DE-H1 mobil, DE-H2, DE-H2 mobil, DE-H3, DE-H3 mobil, DE-H4 |
| J-02 | 10 | P1 | DE-H4 mobil, DE-H5, DE-H5 mobil, A03, A04, A05 |
| J-03 | 10 | P1 | A05, A06, F01, F02 |
| J-04 | 10 | P1 | F02, K04, K17, L08 |
| J-05 | 10 | P1 | L16, L17, L20, L27 |
| J-06 | 10 | P1 2, P2 8 | L27, DE-01 bis DE-08 |
| J-07 | 10 | P2 | DE-09, DE-10, DE-T1, B03, K05, K11, L05 |
| J-08 | 9 | P2 | L05, L06, L07, L09, L10 |
| J-09 | 9 | P2 | L14, L29, L32, L33, L36 |
| J-10 | 6 | P2 | L36, L43, L47, L52 |
| J-11 | 10 | P2 | L52, L53, R03, R05, R06, R07 |
| J-12 | 8 | P2 1, P3 7 | R07, L24, L26, L51, R09, R10, R13, R14 |
| J-13 | 7 | P1 6, P3 1 | R16, H02 mobil, H03 mobil |
| J-14 | 4 | P2 | L03, R04 |
| J-15 | 6 | P1 | K20, K21 (Nachbesserung) |

Hinweise:

- **A03 bis A06** nur als Zeichnung (D-KACHELSTIL). Renderfassungen sind nicht mehr enthalten.
- **J-14** kam als letztes Los dazu, damit sich in J-01 bis J-13 nichts verschiebt. Es darf vorgezogen werden: An den zwei Stellen steht auf der Produktion heute der Platzhalter (Inhalt von `/autoschluessel/marken`, Ratgeber „Welche Schließanlage passt zu meinem Objekt?“). L04 und L50 sind seit F5c wieder belegt (A-103).
- **J-15** sind Nachbesserungen: K20 und K21 stehen schon auf der Seite. Neue Bilder ersetzen die Master nur nach Wahl des Inhabers (MA-73); bis dahin bleiben die bisherigen live. Prüfen wie immer mit KL-1 bis KL-10, dazu besonders: keine Stirnseite und kein Schlüsselkanal zu sehen, Ober- und Unterkante waagrecht und parallel.
- **H02 und H03 mobil** (J-13) nur, wenn der Inhaber den Kopf der Startseite wechseln will. Gewählt ist H01 (D-HERO); H02 und H03 liegen als Desktop-Reserve vor.
- **E01 bis E08** sind echte Fotos des Inhabers und werden nie erzeugt. Marken- und Modellseiten bleiben bis E08 ohne Kopfbild (K-39): Dasselbe erzeugte Bild auf 60 Seiten brächte keinen Informationsgewinn (R3).

## Kurzliste KL-1 bis KL-10

Volltext mit Prüfstellen: `../gemini/00-START.md`, Dokument 17, Abschnitt 1.1. Ein K.-o.-Punkt reicht zum Verwerfen.

| Nr. | Prüfung |
|---|---|
| KL-1 | Keine Schrift, keine Zeichen, keine Logos, Embleme, Kennzeichen, Hausnummern, Displaytexte |
| KL-2 | Kein Gemini-Zeichen, kein Wasserzeichen, Stempel, Rahmen, keine Signatur (Ecken prüfen) |
| KL-3 | Keine Personen, kein Gesicht; Hände nur, wo der Auftrag sie vorsieht, mit fünf Fingern, ohne Ringe und Tätowierungen |
| KL-4 | Mechanik plausibel: Schlüssel mit Reide, Schulter und Bart; Zylinder mit Schließbart; nichts doppelt, verschmolzen oder schwebend |
| KL-5 | Format und Lage wie bestellt; Hero Desktop rechts mit leerer Textzone links, Hero mobil tief im Bild mit leeren oberen 65 % |
| KL-6 | Familie getroffen: Stil, Hintergrund, Licht und Farbstimmung wie im Familienblock |
| KL-7 | Richtiges Motiv aus dem Angebot, genau das, was der Auftrag beschreibt (Anzahl der Teile zählen) |
| KL-8 | Keine Marke erkennbar, kein Fahrzeug, das an ein Modell erinnert |
| KL-9 | Ehrliche Anmutung: kein vorgetäuschter eigener Betrieb, keine Einbruchs- oder Anleitungsszene |
| KL-10 | Bildgüte: scharf, keine verwaschenen Flächen, keine Treppenkanten, keine Artefakte |

## Aufbau des JSON

`gemini_prompt` gliedert die Sätze des Originalprompts nach Aufgabe: `image_type`, `scene`, `camera`, `composition`,
`background`, `lighting`, `colour_palette`, `materials`, `people`, `hardware_rules`, `realism_and_quality`,
`strictly_forbidden`, `avoid`, `output`. **Jeder Satz des Originals steht genau einmal im JSON**; das prüft das
Werkzeug bei jedem Lauf. Dazu kommen vier Felder:

- `critical_details` (seit Runde 3, direkt nach `scene`): Vorgaben je Bild-ID gegen die Fehler, an denen frühere Versuche gescheitert sind, etwa Lage der Mobil-Köpfe in Prozent der Bildhöhe, glatte Tasten, gefräster Bart, gleiche Spur, flacher Ring, erfundenes Fahrzeug, Lage des Zylinders, keine Lichttechnik im Bild.

- `must_show`: Pflichtelemente, nur aus den Sätzen des Auftrags abgeleitet, nichts Neues.
- `checkpoints`: die Prüfpunkte des Auftrags als Vorgaben, ohne Gegenstände, die die Szene nicht enthält (keine Einladung an das Modell).
- `extra_safeguards`: Lehren aus den verworfenen Bildern von F5 und F5b, zum Beispiel: echtes Foto statt Zeichnung, wo verlangt; Zahl der Teile genau; Halb- und Doppelzylinder unterscheiden; Notschlüssel im Gehäuse; Bärte gleich geschnitten.

## Abgabe und Einlesen

1. Lieferdateien auf den Branch `bilder/eingang` in den Ordner `_werkstatt/ausbau/bilder/eingang/` legen (wie beim Einlesen F5b).
2. Das Einlesen übernimmt `node _werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs` (Zuordnung über den Dateinamen,
   Zuschnitt auf das Master-Maß, WebP, Register). Probelauf ohne Schreiben: `--trocken`.
3. Sobald eine ID im Register steht, erscheint das Bild an seiner Bildstelle; der ruhige Platzhalter verschwindet von selbst.
   Jeder Platzhalter trägt `data-bild-id`, damit sich jede Lücke auf der Seite ihrem Auftrag hier zuordnen lässt.

## Neu erzeugen

Aus der Repository-Wurzel:

```bash
python3 _werkstatt/redesign-paket-2026-12/werkzeuge/gemini_json.py --anreicherung _werkstatt/redesign-paket-2026-12/werkzeuge/anreicherung.json --pruefen
```

```bash
python3 _werkstatt/redesign-paket-2026-12/werkzeuge/gemini_json.py --anreicherung _werkstatt/redesign-paket-2026-12/werkzeuge/anreicherung.json --lose-fest _werkstatt/redesign-paket-2026-12/gemini-json/index.json
```

Der erste Befehl prüft nur (Treue, Schema, Vollständigkeit), der zweite schreibt. Nach jedem Einlesen neuer Bilder
erneut laufen lassen: Gelieferte IDs fallen dann aus den Losen heraus. `--lose-fest` liest Los und Nummer aus dem
bisherigen `index.json`: Jeder Auftrag behält seinen Platz, neue Aufträge kommen in ein neues Los dahinter (so J-14 und J-15),
Lücken in einem Los bleiben frei. Nachbesserungen stehen im Generator in `NACHBESSERUNG`; nach dem Austausch eines
Masters dort entfernen, sonst bleiben ihre Aufträge stehen. Ohne die Option werden alle Lose neu nach Priorität gebildet; das nur, solange
noch niemand an den Losen arbeitet.

Danach das Paket der Runde 3 neu bauen (liest `auftraege/`, schreibt `runde3/`; `--pruefen` schreibt nichts):

```bash
python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde3_paket.py
```

Das Paket der Runde 4 entsteht ebenso aus `auftraege/` (schreibt `runde4/`; `--pruefen` schreibt nichts):

```bash
python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde4_paket.py
```

Quellen: `prompts/*.txt` (Dokumente 14 und 15, wortgleich), `fusion/GEMINI-DESIGNELEMENTE.md`, `auftraege.csv`.
