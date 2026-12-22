# Offen für Inhaber & Fachberater (Blocker- & Entscheidungsliste)

Diese Punkte können **nicht** autonom von Claude Code / Opus 5.6 abgeschlossen werden (benötigen reale Dateien, Zugänge, Rechts-/Preisfreigaben oder Dashboard-Schalter). **Kein Grund zum Anhalten:** Claude Code protokolliert sie hier und baut alle übrigen Aufgaben vollständig fertig.

---

## 1 · Fachdaten & Dateien vom Inhaber / Fachberater

1. **55 eBay-Anzeigen (Export / CSV)** (`REQ-13`, Bezug `MA-34`): Für die Spiegelung als Vorlagen unter `/schluessel-nach-code`.
2. **ABUS Eigenprofil — vollständige Typbezeichnungen & Bauformen** (zu `REQ-24`, `REQ-25`, `REQ-43`): Fehlende Zylindertypen/Bauformen für das Dropdown im Schließanlagen-Konfigurator.
3. **Muster-Schließplan als Vorlage** (`REQ-38`): Falls gewünscht, Abgleich für eine eigene, **markenfreie** Nachbildung ohne Hersteller-Logo.
4. **Tutorial-Video „Schlüssel richtig fotografieren“** (`REQ-16`): Drei Blickwinkel (Seite 1, Seite 2, Spitze von vorn).
5. **Echte Studio-Beispielfotos** (`REQ-06`, `REQ-20`): Handy-Perspektive zum Fotografieren eines Schlüssels + Beispiel eines eingeprägten Schlüsselcodes.
6. **Referenz-Beispiele / Herstellerfreigaben** (`REQ-33`, `REQ-64`): Bildrechte bestätigen für modellgetreue ABUS-/BKS-Produktdarstellungen (bis dahin nur lizenzsichere/eigene/KI-generierte Grafiken ohne geschützte Logos!).

## 2 · Preise, Fristen & Rechtliche Gegenprüfung (`G9` / `R10`)

7. **BKS PZ88 — Zusatzschlüsselpreis `7,90 € inkl. MwSt.`** (`REQ-26`): Endgültige Freigabe gegen aktuelle BKS-Preisliste (`content/bks-pz88.json` stand bisher auf `14,90 €`).
8. **BKS PZ88 — Grundmaße `30/30` vs. `31/31`** (`REQ-23`): Im Meeting wurde „beidseitige Gefahrenfunktion ab `30/30`“ genannt; `content/bks-pz88.json` führt auf Basis der BKS-Preisliste `31 mm` statt `30 mm` (`27, 31, 35 …`). Gegen den aktuellen BKS-Leistungskatalog abgleichen!
9. **BKS PZ88 — Inklusivschlüssel-Regel** (`REQ-27`): In `content/bks-pz88.json` steht „3 Schlüssel je Schließung“; im Meeting fiel auch „3 Schlüssel pro Zylinder bei gleichschließender Bestellung gleicher Größe“. Eindeutige Regel für den Webshop bestätigen!
10. **ABUS Bravus & Magtec — Preise der verkürzten `28/xx`-Zylinder** (`REQ-24`): `28/32`, `28/37`, `28/42`, `28/47` (inkl. Not- und Gefahrenfunktion) final bepreisen.
11. **Kostenpflichtiges Beratungsgespräch (Pauschale)** (`REQ-45`): Betrag festlegen (bis dahin „auf Anfrage“).
12. **Stulpschraube-Zubehörpreis** (`REQ-31`): Preis (oder kostenlos inklusive) festlegen.
13. **Haftungsausschluss Briefkasten-Aufkleber** (`REQ-21`) & **48h-Prüffrist / Bestätigungs-Checkbox** (`REQ-34`) & **Cookie-Consent-/Tracking-Texte** (`REQ-57`): Anwaltliche Endprüfung (`R10`).
14. **Markenrecht „Schlüsselmacher“**: Separate Prüfung durch Inhaber/Anwalt (nicht über Code lösbar).
15. **Lieferzeit-Wortlaut Schließanlagen (`2–4 Wochen`)** (`REQ-43`): Finale Bestätigung (inkl. Saison-/Auslastungs-Disclaimer).
16. **Elektronische Zusatzlösungen — Produktzuordnung** (`REQ-51`): Klare Sortimentsliste für BURG-WÄCHTER (z. B. secuENTRY) und ABUS (HomeTec Pro CFA3100).

