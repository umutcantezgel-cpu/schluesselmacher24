# PRÜFPUNKT
Stand: 2026-12-11 17:40 MEZ · Sitzung 47fcf878 · Branch claude/elegant-edison-u1ikcu · Zustand Livegang 33 (A-129) wird ausgerollt; Livegang 32 (6b4855e) live und öffentlich geprüft.

Auftrag des Nutzers (10.12.): Shopvorgabe und Preisliste BKS PZ88 umsetzen (vertraulich, nicht im Repository), meistgekaufte Artikel von BKS, ABUS und BURG-WÄCHTER „auf Anfrage“, Kaufgliederung wie bei großen Marktplätzen, KI-Berater nur mit WebGPU und Markdown-Gedächtnis in Stufen, Sicherheit maximal, am Ende live ohne weitere Zustimmung. Umgesetzt in A-124 (PZ88, Herstellerartikel), A-125 (KI-Berater /ki-berater), A-126 (Härtung), A-127 (Livegang 29 bis 31). Am 11.12. A-128: Dependabot-Sammel-PR „entwicklung“ scheiterte an Tailwind 4; nur die Minor-Updates übernommen, Hauptversionen der Werkzeuge in `.github/dependabot.yml` ausgeschlossen (Livegang 32). Nachricht an den Inhaber zu MA-77 bis MA-82 liegt beim Nutzer. Bilderpaket mit Prompts außerhalb des Repositorys geliefert. Am 11.12. abends A-129: neue Preisliste PZ88 vom 11.12. (104 Preise, Zusatzschlüssel 7,90 € bei VS und GS, Lieferzeit 2 bis 5 Werktage) und Gemini-JSON-Prompts Runde 6 für die offenen Bildstellen (K22 bis K28 neu).
main und Produktion: main = 6b4855e plus Aktenstand. Die Produktion läuft weiter als Schaufenster (A-087).
Letzter grüner Code-Commit: A-129 (tsc, ESLint, Unit voll, Build); davor 6b4855e.
Laufende Pakete: keine.
Nächster exakter Schritt: Livegang 33 öffentlich prüfen (`livegang/lauf.sh` gegen die Grundlinie lg32, Kaufweg mit Zusatzschlüsseln); dann Bilder der Runde 6 nach Lieferung mit `bilder-einlesen.mjs` einlesen und prüfen. Antworten des Inhabers zu MA-79 bis MA-83 einarbeiten; Herstellerbilder nur mit Nutzungsfreigabe. Danach Testzahlungen nach `docs/LIVEGANG.md`.
Wartet auf den Nutzer: Bilder der Runde 6 aus Gemini, Dependabot-PR schließen, MA-79 bis MA-83 (an den Inhaber), MA-75, MA-74, MA-10, MA-21, MA-31, MA-32, MA-34, MA-42 und MA-64. Wartet auf den Inhaber: Abschnitt 3C von `UEBERGABE.md`.
Weckrufe: keine. Wachhund: keiner. Nächste Nummern: A-130, MA-84.
Frühere Stände: `git log -p -- _werkstatt/ausbau/PRUEFPUNKT.md`.
