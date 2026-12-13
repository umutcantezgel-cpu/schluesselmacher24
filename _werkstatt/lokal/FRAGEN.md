# Fragen an den Inhaber · Auftrag „Lokal“

Gesammelt, gebündelt im Chat gestellt. Antwort hier mit Datum eintragen.

## ML-001 · FREIGABE R2: Dürfen Versand-Hubs in Suchmaschinen?

Stand: offen (im Auftrag nicht ausgefüllt). Der Hub Köln hat keine Werkstatt in Köln, keinen Partner und keine Leistung
vor Ort. Er bietet Versand, Einsenden, Anfrage und belegtes Wissen zu Köln. Die Indexsperre `stadtIndexierbar` hält ihn
deshalb auf noindex und außerhalb der Sitemap.

Frage: Sollen Hubs, die die Prüfung bestehen, aber nur Versand bieten, indexierbar werden?

Was dagegen steht: AUFTRAG R2 verbietet Brückenseiten, und AUFTRAG Abschnitt 13 sagt ausdrücklich, Stadt-Hubs bleiben auf
noindex, bis ein aktiver Partner mit echten Angaben hinterlegt ist. Ein „ja“ wäre deshalb keine Auslegung, sondern eine
Änderung dieser Regel durch den Inhaber, mit Eintrag in den Entscheidungen des Orchestrators und einer neuen Bedingung in
`src/lib/rechtliches/indexierung.ts`, die der Orchestrator schreibt. Vorher müssten ML-006 (Leiste im Kopf) und die
Gegenprüfung des jeweiligen Hubs erledigt sein.

Vorschlag: nein. Die Hubs bleiben noindex, solange Abschnitt 13 gilt. Bis dahin sind sie unter ihrer Adresse erreichbar,
aber nirgends verlinkt (L-004). Ändern Sie die Regel, schreiben Sie bitte den neuen Wortlaut dazu.

Antwort des Inhabers, 12.12.2026 (im Chat, sinngemäß): Jede Stadtseite soll eigenständig ranken und eigenständig von
Google aufgenommen werden. Das gilt hier als „ja“. Die Bedingung in `indexierung.ts` schreibt der Orchestrator (ML-010).
Diese Sitzung ändert `stadtIndexierbar` und `ortsseiteGruende` nicht (G8, L-002).

## ML-002 · Wellenfolge

Vorschlag für Welle 1 (je fünf Städte, nach Einwohnern und Entfernung zur Werkstatt): Frankfurt am Main, Bonn,
Düsseldorf, Mainz, Wiesbaden. Danach Berlin, Hamburg, München, Stuttgart, Dortmund. Bitte bestätigen oder ändern.

Antwort des Inhabers, 12.12.2026: Welle 1 mit diesen fünf Städten gestartet, danach weiter bis zu allen Großstädten.

## ML-003 · Bilder

Die Bildaufträge für Köln liegen in `_werkstatt/lokal/bilder/auftraege/koeln/`. Sollen sie im selben Ablauf wie Runde 7
erzeugt werden? Bis dahin zeigt der Hub nur die Zeichnung im Kopf.

## ML-004 · Geltende Fassung der Kölner Anschlussbedingungen

Öffentlich einsehbar sind zwei Fassungen: Stand Mai 2010 (E-Pflicht-Sammlung der ULB Bonn) und Stand 01.11.2018 (Kopie
auf dem Fachportal din-14675.de). Welche heute gilt, ist nicht belegt; der Hub sagt das so. Die Abteilung
Gefahrenvorbeugung der Feuerwehr Köln stellt Fachleuten die Anschlussbedingungen auf Wunsch zur Verfügung. Möchten Sie
dort nach der geltenden Fassung fragen? Kontakt nimmt diese Sitzung nicht auf (G5). (Korrigiert am 12.12.2026: Die
frühere Fassung dieser Frage nannte nur 2010.)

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

## ML-007 · Bitte im Orchestrator: alter Köln-Eintrag in den Startwerten

