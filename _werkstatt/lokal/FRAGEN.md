# Fragen an den Inhaber · Auftrag „Lokal“

Gesammelt, gebündelt im Chat gestellt. Antwort hier mit Datum eintragen.

## ML-001 · FREIGABE R2: Dürfen Versand-Hubs in Suchmaschinen?

Stand: offen (im Auftrag nicht ausgefüllt). Der Hub Köln hat keine Werkstatt in Köln, keinen Partner und keine Leistung
vor Ort. Er bietet Versand, Einsenden, Anfrage und belegtes Wissen zu Köln. Die Indexsperre `stadtIndexierbar` hält ihn
deshalb auf noindex und außerhalb der Sitemap.

Frage: Sollen Hubs, die die Prüfung bestehen, aber nur Versand bieten, indexierbar werden? Wenn ja, braucht es eine
ausdrückliche Regel in `src/lib/rechtliches/indexierung.ts` (Hub bestanden als eigener Leistungsweg). Diese Änderung
gehört dem Orchestrator und lockert keine Prüfung, sondern fügt einen belegten Weg hinzu.

Vorschlag: nein, bis Köln vom Inhaber gelesen ist. Danach für Hubs mit bestandener Prüfung ja.

## ML-002 · Wellenfolge

Vorschlag für Welle 1 (je fünf Städte, nach Einwohnern und Entfernung zur Werkstatt): Frankfurt am Main, Bonn,
Düsseldorf, Mainz, Wiesbaden. Danach Berlin, Hamburg, München, Stuttgart, Dortmund. Bitte bestätigen oder ändern.

## ML-003 · Bilder

Die Bildaufträge für Köln liegen in `_werkstatt/lokal/bilder/auftraege/koeln/`. Sollen sie im selben Ablauf wie Runde 7
erzeugt werden? Bis dahin zeigt der Hub nur die Zeichnung im Kopf.

## ML-004 · Aktuelle Kölner Anschlussbedingungen

Die öffentlich einsehbare Fassung ist von Mai 2010. Die Abteilung Gefahrenvorbeugung gibt die aktuelle Fassung auf
Wunsch heraus. Möchten Sie sie anfordern? Kontakt nimmt diese Sitzung nicht auf (G5).

## ML-005 · Bitte im Orchestrator: Hub-Belege im Admin

Bisher pflegt nur Code die Hub-Inhalte. Falls Hubs im Admin bearbeitbar werden sollen, braucht es eine Sammlung mit
additiver Migration und JSON-Rückfall (G6). Nicht dringend.

## ML-006 · Bitte im Orchestrator: Erreichbarkeitsleiste im Kopf auf Hubs

Der Seitenkopf zeigt auf jeder Seite die Leiste „24 Stunden erreichbar · Notdienst rund um die Uhr · Werkstatt und
persönliche Beratung nach Terminvereinbarung“ (am Smartphone „24 Stunden erreichbar“ und die Telefonnummer). Auf einem
Hub mit Stadtnamen im Titel kann ein Leser das als Notdienst in dieser Stadt verstehen (R9, UWG), obwohl der Hub selbst
sagt, dass es dort keine Einsätze vor Ort gibt. Kopf und Layout gehören dem Orchestrator.

Vorschlag: auf Hubs ohne Vor-Ort-Weg die Zeile „Notdienst rund um die Uhr“ um den Ort ergänzen („Notdienst in Wetzlar
und Umgebung“, nur wenn der Inhaber das so freigibt) oder auf diesen Seiten ausblenden. Der Wortlaut bleibt Sache des
Inhabers (FA-23).
