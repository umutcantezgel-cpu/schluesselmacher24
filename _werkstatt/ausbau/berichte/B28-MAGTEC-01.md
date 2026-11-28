# Bericht B28-MAGTEC-01 · ABUS Magtec.1500

Stand: 2026-11-28 · Sitzung 5e517e4d · Auftrag: `pakete/B28-MAGTEC-01.md` · Quelle: Briefing der Inhaberin vom 28.11.2026, Abschnitte 7 bis 9.

## Ergebnis
- **Seiten:** `/abus-magtec` (Übersicht, Abgrenzung zu elektronischen BKS-Systemen, Messhilfe, Preistabellen 3 × 9×9 und Halbzylinder, Beispiele), `/abus-magtec/einzelschliessung` und `/abus-magtec/gleichschliessend`.
- **Gemeinsamer Fachkern** `src/lib/zylindersystem/` für PZ 88 und Magtec. Die Unterschiede stehen in den Daten (`content/abus-magtec.json`). PZ 88 rechnet unverändert; die 432 Prüfwerte sind grün.
- **Preise:** 252 Zellen aus dem Briefing als Prüfwerte, alle exakt. Schlüssel: 3 je Zylinder, Zusatzschlüssel 9,90 €; Beispiel 2 × 30/30 = 99,80 € mit 6 Schlüsseln.
- **Freigabe-Schalter** `preiseBestaetigt: false`: Preise sind sichtbar, der Abschluss ist eine kostenlose Anfrage mit vollständiger Zusammenstellung (Server prüft und baut neu). Warenkorb und Kasse lehnen ab. Mit `true` gilt derselbe Kassenweg wie bei PZ 88; beide Zustände sind getestet.

## Prüfung
- **Baumeister:** Unit 5255, Build 198/198.
- **Orchestrator:**
  - Arbeitsbaum b28-magtec (9fbe4db): Typprüfung, Lint, Unit 5255, Build grün.
  - Nach der Zusammenführung (fd2ec42, ein Konflikt in den Importen von `records.ts` von Hand gelöst): Typprüfung, Lint, Unit 5291, DB 196, Build grün.
  - Code der Serveranfrage gelesen.

## Offen (Inhaberin)
- Preise abgleichen, dann `preiseBestaetigt: true`.
- Schlüsselgrenze bestätigen: höchstens 50 je Zylinder.
- Ob der Knaufzylinder die Not- und Gefahrenfunktion hat, sagt das Briefing nicht ausdrücklich; die Seite behauptet es deshalb nicht.
- Echte ABUS-Fotos fehlen.
- Die ABUS-Seiten waren für die Recherche nicht abrufbar.