`content/startwerte/2026-10-25/cities.json` enthält einen älteren Köln-Eintrag (40 km Radius, „Schlüsseldienst und
Autoschlüssel in Köln“, Platzhalter für eine Anfahrtszeit). Der Seed übernimmt nach Lesart der Gegenprüfung nur die
SEO-Felder. In einer Datenbank, die aus diesen Startwerten befüllt wurde, kann der alte Text deshalb noch stehen und im
Admin oder bei Payload als Datenquelle erscheinen. Diese Sitzung ändert weder Startwerte noch Datenbank (`content/**`
außer cities.json ist gesperrt). Bitte vor einem Livegang prüfen, ob die Datenbank den Köln-Datensatz aus
`content/cities.json` hat.

## ML-008 · Bitte im Orchestrator: Titel in der Verweisliste

`quellenAusOrten` in `src/components/seo/verweise.ts` setzt für jede indexierbare Ortsseite den Titel „Schlüssel- und
Schließtechnik in {Ort}“ und verweist von jeder angebotenen Leistung zurück auf den Ort. Für einen Hub, der nur Versand
bietet, passt das nicht. Solange Hubs noindex sind (ML-001), wirkt es nicht. Wird ML-001 mit „ja“ beantwortet, braucht
die Funktion den Titel des Hubs.

## ML-009 · Bitte im Orchestrator: Fokus unter der Aktionsleiste am Telefon

Bei 390 px Breite landet ein per Tab fokussiertes Element im unteren Bildrand oft ganz unter der festen Aktionsleiste
(„Autoschlüssel · Nach Code · Termin anfragen · Anrufen“). Gemessen am 12.12.2026 nach dem Scrollen: Hub Köln 14 von 80
Tab-Halten teilweise oder ganz verdeckt, die bestehende Ortsseite Wetzlar 9. Das berührt WCAG 2.2 Kriterium 2.4.11
(Fokus nicht verdeckt), wo ein Element ganz verdeckt ist. In `src/app/(site)/globals.css` gibt es `scroll-padding-bottom`
nur für Abläufe (`.sm24-ablauf`). Vorschlag: unter 768 px ein `scroll-padding-bottom` in Höhe der Leiste für alle Seiten
mit `[data-aktionsleiste]`. `globals.css` und das Layout gehören dem Orchestrator.

## ML-010 · Bitte im Orchestrator: Indexierung der Stadt-Hubs

Der Inhaber will die Stadtseiten in Suchmaschinen (ML-001). `stadtIndexierbar` verlangt heute eine Verfügbarkeit vor
Ort, die es in den Hub-Städten nicht gibt. Vorschlag für eine zusätzliche, eigene Bedingung in
`src/lib/rechtliches/indexierung.ts`: Eine Ortsseite ist indexierbar, wenn `hubBereitschaft(ort, alleOrte).bereit`
aus `src/lib/lokal/freigabe.ts` wahr ist. Die Funktion prüft Adresse, Gemeindeschlüssel und die Hub-Prüfung und ist
getestet (`freigabe.test.ts`); sie schaltet selbst nichts frei. Die bestehende Sperre bleibt für alle anderen Ortsseiten unverändert. Dazu gehören ML-006 (Leiste im Kopf),
ML-008 (Titel in der Verweisliste) und ML-012 (Leistungsseiten mit Arbeiten vor Ort), und ein Eintrag in den
Entscheidungen des Orchestrators, weil AUFTRAG Abschnitt 13 bisher einen aktiven Partner verlangt. Fertig sind elf
Hubs: Köln, Düsseldorf, Bonn, Frankfurt am Main, Mainz, Wiesbaden, Berlin, Hamburg, München, Stuttgart, Dortmund.

## ML-011 · Anschlussbedingungen der Feuerwehr in Bonn, Frankfurt, Wiesbaden und Mainz

Für Bonn, Frankfurt am Main und Wiesbaden waren keine Technischen Anschlussbedingungen der Feuerwehr öffentlich
abrufbar, die wir belegen könnten. Die Mainzer Anschaltbedingungen für Brandmeldeanlagen (M-11, Stand 01/2021) und die
Merkblätter zum Schlüsseldepot (M-05 FSD III, M-15 Kennzeichnung) lieferten am 12.12.2026 nur eine Fehlerseite. Liegen Ihnen aktuelle Fassungen vor, die wir nennen dürfen, ergänzen wir die Hubs.
Bis dahin steht dort nichts zum Depot.