## 3 · Infrastruktur, Konten & Livegang (`G3` / `G4`)

17. **`A-192` vs. `noindex`-Wunsch** (`REQ-61`): `scripts/schaufenster.json` steht seit 20.12.2026 auf `"aktiv": false` (voller Betrieb!). Bitte entscheiden, ob `noindex` / Schaufenster vorübergehend wieder aktiviert werden soll, bis alle Meeting-Änderungen fertig sind und das Google-Unternehmensprofil verifiziert ist.
18. **Google-Unternehmensprofil & exakte Maps-Adresse/Koordinaten** (`REQ-45`, `REQ-61`): Für Einbindung bei „Beratungstermin in der Hauptstelle“ und spätere Indexierung.
19. **Stripe-Live-Aktivierung** (`REQ-50`): Pflichtangaben im Stripe-Dashboard ergänzen und Live-Schlüssel in Vercel hinterlegen (siehe `docs/LIVEGANG.md` Abschnitt 7).
20. **Postfach `info@schluesselmacher24.de` (Zoho / MX)** (`REQ-11`): Sicherstellen, dass Mails von außen tatsächlich im Postfach ankommen.
21. **Admin-Zugang für Fachberater** (Meeting 37:26): Im Backend `/admin` ein eigenes Konto mit gewünschter Rolle anlegen (keine Passwörter über GitHub!).
22. **Kunden-Login-Hosting / Budgetentscheidung** (`REQ-56`): Entscheidung über Payload-Auth vs. Supabase-Tarif nach Vorlage des Architekturvorschlags.

## 4 · Neu aus der Umsetzung (22.12.2026)
- **DHL (`REQ-49`):** Gehen alle Shop-Bestellungen mit Lieferung mit DHL raus, auch „Versand verfolgbar“? Sonst muss der Satz „Wir versenden Ihre Bestellung mit DHL.“ geändert werden. Im Verwaltungsbereich (Einstellungen › Versand › Versandarten) bitte die Beschreibungen anpassen: „Versand mit DHL und Sendungsverfolgung. Geeignet für einzelne Schlüssel.“ und „Versicherter Paketversand mit DHL und Sendungsverfolgung.“; dort Gepflegtes gilt vor der Datei.
- **DHL in Rechtstexten (Entwurf, `R10`):** „Den Versand übernimmt DHL.“ auf „Zahlung und Versand“ und „DHL als Versandunternehmen (Name und Lieferanschrift)“ in der Datenschutzerklärung; unverändert gelassen, bitte rechtlich prüfen lassen.
- **Stripe (`REQ-50`):** `PAYMENT_API_KEY` und `PAYMENT_METHODS` in der Produktion erst mit freigeschaltetem Live-Konto setzen: Auch mit einem Testschlüssel zeigt die Seite die Online-Zahlarten an. Soll sie Testschlüssel in der Produktion sperren?
- **Panikschloss (`REQ-52`):** Auch die Serien 18 und 23 sind in „Panikschloss auf Anfrage“ aufgegangen (dieselbe Auswahl B, C, D, E). Bitte bestätigen und die Laiensätze zu E, B, D und C sowie den neuen Ratgeber fachlich freigeben; Grundlage sind die Produktseiten von BKS und ASSA ABLOY und die Aussage des Fachberaters.
- **Fluchttür-Elektrik (`REQ-53`):** Lexikon und zwei Ratgeber sagen jetzt „bieten wir nicht an“. So lassen? Den Eintrag „Panik- und Alarmtaster“ bitte auch in der Verwaltung unter Leistungsseiten abschalten. Soll die Wartung vorhandener mechanischer Notausgangsverschlüsse (DIN EN 179) weiter angeboten werden? Auf der Seite steht jetzt nur noch „Panikschlösser und Paniktürverschlüsse“.
- **Social-Plan Februar 2027:** enthält Beiträge zu Notausgangsverschlüssen und Fluchttüranlagen; vor der Veröffentlichung streichen oder umschreiben.
