# HERZSCHLAG
Zeit: 2026-12-05 14:40 MEZ
Sitzung: 5e517e4d
Zustand: EINRICHTUNG ÜBER SCHNITTSTELLEN, WARTET AUF BROWSER-SCHRITTE. Auf Anweisung des Nutzers richtet die Sitzung die Dienste über MCP ein, soweit Schnittstellen reichen. Erledigt: Vercel Production `NEXT_PUBLIC_SITE_URL` und `NEXT_PUBLIC_SERVER_URL` auf `https://www.schluesselmacher24.de` (www bleibt Hauptadresse, die Adresse ohne www leitet per 308), `DATABASE_CA_CERT` (Supabase Root 2021 CA), `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`. Geprüft: Resend-Domain verifiziert; lokale Probe des Builds mit Datenbank (Migrationen, Seed, Zugang, Livegang-Prüfung ohne Funde, next build) bestanden. Offen im Browser (Chrome-Prompt in Prüfung): Supabase Pro und Härtung vor dem ersten Build, Datenbank-Passwort, Pooler-Adressen, Bucket und S3-Schlüssel, `SEED_ADMIN_*`, dann erster Build mit Datenbank; Postfach `info@` bei Zoho mit DNS; Vercel Pro; Stripe-Aktivierung durch den Inhaber. Start erst nach Freigabe des Inhabers.
Etappe und Welle: Livegang, Einrichtung über Schnittstellen (nach A-088); Prüfung des Chrome-Prompts durch vier unabhängige Prüfer läuft.
Letzter grüner Commit: 5883002 (Code); main = 5eb69ce (nur Anleitungen und Werkstatt, Schaufenster aktiv)
ARBEITSBRANCH: claude/charming-heisenberg-q4ocfc