## ML-012 · Bitte im Orchestrator: Leistungsseiten mit Arbeiten vor Ort ohne Gebiet

`/tuer-und-schliesstechnik/tuerschliesser`, `/tuer-und-schliesstechnik/panik-und-fluchttuertechnik` und
`/tuer-und-schliesstechnik/profilzylinder` beschreiben Arbeiten vor Ort (einstellen, prüfen, tauschen), ohne zu sagen,
wo es sie gibt. Wer von einem Stadt-Hub kommt, kann das als Angebot in seiner Stadt lesen. Die Hubs sagen es deshalb
selbst (L-022). Vorschlag: auf diesen Seiten das Gebiet für Arbeiten vor Ort nennen, im Wortlaut des Inhabers.

## ML-013 · Hessische Hubs nach dem 1. Januar 2027 prüfen

Frankfurt am Main und Wiesbaden zitieren das Hessische Denkmalschutzgesetz in der Fassung von 2016 (L-024). Nach dem
Inkrafttreten der Novelle sind Paragrafen, Fristen und Ausnahmen gegen den dann geltenden Text zu prüfen. Kein Handeln
des Inhabers nötig, nur ein Termin.

## ML-014 · Anschlussbedingungen der Feuerwehr in Hamburg, Stand in Stuttgart

Für Hamburg war keine öffentliche TAB der Feuerwehr für Brandmeldeanlagen zu finden. Die Seite nennt deshalb nur die
Merkblätter 05 und 11. Die Stuttgarter TAB BMA tragen den Stand Mai 2019, das Merkblatt Feuerwehrschließungen den
Stand 23.04.2019. Die Stadt verlangt die jeweils aktuelle Fassung. Eine neuere Fassung haben wir nicht gefunden, die
FSD-Vereinbarung (Anlage 4) lieferte am 12.12.2026 eine Fehlerseite. Liegen Ihnen neuere Fassungen vor, ergänzen wir
die Seiten.

## ML-015 · Bitte im Orchestrator: Kopfsuche bei 320 px (axe target-size)

Nach der Zusammenführung mit main meldet axe auf `/standorte/stuttgart` bei 320 px den Befund `target-size` für das
Suchfeld der Kopfzeile und den Knopf „Suchen“, der links im Feld liegt (`left-0.5`, 44 x 44 px im Feld von 288 x 48 px).
Der Befund ist wiederholbar, erscheint aber nicht auf `/schliessanlagen` und nicht auf den anderen Hubs. Kopf und Suche
gehören nicht zum Auftrag „Lokal“, deshalb ist dort nichts geändert. Standardannahme: Der Knopf bleibt, wie er ist,
bis der Orchestrator die Kopfsuche prüft.

Nachtrag 13.12.2026 (Welle 3): Derselbe Befund erscheint auf `/standorte/leipzig` mal bei 320, mal bei 390 px. Er
hängt von der Scrolllage ab, in der axe läuft: Die feste Kopfzeile liegt dann über Inhalt und Fußlinks, und axe meldet
je nach Lage den Suchknopf oder Links im Fuß (`kundenservice`, Servicemenü). Ohne Scrollen gibt es keinen Befund. Die
Hub-Inhalte sind nicht beteiligt.

Nachtrag 13.12.2026 (Welle 8): Auf `/standorte/rostock` meldete axe einmal bei 390 px `target-size` an `left-0.5` in der
Kopfzeile, in der Wiederholung keinen Befund. Das passt zur Abhängigkeit von der Scrolllage. Am Hub ist nichts geändert.

## ML-016 · Ersatzzylinder mit neuer Schließung für bestehende Anlagen

