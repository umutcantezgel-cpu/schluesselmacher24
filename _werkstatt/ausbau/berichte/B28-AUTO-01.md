# Bericht B28-AUTO-01 und B28-AUTO-01B · Autoschlüssel: erst kostenlos anfragen, später verbindlich buchen

Stand: 2026-11-28 · Sitzung 5e517e4d · Aufträge: `pakete/B28-AUTO-01.md`, `pakete/B28-AUTO-01B.md` · Quelle: Briefing der Inhaberin vom 28.11.2026, Abschnitt 3.

## Ergebnis
- **Kostenlose Anfrage** unter `/autoschluessel/anfrage`: 11 Schritte in 3 Etappen, ohne Termin, Zahlung oder Zahlungsbedingungen.
  - Pflicht: Baujahr (mit „Weiß ich nicht“), Berechtigungsnachweis wie bisher (R13).
  - Der Preis aus den Preisregeln erscheint nur als „Preis zur Orientierung“.
  - Bestätigung und Mail sagen ausdrücklich: kostenlos, nichts gebucht, nichts bezahlt.
- **Freigabe im Admin**, Reiter „Terminbuchung freigeben“: verbindlicher Gesamtpreis, Anzahlung (Vorschlag aus den Einstellungen), „frühestens ab“, Zahlart des Rests, Hinweis.
  - Status „Freigegeben“ schickt eine Mail mit neuem persönlichem Link; gespeichert wird nur der Hash.
- **Verbindliche Buchung** unter `/autoschluessel/termin-buchen/[id]?t=…` (noindex, kein Referrer): Preis, Anzahlung, Rest, Terminort, Terminwahl, die drei Zustimmungen im bisherigen Wortlaut, „Zahlungspflichtig buchen“. Partnerweg wie bisher.
- **Anzahlung:** Standard 49,90 € (`content/settings.json` `depositCents` und `depositMinCents` 4990).
- **Nachzug B28-AUTO-01B:**
  - Doppelbuchung über denselben Link gesperrt: Datenbanksperre `FOR UPDATE` in derselben Transaktion, im JSON-Modus eine Warteschlange.
  - „Neu buchen“ führt zurück zur Freigabe.
  - Die Modellseiten zeigen keine missverständlichen Anzahlungen aus den Preisregeln mehr (Werte unverändert, G9).
- **Migration:** `20261128_182710_b28_auto_terminfreigabe`, additiv.

## Prüfung
- **Baumeister:**
  - B28-AUTO-01: Unit 4983, DB 196, Build.
  - B28-AUTO-01B: Unit 5310, DB 198, Build.
  - Gegenproben ohne Sperre bzw. Warteschlange schlugen fehl, wie erwartet.
- **Orchestrator:** Zusammengeführter Stand fd2ec42 (mit Magtec) grün: Typprüfung, Lint, Unit 5291, DB 196, Build.
- **Build mit lokaler Datenbank** (d7eadb8): Migrationen, Seed, Livegang-Prüfung, 198/198 Seiten.
- **Browser** (lokaler Server mit Datenbank, erfundene Anfragen über die Payload-API, Freigabe mit den Rechten eines Teamzugangs):
  - `/autoschluessel/anfrage` zeigt „Kostenlose Anfrage · Schritt 1 von 3“.
  - Ein falscher Link-Schlüssel ergibt 404.
  - Mit gültigem Schlüssel zeigt die Buchungsseite „Termin verbindlich buchen“: Gesamtpreis 349,00 €, Anzahlung, Rest 279,10 €, Werkstatt Wetzlar und freie Termine ab 07.12.
  - Die Zustimmungen lassen sich setzen.
  - Der Server lehnt die Buchung ab, solange keine gespeicherten Pflichtunterlagen vorliegen (R13 greift auch bei der Buchung).
- **Nicht im Browser geprüft:** Die erfolgreiche Buchung bis zur Zahlungsseite. Echte gespeicherte Dateien lassen sich mit erfundenen Daten nicht nachstellen; die Buchung selbst ist durch die DB-Tests des Baumeisters belegt.

## Befunde für den Livegang
1. **Anzahlung prüfen:** Der Seed überschreibt bestehende Einstellungen nicht. In einer schon befüllten Datenbank bleibt deshalb die alte Anzahlung von 69,90 € stehen; lokal so beobachtet. Die Produktion startet mit leerer Datenbank und bekommt 49,90 €. Trotzdem gehört in die Abnahme: Admin › Verwaltung › Einstellungen › Termine › Anzahlung = 49,90 € (Chrome-Prompt, Abschnitt 6).
2. **Kleinigkeit:** Fehlt bei einer Anfrage nur die bestätigte Berechtigung, nennt die Meldung der Buchung „Anzahlung, AGB und Beginn vor Ablauf der Widerrufsfrist“. Das kommt nur bei unvollständigen Altdaten vor, denn der Assistent setzt die Bestätigung immer. Nachzug bei Gelegenheit. **Erledigt 28.11. 22:55 (B28-AUTO-01D):** eigene Meldung „Zu Ihrer Anfrage fehlt noch die Bestätigung, dass Sie über das Fahrzeug verfügen dürfen …“, Test für beide Altdatenfälle; Unit 5435 grün.
3. **Offen beim Inhaber (G9):** Die Admin-Beschreibung des Felds „Anzahlung“ in den Preisregeln sagt noch, dieser Betrag werde verlangt. Für Autoschlüssel gilt die Anzahlung aus der Freigabe.
