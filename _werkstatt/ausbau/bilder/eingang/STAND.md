# Arbeitsstand CHROME (für Wiederaufnahme nach Kontextverlust)
- Tabs: K1=/u/2 (Tab 1227455619, schmales Fenster 616x666, Modus Neon), K2=/u/7 (1227455616), K3=/u/9 (1227455613), K4=/u/1 (1227455614, mit Seitenleiste), K5=/u/8 (1227455615)
- Ablauf je Auftrag: neuer Chat -> + -> "Bild erstellen" -> Prompt tippen -> Seitenverhaeltnis-Regler -> Senden -> Bild pruefen -> Download-Pfeil oben rechts AM BILD (nie aufs Bild klicken: oeffnet Editor)
- Koordinaten (1491x812, ohne Seitenleiste K2/K3/K5): + (475,405), Bild erstellen (540,616), Eingabe (640,641), Regler (604,733), Optionen x=510: 1:1 y547, 9:16 y582, 3:4 y618, 4:3 y654, 16:9 y690, Senden (1067,684)
- K4 (Seitenleiste): Neuer Chat (80,75), + (592,404), Bild erstellen (658,615), Eingabe (800,641), Regler (722,733), Optionen x=628, Senden (1184,684)
- K1 (schmal): Neuer Chat (549,32), + (52,612), Bild erstellen (127,503), Eingabe (200,525), Regler (162,620), Optionen x=75: 1:1 y425, 9:16 y478, 3:4 y530, 4:3 y582, 16:9 y633, Senden (560,570)
- Regler kennt nur 1:1, 9:16, 3:4, 4:3, 16:9 -> 21:9 als 16:9, 3:2 als 4:3 (Formatsatz bleibt)
- K3 liefert weisse Hintergruende grau -> K3 nur Szenen (protokoll/klassen.json)
- Mobil-Heros (-M) systematisch zu hoch -> zurueckgestellt; H03b/H03c: Tastensymbole -> zurueckgestellt nach 2-3 Versuchen
- Helfer: werkzeug/next.py (mark/next), werkzeug/prompt.py N, werkzeug/log.py JSON
- Ab 21:20 Nachtlauf: nur fotorealistisch (A-Motive nur Render R), strenger pruefen, Helfer werkzeug/pick.py KONTO
- 21:25 Fenster geaendert: Breite 1568; ohne Seitenleiste: + (558,H/2), Bild erstellen (+60,+176), Eingabe y=H-141 x=640, Regler (666,H-65), Optionen x=590 y=H-221/-191/-163/-133/-103, Senden (1051,H-107). K2 H=593, K5 H=559, K4 H=593 (Seitenleiste), K1 616x707
- K1 Fenster wieder 486x769: + (55,716), Bild erstellen (126,570), Eingabe (120,628), Regler (130,722)
- 21:27 K2 LIMIT ERREICHT - Erneuerung 06.12. 01:19 (Meldung: Limit erreicht. Einige Funktionen sind nicht verfuegbar.) Modus springt dann auf Automatic
- 21:29 K5 LIMIT - Erneuerung 01:20; K08b offen
- 21:30 K4 ruht (2 Fehlschlaege, vermutlich Limit) ca. bis 01:17
- 21:30 K3 LIMIT - Erneuerung 01:20; C02a offen

## Stand 06.12. 01:27 (Berlin)
- Nachtlauf um 22:06 durch den Nutzer unterbrochen; Chrome-Verbindung danach getrennt. Wiederaufnahme-Trigger um 01:26 gefeuert, aber nicht weitergearbeitet (Unterbrechung + keine Chrome-Werkzeuge).
- Letzter erzeugter Auftrag: K16a (q71, Zeile 82). Naechster offener: K16b (q72, Zuweisung zurueckgenommen).
- Zurueckgestellt: q39 K08b, q45/q46 K04b/c, q50 C02a, q65-67 L01a/b/c (Schloss-Symbole bzw. Bart am Smart-Key).
- K15a (q68) nicht bestanden (einseitige Zahnung), nicht zurueckgestellt.
- 04:42 Tastenschluessel-Auftraege (button/fob/remote) in state.json btn_spaeter + deferred gelegt (systematisch Symbole); spaeter ggf. wieder freigeben
- 04:40 Fenster neu: K2-K5 1502x777 ohne Seitenleiste: + (479,388) leerer Chat, Bild erstellen (545,598), Eingabe (640,605), Regler (608,697), Optionen x=513: 1:1 508, 9:16 545, 3:4 582, 4:3 617, 16:9 653, Senden (1073,647); nach Scroll 3: Download (1101,17). K1 486x810: + (55,757)
- 04:45 F01 (Autos) systematisch markenaehnlich (realen Modellen nachempfunden) -> F02a-c ebenfalls zurueckgestellt
- 05:11 L14 (Tuergriff sichtbar), L06 (Rohling andere Form), L20, L28 b/c, L17 systematisch fehlerhaft

