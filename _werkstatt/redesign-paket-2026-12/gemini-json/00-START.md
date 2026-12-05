# Gemini · JSON-Fassung aller Bildaufträge

Diese Fassung **ersetzt für die Erzeugung** die Fließtext-Prompts aus `gemini/`. Inhalt und Reihenfolge sind gleich; jeder Auftrag ist jetzt eine ausführliche JSON-Spezifikation (152 bis 278 Zeilen, im Mittel 216), damit Gemini nichts dazuerfindet:

- **scene:** jeder Satz des bisherigen Bildauftrags wortgleich, dazu die Regel „genau diese Gegenstände in genau dieser Anzahl, sonst nichts“.
- **objects_anatomy:** für jeden genannten Gegenstand Aufbau, echte Maße und typische Generatorfehler (Profilzylinder, Schlüssel, Klappschlüssel, Smart Key, Transponder, Drücker, Rosette, Schloss, Briefkasten, Ring, Anhänger, Tastatur, Fahrzeug, Hände und mehr).
- **style, camera, lighting, background, color_palette:** Stil-DNA der Referenzfamilie in neutralen Worten (Licht, Format, Füllung, Material), ohne Markennamen und ohne fremdes Motiv.
- **hard_constraints, negative, self_check_before_output:** Mechanik, Maßstab, keine Schrift, keine Marke, keine Personen, genaues Format.

Erzeugt mit `werkzeuge/json_prompts.py` aus `auftraege.csv`, `prompts/` und `fusion/GEMINI-DESIGNELEMENTE.md`; Familien: {'AZ': 31, 'AR': 21, 'H': 28, 'K': 56, 'S': 162, 'F': 14, 'T': 1}.

## So arbeitest du

1. Los-Datei öffnen (Rohadresse wie in PROMPT.md, Abschnitt 2, mit `gemini-json/lose/<Datei>`), Aufträge von oben nach unten.
2. Richtiges Konto, **Neuer Chat**, Modell prüfen (bei „Lite“ nichts senden, Konto ruht).
3. Den Block aus dem Codeblock **als eine Zeile** einfügen (Einfügen aus der Zwischenablage, nicht Zeichen für Zeichen tippen). Erstes Wort „Generate“, letztes Zeichen `}`. Absenden.
4. Antwortet Gemini mit Text statt Bild: technischer Fehlschlag (Dokument 16, Abschnitt 7.2), neuer Chat, gleicher Block.
5. Nur das erste Bild zählt. Prüfen mit KL-1 bis KL-10 und den Prüfpunkten des Eintrags.
6. Bestanden: „In Originalgröße herunterladen“, Protokollzeile mit `bemerkung` „json“. Ausschuss: Grund ins Protokoll, neuer Versuch in neuem Chat; nach dem dritten Ausschuss `blockiert` an CODE und weiter.
7. Mindestens 60 Sekunden zwischen zwei Absendungen; Ruheregel und Kontowechsel nach Dokument 16, Abschnitt 7.

**Reihenfolge:** P1 → H-1 → P2 → H-2 → G-P1-01 … G-P1-13 → H-3 → G-P2-01 … G-P2-12 → H-4 → G-P3-01, G-P3-02 → H-5. Die Designelemente (`DE-DESIGNELEMENTE.md`) laufen nach H-2 in Ruhezeiten anderer Konten oder nach G-P1-13.

## Dateien

| Datei | Inhalt | Aufträge |
|---|---|---|
| `gemini-json/lose/P1-PROBELAUF.md` | P1 Probelauf | 2 |
| `gemini-json/lose/P2-MUSTERRUNDE.md` | P2 Musterrunde | 12 |
| `gemini-json/lose/G-P1-01.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-02.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-03.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-04.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-05.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-06.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-07.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-08.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-09.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-10.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-11.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-12.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini-json/lose/G-P1-13.md` | P3 · Produktion Priorität 1 | 4 |
| `gemini-json/lose/G-P2-01.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-02.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-03.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-04.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-05.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-06.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-07.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-08.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-09.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-10.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-11.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini-json/lose/G-P2-12.md` | P4 · Produktion Priorität 2 | 6 |
| `gemini-json/lose/G-P3-01.md` | P5 · Produktion Priorität 3 | 10 |
| `gemini-json/lose/G-P3-02.md` | P5 · Produktion Priorität 3 | 10 |
| `gemini-json/lose/DE-DESIGNELEMENTE.md` | Fusion · Designelemente | 21 |
| `gemini-json/prompts/` | dieselben JSON-Spezifikationen lesbar formatiert, eine Datei je Auftrag | 313 |

