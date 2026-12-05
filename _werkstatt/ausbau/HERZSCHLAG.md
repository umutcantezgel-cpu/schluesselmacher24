# HERZSCHLAG
Zeit: 2026-12-05 17:08 MEZ
Sitzung: 5e517e4d
Zustand: ERSTER BUILD MIT DATENBANK FERTIG. Production-Deployment dpl_Co3zgKYt8nViExxtBoBVDaxppdr6 seit 16:19 MEZ auf www (24 min: Migrationen, Seed, erster Zugang, Livegang-Prüfung ohne Befund, 206 Seiten). Geprüft: Startseite 200 mit noindex, /admin 200, Warenkorb und Kasse rendern, Kundenwege lehnen im Vorschau-Modus ab, robots.txt sperrt /admin, /api/, /kasse, /warenkorb, /bestellung. Block C im Browser freigegeben (Anmeldung, Dateiablage, SEED_ADMIN_PASSWORD löschen, Testmail, Inhaber-Konto). B1 (Postfach bei Zoho) vom Nutzer verschoben: MX, SPF, DKIM, DMARC und MAIL_* bleiben unverändert. Offen: B3 (PAYMENT-Variablen, Stand 17:08 noch vom 30.10.), danach zweiter Build und C6 (Crons); Block C noch ohne Rückmeldung (SEED_ADMIN_PASSWORD steht noch). Start für Kunden erst nach Freigabe des Inhabers.
Etappe und Welle: Livegang, Einrichtung über Schnittstellen (nach A-088); Block C.
Letzter grüner Commit: 5883002 (Code); main = 5eb69ce (nur Anleitungen und Werkstatt, Schaufenster aktiv)
ARBEITSBRANCH: claude/charming-heisenberg-q4ocfc
