export const meta = {
  name: 'f0-preis-schnappschuss',
  description: 'F0 Sicherungsnetz: Preis-Schnappschuss (gerechnet und gerendert) vor dem ersten Gestaltungscommit',
  phases: [{ title: 'Schnappschuss', detail: 'zwei Haiku-Pakete parallel, je eigene Dateien' }],
}

const GEMEINSAM = `
Repository: /home/user/schluesselmacher24 (Next.js 16 + Payload 3, Vitest). Du arbeitest im laufenden Arbeitsbaum, andere Pakete arbeiten gleichzeitig an ANDEREN Dateien.
Regeln:
- Ändere oder erstelle NUR die Dateien, die dein Auftrag nennt. Keine anderen Dateien anfassen, nichts löschen.
- Niemals committen, niemals pushen, keine Git-Befehle außer git status/diff zum Lesen.
- Jeder Projektbefehl läuft über die Datenweiche: _werkstatt/ausbau/werkzeuge/sicher.sh -- <befehl> (Beispiel: _werkstatt/ausbau/werkzeuge/sicher.sh -- npx vitest run <datei>).
- Nur erfundene Testdaten. Keine echten Bestellungen, Zahlungen, Mails, Netzwerkzugriffe.
- Kein vitest toMatchSnapshot/-u: Der Vergleich läuft gegen eine ausdrücklich eingecheckte JSON-Datei. Fehlt die Datei, schlägt der Test fehl. Die JSON-Datei erzeugst du EINMAL aus dem heutigen Stand (z. B. mit einem kurzen Erzeugungslauf, der danach wieder entfernt wird), danach liest der Test nur noch.
- Der Test darf keine Prüfung lockern und kein .skip/.only enthalten.
- Beispieldaten: vitest.config.ts setzt SM24_BEISPIELE=1; nutze die Datenquellen so, wie es die vorhandenen Tests tun.
- Hintergrund: Dokument _werkstatt/redesign-paket-2026-12/10-SHOP-KONFIGURATOR-KASSE.md, Abschnitt 8.2 (lies ihn). Zweck: Beim folgenden Umbau des Aussehens müssen Preise und Beträge exakt gleich bleiben.
- Am Ende: Test grün, eslint für deine Dateien grün, Typprüfung (sicher.sh -- npx tsc --noEmit -p .) ohne Fehler in deinen Dateien.
Antwort (knapp, Deutsch): erstellte Dateien, Zahl der Fälle je Gruppe, Ergebnis von Test, eslint und tsc, Auffälligkeiten.`

const P1 = `${GEMEINSAM}

AUFTRAG P1 · Gerechneter Preis-Schnappschuss
Erstelle genau diese zwei Dateien:
- src/lib/preis-schnappschuss.test.ts
- src/lib/__snapshots__/preis-schnappschuss.json
Der Test rechnet mit den VORHANDENEN Funktionen eine feste Liste von Fällen und vergleicht das Ergebnisobjekt (stabile, sprechende Fall-Schlüssel, sortiert) per toEqual mit der JSON-Datei:
1. Jede Codelinie mit Menge 1 und mit der ersten Staffelgrenze über unitPriceForCodeLine (src/lib/pricing.ts, Zeile ~128; Staffel in src/lib/staffel.ts, Codelinien in src/lib/codelinie.ts).
2. Je Bauform des Zylinderkatalogs drei Zusammenstellungen (Grundmaß; längstes Maß; mit jeder Funktion und jedem Extra) über priceCylinderOrder (src/lib/pricing.ts ~160) und die Zusammenfassung aus src/lib/cylinder-summary.ts.
3. BKS PZ 88: je ausfuehrung ein Einzel- und ein Sperrfall über src/lib/bks-pz88/kern.ts.
4. ABUS Magtec: je Preisraster ein Fall über src/lib/abus-magtec/kern.ts.
5. Warenkorbsumme je Versandart für einen gemischten Korb über cartTotals und availableShipping (src/lib/pricing.ts ~245, ~263).
Schau dir vorher an, wie src/lib/pricing.test.ts, src/lib/cylinder-summary.test.ts, src/lib/bks-pz88/kern.test.ts, src/lib/abus-magtec/kern.test.ts, src/lib/kasse.test.ts und src/lib/data/shop.test.ts ihre Daten laden, und mach es genauso. Speichere Beträge so, wie die Funktionen sie liefern (Cent oder Euro, unverändert), plus relevante Teilsummen.`

const P2 = `${GEMEINSAM}

AUFTRAG P2 · Gerenderte Beträge
Erstelle genau diese zwei Dateien:
- src/lib/preis-schnappschuss-darstellung.test.tsx
- src/lib/__snapshots__/preis-schnappschuss-darstellung.json
Der Test rendert mit Beispieldaten: die Seite /shop, eine Codeprodukt-Seite (/schluessel-nach-code/[slug], erster Slug der Beispieldaten), den Zylinder-Konfigurator der gleichschließenden Zylinder mit Vorbelegung und den Warenkorb mit einem festen Testkorb. Er sammelt je Seite alle Beträge nach dem Muster „Zahl, Komma, zwei Ziffern, Euro“ (etwa 12,90 € oder 1.234,00 €; vorher Textinhalt nehmen, geschützte Leerzeichen und Zeilenumbrüche zu einfachem Leerzeichen) und vergleicht die sortierte Liste je Seite (als Mehrfachmenge, Reihenfolge egal) mit der JSON-Datei. Der Test muss unabhängig vom Markup sein (nach dem Umbau ändern sich Klassen und Aufbau, die Beträge nicht).
Muster für das Rendern dieser Seiten in Vitest findest du in: src/app/(site)/shop/page.test.tsx, src/app/(site)/schluessel-nach-code/[slug]/page.test.tsx, Tests unter src/app/(site)/gleichschliessende-zylinder/konfigurator/, src/app/(site)/warenkorb/*.test.tsx. Übernimm deren Mocks und Hilfen. Wenn eine Seite sich in Vitest nicht rendern lässt, nimm den Baustein, der die Beträge zeigt (etwa die Warenkorb-Ansicht oder die Konfigurator-Zusammenfassung), und schreib im Test in einem Kommentar, warum. Jede Seite muss mindestens einen Betrag liefern, sonst schlägt der Test fehl.`

phase('Schnappschuss')
const [p1, p2] = await parallel([
  () => agent(P1, { label: 'P1 gerechnet', phase: 'Schnappschuss', model: 'haiku' }),
  () => agent(P2, { label: 'P2 gerendert', phase: 'Schnappschuss', model: 'haiku' }),
])
return { p1, p2 }