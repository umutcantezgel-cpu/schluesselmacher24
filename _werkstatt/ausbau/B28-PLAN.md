# B28-PLAN · Fertigstellung bis „Deploy Ready“ (Auftrag des Nutzers vom 28.11.2026, A-086)

Ziel: In den nächsten Tagen alles fertig codieren, was nicht an Konten, Daten oder Freigaben der Inhaberin hängt; die Seite so weit bringen, dass der Livegang nur noch aus dem Einrichten der Dienste besteht. Danach der Prompt für den Browser-Agenten (Claude in Chrome), der die Dienste einrichtet und sich dabei mit dieser Sitzung abstimmt.

Reihenfolge (höchstens ein Paket mit Schemaänderung zur Zeit; Opus-Baumeister, Abnahme durch den Orchestrator):

| Nr. | Paket | Inhalt | Schema | Hängt an | Stand |
|---|---|---|---|---|---|
| 1 | B28-PZ88-01 | BKS PZ 88: Einzel- und Sperrschließung, Warenkorb, Kasse | nein | – | abgenommen (8aa6c50) |
| 2 | B28-SHOP-01 | Varianten für Artikel, Kachel „Onlineshop“ (15.), Shop-Kategorien, Produkte auf /elektronische-zutrittsloesungen | ja | – | abgenommen (a467106) |
| 3 | B28-PZ88-02 | Preisregeln PZ 88 im Admin (Global), Bestand als Startwert | ja | 2 | abgenommen (1502335) |
| 4 | B28-MAGTEC | ABUS Magtec.1500: eigener mechanischer Bereich mit Konfigurator (Einzel und gleichschließend), Preisraster aus dem Briefing S. 8–10, gesperrt als „Preis nicht bestätigt“ bis zur Freigabe; Fachkern mit PZ 88 teilen | nein | 1 | abgenommen (fd2ec42) |
| 5 | B28-AUTO | Autoschlüssel: kostenlose Anfrage räumlich und technisch getrennt von der verbindlichen Terminbuchung; Anzahlung 49,90 € (Briefing S. 4, Untergrenze anpassen); Fahrzeugformular mit allen Feldern aus dem Briefing; Bestand prüfen | ja | – | abgenommen (d7eadb8, mit 01B) |
| 6 | B28-OBJEKT | Mechanische Schließanlagen und elektronische Projekte: Anfrageformulare nach Briefing S. 7 und S. 13 (Türen/Personen-Tabelle, Gruppen, Anhänge, vollständige Bestätigung); Seiten für ixalo SE, ixalo RFID, BKSremote, KeyManager, GEMOS access; Hotel/Klinik/Behörde/Gewerbe mit BKS | hotel und GEMOS hotel sauber getrennt; Inhalte nur aus Herstellerangaben (R4, R11) | nein | Recherche | OBJEKT-01 abgenommen (1502335); OBJEKT-02 zusammengeführt (9ad3ad1) |
| 7 | B28-DEPLOY | Produktions-Build mit Datenbank lokal nachstellen (frische DB: Migrationen, Seed, erster Zugang, Livegang-Prüfung, Crons, Zahlungs-Webhook mit Attrappe); docs/LIVEGANG.md auf Stand; Abschalten des Schaufensters vorbereiten; Liste der Variablen | nein | 2–6 | erledigt (Teil 1 und 2, Endstand 2851c6c/f430755; Schaufenster-Schalter erst beim Livegang) |
| 8 | B28-CHROME | Prompt für Claude in Chrome: Dienste einrichten nach docs/LIVEGANG.md, Abstimmung mit dieser Sitzung über die Tab-Gruppe, Haltepunkte für Zahlungen, Tarife und Livegang | – | 7 | Entwurf fertig (CHROME-PROMPT.md); wartet auf die Antworten des Nutzers |

Wartet auf Menschen (nicht codierbar): echte Produkte mit Fotos und Preisen (MA-67, eBay-Export MA-34), Unterlagen zu ixalo SE und Autoschlüsselverkauf/Gehäuseumbau (MA-68), Farbe (MA-65), Bilder (KI-Bilder erlaubt laut Briefing; Werkzeug und Kosten klären), Freigaben der Inhaberin (Musterunterseite, Preise ABUS), Konten und Zugänge (MA-64).


Nach dem B28-Plan (alles abgenommen, Stand f430755): FA-QA-01 (Pflichtläufe P-01 bis P-18 im Browser bis in den Admin: abgenommen 23:10, Befunde behoben in d14c301), Bildstellen-Verzeichnis (BILDBEDARF.md, fertig), FA-INHALT-06 (Erklärtexte im Admin: abgenommen 23:35), FA-QA-03C (Kontaktfunde in der Livegang-Prüfung: abgenommen 23:35), FA-SEO-01D (abgenommen 00:30), FA-QA-03D (Abnahmebogen, abgenommen 00:00), Gegenprüfung der Anforderungen (298 von 352 erfüllt), Leistungsmessung (sechs von neun ab 90), FA-INHALT-04 Teil A (abgenommen 01:25), FA-INHALT-04B (läuft seit 01:30) (codierbarer Teil: Vorher-Nachher-Baustein, Logo auf eigenen Fotos, Alt-Text-Pflicht).