## Nachtrag 06:09 (Lauf nach Reset)
- KL-Kuerzel korrigiert (Zeilen 77-188): Mechanik = KL-4, Format/Lage = KL-5, Motiv/Bildauftrag = KL-7, Marke = KL-8. Vorher teils um eins verschoben.
- Startzeiten laufender Auftraege in protokoll/starts.txt.
- K1 (schmales Fenster): Pruefung in Originalaufloesung per Overlay (#qaov, nur Anzeige, danach entfernt).
- Systematisch: Draufsicht/Flat-Lay wird ignoriert (L30b, L37b); L33a/b Zylinderabdeckung fehlt; R06a/b Tuerdruecker statt abschliessbarem Griff.
- Kein Konto bisher mit Limit-Meldung (Stand 06:09).
- 06:25 K1-Fenster jetzt 486x769 (Leiste "App installieren"): + (55,716), Bild erstellen (125,572), Eingabe (150,627), Format (131,722), Optionen x=73: 1:1 y528, 9:16 y580, 3:4 y632, 4:3 y684, 16:9 y736, Senden (429,672).
- qa_ergebnis vereinheitlicht auf KL-bestanden / KL-ausschuss (Dok. 16).
- Szenen-Warteschlange fuer K3 leer -> Wiederholungen per werkzeug/retry.py (versuch 2/3, ohne systematische Faelle).

## 06.12.2026, 06:35 – Generierung pausiert, Umstellung auf Bildplätze
- Inhaber: viele Bilder ohne logischen Bezug zur Seite. Wunsch, Bilder von sicher24 zu kopieren/duplizieren, abgelehnt (fremde Fotos; Paket Dok. 03 und Rote Linie R11: nur Maße und Muster, nie Bild).
- Entscheidung Inhaber 06:3x: Bildplätze auf sicher24 analysieren (nur Motiv/Zweck beschreiben), mit SM24-Zielabschnitten (08, 09, 12) abgleichen, je Bildplatz eigenen angepassten Prompt schreiben und vor dem Generieren vorlegen.
- Letzte Zeilen: 238 A06b bestanden (K1), 239 A06c und 240 H03c V3 technischer Fehler (K2, K4). K5 K15a und K3 L17a nicht abgeschickt (Eingabe leer), aus retry_assigned entfernt.
- Kein Konto hat bisher "Limit erreicht" gezeigt.
- 06:5x Analyse fertig: neue Bildaufträge H03n (+mobil), A02n, A03n, L16n, L17n, L20n, L01n, R03n in protokoll/angepasste-bildauftraege-2026-12-06.md und neu/prompts.json. Blöcke wörtlich aus Dok. 13, nur Teil 1 neu; bei H03n erster Satz STIL-H auf Werkstatt-Innenraum. Wartet auf Freigabe des Inhabers, dann generieren.

## 08:55 Zwischenstand (Runde nach 07:37-Auftrag)
- Paket-Nachholjobs (-p) abgearbeitet; Hero-mobil (9:16) scheitert durchgehend an KL-5 (Motiv sitzt bei 33-42 % statt ab 66 % Bildhoehe) -> H01b/c-M, H02b/c-M Ausschuss.
- Neu: neu/paket3.py legt 60 Wiederholungsjobs (-r, Versuch 2) aus queue.json an (Paketprompt + Tastensatz/Fraessatz, je nach Inhalt); L17a-c/L20a-c uebersprungen, weil durch Neumotive L17n/L20n ersetzt.
- neu_log.py schreibt bei -r-Jobs schritt_id PAKET-WDH und die Versuchsnummer.
- Kein Konto im Limit bisher.

## 09:17 Unterbrechung: Chrome-Erweiterung antwortet nicht mehr
- Letzte Zeile 348 (L35b-r Ausschuss). L38a-r war K1 zugeteilt, aber nicht gestartet -> Zuteilung zurueckgenommen.
- Offen in Gemini, noch zu pruefen: K2 L34b-r (Wiederholen 09:16:50), K3 L35a-r (Wiederholen 09:16:50), K4 L36a-r (Start 09:16:12), K5 L36b-r (Start 09:16:18).
- 09:11-09:16 mehrere technische Fehler (K2-K5), kein "Limit erreicht".
- Systematisch gescheitert und zurueckgestellt: Hero mobil 9:16 (KL-5), L27 Schwenkriegel, L14 Fahrzeugtuer, L06 Kopierfraese, R03 Zollstock; L32a/b-r nach techn. Fehlern in 'spaeter'.

## 09:31 Fortsetzung geplant, aber Chrome-Werkzeuge weiterhin nicht verbunden
- Keine Chrome-Werkzeuge in der Sitzung; die vier offenen Bilder (K2 L34b-r, K3 L35a-r, K4 L36a-r, K5 L36b-r) sind ungeprueft.
- Eingebauter Browser nicht genutzt: dort sind die Konten K1-K5 nicht angemeldet, Anmelden ist nicht erlaubt.

## 10:02 Zweiter Verbindungsversuch: Chrome-Werkzeuge weiterhin nicht verbunden, keine weitere automatische Pruefung geplant.

## 15:18 Nutzer fragt erneut nach Kopieren der sicher24-Bilder -> erneut abgelehnt (Urheberrecht, R11); Arbeit mit eigenen Prompts fortgesetzt.

## Stand 16:10 (06.12.2026)
- Seit Wiederaufnahme 15:12 (Zeilen 349-422): 41 KL-bestanden (heruntergeladen), 24 KL-ausschuss, 9 fehlschlag-technisch. Gesamt bestanden im Protokoll: 216.
- Neues Vorgehen fuer Qualitaet: Realsatz/Studiosatz in jedem Prompt, Pruefung jedes Bildes in Originalaufloesung, genau eine Korrekturrunde im selben Chat bei Einzelfehler. Korrekturrunden beheben zuverlaessig: Tastensymbole, ungefraeste Baerte, falsche Teile (Smart-Key statt Klappschluessel), Rahmenueberlappung, Knaufzylinder ohne Profilkoerper.
- Wirkungslos blieb die Korrektur bei aufrecht stehenden Schluesseln (R16a) -> Motiv zurueckgestellt; ebenso L51 (Rahmenschloss) zurueckgestellt.
- Promptanpassungen fuer offene Auftraege: Rueckseitensatz (Smart-Key/Klappschluessel mit glatter Rueckseite nach oben), Knaufsatz (Knauf auf Profilzylinderkoerper), Variationssatz v2 bei Kopfbildern in Alternativfassung (Kameraposition beibehalten).
- Noch kein Konto hat "Limit erreicht" gemeldet. Offen: 59 Varianten-Auftraege plus spaeter-Liste.

## Stand 17:23 (Fortsetzung Varianten- und Korrekturbetrieb)

- Protokoll bis Zeile 502. Seit 16:10 (Zeile 423 bis 502): 38 KL-bestanden, 25 KL-ausschuss, 17 fehlschlag-technisch. Gesamt: 254 bestanden.
- Kein Konto hat bisher "Limit erreicht" gemeldet; vereinzelte technische Fehler und eine Ablehnung (Rohlingsregal L03a, zurueckgestellt).
- Neue Pruefpunkte aus dieser Runde:
  - Knaufzylinder: Perspektive pruefen, es darf nur die vordere Knaufstirnflaeche sichtbar sein (zwei sichtbare Aussenstirnflaechen = KL-4).
  - Softbox-Formulierung erzeugt teils Lichtformer im Bild (schwarzkantige Platte) -> KL-6.
  - Schluesselringe muessen flach liegen, nicht senkrecht stehen.
  - Tuerszenen: Tuerblatt muss die Oeffnung fuellen (Tuerblattsatz), Druecker darf nicht ueber eine unrealistisch schmale Tuerflaeche ragen.
  - Schliesser-Arm muss sichtbar in der Gleitschiene laufen; Kamera nur an einem Halter.
- Prompt-Anpassungen: Knaufsatz (A05), Tuerblattsatz (L28), Nasensatz (K19c, Nase an der Teilung), Ausschnittsatz (K10a), Rohlingsatz (L03a), Handsatz (L38a), VS2-alt fuer alle offenen v2-Jobs.
- Runde 5 angelegt: 54 neue Varianten v3/v4 (nur Licht- oder Hintergrundvariation, Kamerastandpunkt bleibt) fuer 27 bestandene Motive.

## Stand 18:26 (06.12.)

- Protokoll bis Zeile 579. Seit Checkpoint 17:23 (Zeile 503–579): 32 KL-bestanden, 36 KL-ausschuss, 9 fehlschlag-technisch. Gesamt: 286 bestanden.
- Limits: K2 ab ca. 18:04 (wieder 20:19), K5 ab ca. 18:22 (wieder 20:20), K4 ab ca. 18:22 (wieder 20:17), K3 ab ca. 18:23 (wieder 20:20). K1 noch aktiv.
- K1-Fenster wechselte gegen 18:19 vom Mobil- auf Desktop-Layout (1053x769); Ablauf angepasst: "+" (253,383) → "Bild erstellen" (320,596) → Eingabe (450,597) → Seitenverhaeltnis (384,687): 1:1 (287,500), 4:3 (287,610), 16:9 (287,645) → Senden (850,638). Download-Symbol bei Bildoberkante +28 px, x = rechter Bildrand −40.
- Neue Pruefpunkte: Personen im Hintergrund (Empfang) → Korrektur; Studio-Schirm/Softbox im Bild → Ausschuss; Hintergrundweiss per Canvas-Pixelwert pruefen (Screenshot-Farben unzuverlaessig); Schluesselring muss flach liegen; Bart darf kein Rohling sein; doppelte Knaeufe; Pseudo-Gravuren auf Zylindern und Baerten.
- Prompt-Anpassungen: L21c-p-v4 Transponder flach; Schluesselsatz entfernt bei L41b, L45a/b, R01a (keine Schluessel im Motiv bzw. leere Schale); Tuerblattsatz fuer L28b-v3/v4; Knaufperspektive-Satz und "keine Lichttechnik im Bild" fuer A05c-p-v4.

## Stand 18:52 (06.12.)
- Protokoll bis Zeile 593. Seit 18:26: 8 KL-bestanden (F05b-v3, F05b-v4, L38a-v4, L40a-v3, L40a-v4, L01na, H03n-mobila, L32a), 5 KL-ausschuss (Korrekturrunden L38a-v3 zweimal verworfen; L38a-v4, L40a-v4, L32a nach Korrektur bestanden).
- Gesamt: 294 KL-bestanden, 250 KL-ausschuss, 46 fehlschlag-technisch, 3 ablehnung.
- Alle fuenf Konten im Limit: K1 wieder ab 20:14, K4 20:17, K2 20:19, K3 und K5 20:20.
- Beobachtung K1: zweimal wurde eine gesendete Anfrage ohne Meldung verworfen (Text kam zurueck ins Eingabefeld); erneutes Senden funktionierte. Kurz danach Limit.
- Neue Pruefpunkte: Zollstock-Glieder gleich lang und Gelenk am Gliedende; Schliessblech nie neben Knauf/Zylinder; Kamera nur mit einer Halterung; Zylinder nie nackt ohne Schild; Hauptschloss zeigt Falle (auf Drueckerhoehe) und Riegel.
- Prompt-Patches: L38a-r-v4 (zwei gleich lange Glieder offen, Rest gefaltet), L32b-r (Falle/Riegel/Langschild). Backups jobs.vor-l38a-v4-patch.json, jobs.vor-l32b-patch.json.
- Runde 6 (neu/runde6.py): 36 neue Varianten v5/v6, abgeleitet nur aus BESTANDENEN v3/v4-Prompts; nur Licht/Schatten/Hintergrund getauscht. Bei 11 Varianten, deren Quelle erst nach Korrektur bestand, ist der Korrektursatz fest eingebaut. Backup jobs.vor-runde6.json.
- Naechste Auftraege nach Reset: L32b-r, L03a-r-v1/v2 (spaeter), dann Runde-6-Varianten; Nachholkandidaten A05a-p-v4 (Schirm) und R01a (Ring flach).

## Stand 20:16 (06.12.)
- Geplante Fortsetzung um 20:15 ausgeloest, aber die Chrome-Werkzeuge sind nicht verbunden (Erweiterung/Seitenleiste getrennt). Eingebauter Browser bleibt laut Vorgabe tabu. Keine neuen Generierungen; Warteschlange (L32b-r, L03a-r-v1/v2, 36 Runde-6-Varianten) liegt bereit.

## Stand 22:42 (06.12.) – J-Lose (Bildaufträge 2026-12-06, JSON)
- Arbeitsweise: je Auftrag neuer Chat, JSON unverändert eingefügt, nur erstes Bild bewertet (KL-1..10 + Prüfpunkte), bei Ausschuss Versuch 2 im neuen Chat; Versuch 3 (Nano Banana 2) entfällt, da kein Modellwechsel – danach zurückgestellt.
- Protokollzeilen 594–676 (schritt_id "<Los>-JSON"); Lieferdatei-Name steht in der Bemerkung, Umbenennen übernimmt CODE.
- Bestanden (33): L03a, R04a, DE-H2, DE-H3, DE-H4, DE-H5, A03a, A05a, A06a, K04a, L16a, DE-09, K05a, K11a, L07a, L09a, L10a, L14a, L33a, L47a, L53a, R06a, L26a, L51a, R09a, R13a, R14a, R16a, L03b, R04b, A03b, A03c, A05b.
- Zurückgestellt (20, Gründe in j_state.json): H01a-M, DE-H1, DE-H2-mobil, A04a, F01a, F02a, K17a, L17a, L05a, L06a, L29a, L36a, L43a, L52a, R03a, R05a, L24a, R10a, A04b, A04c.
- Konten: K1 Limit 22:11 (Reset laut Hinweis am 7. Dez.); K4 ab 22:11 genutzt; ab ca. 22:35 Fehlermeldungen ohne Bild auf K4 und K2 (Dienststörung vermutet) – A05c/A06b werden wiederholt, Versuchszähler zurückgesetzt.
- Hinweise für CODE (wiederkehrende Gemini-Fehler):
  - Tastensymbole auf Funkschlüsseln trotz Schutzsatz (L05a, L52a, R10a, L53a V1).
  - Schlüsselring steht senkrecht statt flach (A04a/b/c) – Satz "the steel ring lies flat on the paper" ergänzen.
  - Doppeltüren: Drücker nicht gespiegelt (L24a) – Satz zu gespiegelten Drückern oder Standflügel ohne Drücker.
  - Schlossaufbau: Riegel/Falle-Höhen falsch (R03a), Querriegel-Tür ohne Drücker (L43a), Schublade mit Schloss im Korpus (R05a).
  - Rettungszeichen angeschnitten/am Türblatt (L36a) – Variante b ohne Zeichen empfohlen.
  - Mobil-Heros: Motiv immer bei ~50 % statt 66–92 % Höhe (KL-5).

## Stand 23:57 (06.12.) – J-Lose, Fortsetzung
- K2 lief bis 23:27, danach zwei Gemini-Fehlerantworten (Dienststörung, nicht als Versuch gezählt); Wechsel auf K3 (ab 23:30 stabil).
- Neu bestanden: L16b, L16c (je Versuch 2), L17c, K05b, L43b.
- Neu zurückgestellt (2× KL-Ausschuss): K04c, K17b, K17c, K11b, L05b, L17b, L06b, L07b, L09b, L10b, L14b, L29b, L33b, L36b, L47b.
- Häufige Fehler: Tastensymbole auf Funkschlüsseln, gespiegelte/falsche Rohlinge in Kopierfräsen, frei stehende oder schwebende Teile, Schutztuch im Türspalt (K13), Schrift am Zündschloss, Panikstange über Türkante.
- Hinweise für CODE: K05b weicher Kontaktschatten (Freisteller); L16b/L16c Nahaufnahme statt extremem Makro; L17c Telefon leicht schräg; L43b Aufnahmen an der Zarge.

## Stand 00:30 (07.12.) – J-Lose abgearbeitet
- Alle freigegebenen J-Aufträge sind bearbeitet: 43 bestanden, 49 nach 2 Versuchen zurückgestellt.
- Neu bestanden seit 23:57: L53b, R06b.
- Neu zurückgestellt: L52b, R03b, R05b, DE-H1-mobil, DE-H3-mobil, DE-H4-mobil, DE-H5-mobil, H01b-M, H01c-M, F02c.
- Mobile Heros: Gemini setzt die Motivgruppe durchweg bei 36–53 % statt 66–92 % der Bildhöhe; mit dem festen JSON nicht erreichbar.
- Offen bleiben nur die 50 Aufträge, die laut LIESMICH zurückgehalten werden, erst nach Rückfrage laufen dürfen oder nur auf Wunsch des Inhabers (L04, L08, L13, L22, L32, L39, L42, L48, L50, R07, R15, R18, L20, L27, DE-01–08, DE-10, DE-T1, B03, H02, H03 mobil, K20, K21).
- Konten: K3 lief ohne Limit bis zum Schluss; K1 Limit bis 7. Dez.; K2 zuletzt Fehlerantworten; K4/K5 unbenutzt in dieser Runde.
- Hinweise für CODE: L53b kleine Schlüsselringe an den Gehäusen; R06b Außendrücker durchs Glas sichtbar, Nachbarfenster mit Griff, Langschild statt Rundzylinder.
