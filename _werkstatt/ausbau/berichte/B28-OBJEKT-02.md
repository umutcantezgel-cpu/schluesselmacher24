# Bericht B28-OBJEKT-02 · Elektronische Zutrittslösungen und Objektseiten

Stand: 2026-11-28 · Sitzung 5e517e4d · Auftrag: `pakete/B28-OBJEKT-02.md` · Quellen: Briefing der Inhaberin vom 28.11.2026 (Abschnitte 10 und 11), Erhebung `erhebung/B28-hersteller-elektronik.md`.

## Ergebnis
- **`/elektronische-zutrittsloesungen`:**
  - Block „Lösungen nach Objekt“ mit 4 Karten, jede mit „Kostenlos anfragen“ und vorbelegter Objektart.
  - Abschnitt Systeme mit Ankern: ixalo | SE, ixalo | RFID, Wandleser, BKSremote, BKS KeyManager, GEMOS access, BKS | hotel; GEMOS hotel als Ausblick ohne Funktionsangaben.
  - Büro-Beispiel (Haustür, Garage, Räume, Transponderverlust) mit dem Schema „Wer darf wohin“; zwei neue Fragen.
  - Verweise auf ABUS Magtec und BKS PZ 88 als mechanische Abgrenzung.
- **Vier Objektseiten:** `/elektronische-zutrittsloesungen/hotels`, `…/klinik-und-pflege`, `…/behoerden-und-verwaltung`, `…/gewerbe-und-betriebe`. Jede hat eigene Bereiche, ein eigenes Berechtigungsschema, passende Systeme mit Begründung, Planungspunkte und Fragen; ein Test prüft, dass sie sich unterscheiden.
- **Konfigurator:** liest `?objekt=` und belegt die Objektart vor. Weicht ein gespeicherter Zwischenstand ab, fragt ein Hinweis, ob der neue Wert übernommen werden soll.
- **47 Aussagen**, alle aus Punkten mit „belegt“, in eigenen Worten, Quelle und Abrufdatum je Aussage in `src/components/zutritt/systeme.ts`. Auf der Seite steht sichtbar „Angaben laut Hersteller, abgerufen am 28.11.2026“.
- **Weggelassen, weil unklar:** Zykluszahlen, Funkfrequenz, Unterschied SE/RFID (stattdessen „klären wir in der Planung“), Kapazitäten des KeyManagers, Transponder bei BKSremote, Relaiswerte.
- Die Datenschutzaussage zu BKS | hotel fehlt bewusst (R10). ixalo pro und BKS | smart sind nicht veröffentlicht.
- Keine Preise, keine Product-, Offer- oder Review-Strukturdaten. Bilder nur als Bildplätze mit Motivbeschreibung.

## Prüfung
- **Baumeister:** Typprüfung, Lint, Unit 5368, Build. Browserprobe auf eigenem Server: alle Seiten 200, keine Überbreite, keine Konsolenfehler, `?objekt=hotel` wählt „Hotel“ vor.
- **Orchestrator:** Stichproben der Aussagen gegen die Erhebung (RC 4, 20.000 Zutrittspunkte, 999 Codes, AES-128, Zeitprofile, IP 44, Feuerwehrfunktion), alle „belegt“. Prüfkette des zusammengeführten Stands 9ad3ad1: siehe PRUEFPUNKT.

## Offen (Inhaberin)
- GEMOS hotel: Einordnung nur aus dem Briefing, ohne Herstellerbeleg; bitte bestätigen.
- Bitte bestätigen, dass Planen und Einrichten von BKS-Systemen und GEMOS access zum Angebot gehören.
- Ob ixalo pro und BKS | smart angeboten werden, ist mit ihr abzustimmen.
- Echte Fotos fehlen; der Bildplatz für den ixalo-Hotelbeschlag ist noch nicht angelegt.
- Die Suchtexte der Hauptseite in `content/seo.json` erwähnen die neuen Abschnitte noch nicht.