Die Gegenprüfung der Wellen 7 und 8 (KR5) fand im Repo keinen Beleg dafür, dass wir zu einer bestehenden Anlage
einzelne Ersatzzylinder mit neuer Schließung liefern, etwa wenn ein Schlüssel nach einem Auszug fehlt, auch nicht für
Anlagen anderer Hersteller. Belegt sind das Nachbestellen von Schlüsseln mit Sicherungskarte und weitere Zylinder mit
derselben Schließung. Potsdam und Krefeld nennen deshalb nur die Anfrage mit Sicherungskarte und keinen Bestellweg.
Standardannahme: Es bleibt bei der Anfrage. Bieten Sie den Tausch einzelner Zylinder mit neuer Schließung an, nennen
Sie uns bitte, für welche Systeme; dann ergänzen wir die Hubs, die Mieterwechsel behandeln.

## ML-017 · 21 Großstädte ohne Hub, weil ihre Quellen gesperrt sind

Für 58 der 79 Großstädte gibt es einen Hub. Für die übrigen 21 sperren die Städte Abrufe durch Programme (robots.txt
mit 403 oder `Disallow: /`, abgebrochene Verbindungen, Prüfseiten eines Schutzdienstes), oder die lesbaren Quellen
tragen keine eigenständige Seite (L-032, L-036 bis L-040, L-042, L-045 bis L-048, L-050 bis L-055, L-058, L-059).
Betroffen sind Bremen, Mönchengladbach, Gelsenkirchen, Aachen, Chemnitz, Magdeburg, Halle (Saale), Erfurt, Lübeck,
Kassel, Hagen, Ludwigshafen am Rhein, Herne, Solingen, Darmstadt, Fürth, Offenbach am Main, Würzburg, Ulm,
Bremerhaven und Reutlingen. Die robots.txt aller dieser Hosts ist am 13.12.2026 neu gelesen
(`protokolle/robots-pruefung-welle16.md`). Eine Sperre umgehen wir nicht, auch nicht über Spiegel, Archive oder
Drittkopien (G1).

Standardannahme: Die 21 Städte bleiben ohne Hub und Ortsseite. In etwa einem Monat liest eine Sitzung die robots.txt
erneut, je Host ein Abruf mit Pause, und nimmt jede Stadt auf, deren Quellen dann lesbar sind. Liegen Ihnen die
Unterlagen einer dieser Feuerwehren oder Städte als Datei vor (Anschlussbedingungen, Merkblatt zum Depot, Satzung zu
Türen und Toren), legen Sie sie bitte in `_werkstatt/lokal/daten/` ab und nennen die amtliche Adresse; dann entsteht
der Hub aus diesen Dateien, mit der Adresse als Beleg.

## ML-018 · Bitte im Orchestrator: DB-Test der Shop-Kategorien seit A-155

Vor dem Livegang am 13.12.2026 liefen die DB-Tests (`sicher.sh --pg -- npx vitest run -c vitest.db.config.ts`) mit
246 von 248 bestanden. Beide Fehlschläge stehen in `src/payload/shop-grundlage.db.test.ts`: Der Test erwartet unter
„Schließtechnik und Zubehör“ drei Unterkategorien, der Seed legt seit A-155 (`40397105`, „neun Unterkategorien“) neun
an. Alle Eingaben des Tests sind mit `main` vor dem Livegang identisch, der Fehlschlag besteht also schon dort. Shop und
Seed gehören nicht zum Auftrag „Lokal“, deshalb ist nichts geändert. Standardannahme: Der Orchestrator zieht die
Erwartung des Tests auf den Rubrikenbaum aus A-155 nach.

## ML-019 · Zur Kenntnis im Orchestrator: Großstädte in Menü und Fuß

Auf Anweisung des Inhabers stehen die 58 Großstädte jetzt im Menü (eigener Bereich nach den fünf Gruppen) und
zugeklappt im Fuß (L-063). Geändert sind in `src/components/layout/menue.tsx` und `site-footer.tsx` je ein Import und
eine Zeile, in `menue.test.tsx` die Zahl der Bereiche (fünf Gruppen und die Großstädte). Alles Weitere liegt in
`src/components/lokal` und `src/lib/lokal`. Bitte beim nächsten Zusammenführen mit `main` übernehmen; wer Menü oder Fuß
umbaut, hängt die beiden Bausteine wieder an dieselbe Stelle.
