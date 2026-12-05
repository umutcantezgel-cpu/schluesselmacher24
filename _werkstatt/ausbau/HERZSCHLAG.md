# HERZSCHLAG
Zeit: 2026-12-05 17:50 MEZ
Sitzung: 5e517e4d
Zustand: ERSTER BUILD MIT DATENBANK FERTIG. Production-Deployment dpl_Co3zgKYt8nViExxtBoBVDaxppdr6 seit 16:19 MEZ auf www (24 min: Migrationen, Seed, erster Zugang, Livegang-Prüfung ohne Befund, 206 Seiten). Geprüft: Startseite 200 mit noindex, /admin 200, Warenkorb und Kasse rendern, Kundenwege lehnen im Vorschau-Modus ab, robots.txt sperrt /admin, /api/, /kasse, /warenkorb, /bestellung. Block C im Browser freigegeben (Anmeldung, Dateiablage, SEED_ADMIN_PASSWORD löschen, Testmail, Inhaber-Konto). B1 (Postfach bei Zoho) vom Nutzer verschoben: MX, SPF, DKIM, DMARC und MAIL_* bleiben unverändert. Seit 16:25 keine Rückmeldung aus dem Browser; Stand 17:50: PAYMENT-Variablen vom 30.10., SEED_ADMIN_PASSWORD steht noch, ein Zugang (unverändert seit 16:17), Dateiablage leer. Offen: B3, danach zweiter Build und C6; Block C. Dazu LG-01 (Kurzadressen der Rechtstexte, dd7ccbe) auf dem Arbeitsbranch, auf main nur mit ausdrücklichem Okay. Start für Kunden erst nach Freigabe des Inhabers.
Etappe und Welle: Livegang, Einrichtung über Schnittstellen (nach A-088); Block C.
Letzter grüner Commit: dd7ccbe (LG-01, Unit 5682); main = 5eb69ce (nur Anleitungen und Werkstatt, Schaufenster aktiv)
ARBEITSBRANCH: claude/charming-heisenberg-q4ocfc