## Kurzliste KL-1 bis KL-10 (Dokument 17, Abschnitt 1.1)

| Kürzel | Prüfe | Woran du es siehst | K.-o. in Dokument 13 |
|---|---|---|---|
| KL-1 | **Keine Schrift, keine Zeichen:** Buchstaben, Ziffern, Pseudo-Schrift, Logos, Embleme, Prägungen mit Zeichen, Kennzeichen, Hausnummern, Namens- oder Klingelschilder, Text auf Displays und Papieren | Tasten, Schlüsselköpfe, Zylinderstirn, Werkzeuge, Displays, Dokumente, Türen, Fahrzeuge | K.-o. K1 |
| KL-2 | **Kein Gemini-Zeichen**, kein Wasserzeichen, Stempel, Rahmen, Signatur | Ecken, besonders unten rechts | K.-o. K5 |
| KL-3 | **Keine Personen:** kein Gesicht, auch nicht angeschnitten, gespiegelt, als Silhouette; Hände nur, wo der Eintrag sie vorsieht, dann mit fünf Fingern, ohne Ringe und Tätowierungen | ganze Fläche, Glas und Metall | K.-o. K3, K.-o. K6 |
| KL-4 | **Mechanik plausibel:** Schlüssel mit Reide, Schulter und Bart, Einschnitte an der richtigen Kante; Zylinder mit Schließbart und richtigem Umriss; Klappschlüssel mit Gelenk; keine doppelten, verschmolzenen oder schwebenden Teile | Mechanik-Block Satz für Satz | K.-o. K2 |
| KL-5 | **Format und Lage:** quadratisch, quer oder hoch wie bestellt; Motiv dort, wo die Familie es verlangt (Hero Desktop rechts mit leerer Textzone links, Hero mobil tief im Bild zwischen etwa 66 und 92 % der Bildhöhe mit leeren oberen 65 % (Klärung K-31); sonst mittig mit Rand) | Gesamteindruck | K.-o. K7 (grob), K.-o. K8 |
| KL-6 | **Familie getroffen:** Stil (Zeichnung oder Foto), Hintergrund (Weiß, freigestellt, Szene), Licht und Farbstimmung wie im Familienblock; beim Hero ist die Textzone sehr dunkel und ruhig | Vergleich mit dem ersten gewählten Bild der Familie | Q1, Q2, Q3 (grob) |
| KL-7 | **Richtiges Motiv aus dem Angebot:** das, was der Bildauftrag beschreibt; kein Tresor, Briefkasten, Mülltonnenschloss; in Familie A Farbe nur in A02 und dort nur ein farbiges Teil | Bildauftrag lesen, Dokument 12 | K.-o. K9, K.-o. K12 |
| KL-8 | **Keine Marke erkennbar:** kein Fahrzeug, das an ein Modell erinnert; keine typischen Herstellermerkmale an Zylindern, Beschlägen, Schlüsseln | Kühlergrill, Leuchten, Griffform, Kopfform | K.-o. K4 |
| KL-9 | **Ehrliche Anmutung:** wirkt nicht wie eigene Werkstatt, eigenes Team oder echter Kundenauftrag; keine Einbruchs-, Gewalt- oder Anleitungsszene; kein nachgestelltes Referenzbild | „Würde ein Kunde das für ein Foto aus dem Betrieb halten?“ | K.-o. K10, K.-o. K11, K.-o. K13 |
| KL-10 | **Bildgüte:** scharf, keine verwaschenen Flächen, keine Treppenkanten, keine groben Artefakte; Modell nicht „Lite“ | Großansicht | Q6 |

Ein Bild mit Schrift, Logo, Person, falscher Mechanik oder falschem Format wird nie heruntergeladen. Bilder werden nicht bearbeitet, beschnitten oder gefiltert; das macht CODE. Alt-Texte bleiben wie im Eintrag (mit „KI-generiert“ in Kaufwegen nach Dokument 13).
