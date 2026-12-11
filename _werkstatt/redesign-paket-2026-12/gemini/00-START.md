# Gemini · alles für die Bilderzeugung

Diese Dateien enthalten jeden Prompt des Pakets **wortgleich** aus `prompts/`, geordnet nach Phase und Los, mit Format, Zieldatei, Alt-Text und Prüfpunkten. Quelle bleiben Dokument 14 und 15; erzeugt mit `werkzeuge/gemini_lose.py`.

## So arbeitest du (Kurzfassung von Dokument 16, Abschnitt 5)

1. Los-Datei öffnen (Rohadresse wie in PROMPT.md, Abschnitt 2, mit `gemini/lose/<Datei>`), Aufträge von oben nach unten.
2. Richtiges Konto prüfen (Avatar und `/u/N`), **Neuer Chat**, Modell prüfen: bei „Lite“ oder „Flash-Lite“ nichts senden, Konto ruht.
3. Prompt aus dem Codeblock **vollständig und unverändert** einfügen; erstes und letztes Wort prüfen, der letzte Satz ist der Formatsatz. Absenden.
4. Höchstens alle 20 Sekunden nachsehen; nach 3 Minuten ohne Bild abbrechen und neu versuchen.
5. Nur das erste Bild zählt. Prüfen mit der Kurzliste unten und den Prüfpunkten des Eintrags.
6. Bestanden: „In Originalgröße herunterladen“ (nie Rechtsklick, nie Screenshot als Datei), Download bestätigen lassen, Protokollzeile.
7. Ausschuss: nicht herunterladen, Grund ins Protokoll, neuer Versuch in neuem Chat (Dokument 16, Abschnitt 6.2). Nie im Chat nachbessern lassen.
8. Mindestens 60 Sekunden zwischen zwei Absendungen. Ein Auftrag, ein Konto, ein Tab zur Zeit. Kontowechsel nur nach „Ja“ des Nutzers (Dokument 16, Abschnitt 7.3).

**Reihenfolge und Haltepunkte:** H-0 (Einrichtung) → P1 Probelauf → **H-1** → P2 Musterrunde → **H-2** (Inhaber wählt Kachelstil, Akzent, Hero) → P3 Lose G-P1-01 bis G-P1-13 → **H-3** → P4 Lose G-P2-01 bis G-P2-12 → **H-4** → P5 Lose G-P3-01 und G-P3-02 → **H-5**. An jedem Haltepunkt wartest du auf CODE und den Nutzer.

## Dateien

| Datei | Inhalt | Aufträge |
|---|---|---|
| `gemini/lose/P1-PROBELAUF.md` | P1 Probelauf (A01a, A01b, Pro-Wiederholung an A01b) | 2 |
| `gemini/lose/P2-MUSTERRUNDE.md` | P2 Musterrunde M-01 bis M-12 | 12 |
| `gemini/lose/G-P1-01.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-02.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-03.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-04.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-05.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-06.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-07.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-08.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-09.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-10.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-11.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-12.md` | P3 · Produktion Priorität 1 | 10 |
| `gemini/lose/G-P1-13.md` | P3 · Produktion Priorität 1 | 4 |
| `gemini/lose/G-P2-01.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-02.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-03.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-04.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-05.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-06.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-07.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-08.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-09.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-10.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-11.md` | P4 · Produktion Priorität 2 | 10 |
| `gemini/lose/G-P2-12.md` | P4 · Produktion Priorität 2 | 6 |
| `gemini/lose/G-P3-01.md` | P5 · Produktion Priorität 3 | 10 |
| `gemini/lose/G-P3-02.md` | P5 · Produktion Priorität 3 | 10 |
| `gemini/ALLE-PROMPTS.md` | alles in einer Datei, zum Nachschlagen | 274 |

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

Ein Bild mit sichtbarem Gemini-Zeichen, Schrift, Logo, Person oder falschem Format wird nie heruntergeladen. Du beschneidest und bearbeitest nichts; das macht CODE.
