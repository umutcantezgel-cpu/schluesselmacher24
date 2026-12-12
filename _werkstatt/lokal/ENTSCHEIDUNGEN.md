# Entscheidungen · Auftrag „Lokal“

Jede Entscheidung mit Grund. Gilt, bis der Inhaber anders entscheidet.

## L-001 · Hub-Inhalt als Code-Modul, Ortsseite als Datensatz

Der belegte Inhalt eines Hubs steht typisiert in `src/lib/lokal/staedte/<slug>.ts`, die Ortsseite selbst (Adresse,
Suchmaschinentexte, Gemeindeschlüssel) in `content/cities.json` und damit in der Sammlung Einsatzgebiete.
Grund: Jede Aussage braucht Belege mit Kennung, und die Prüfung (`pruefung.ts`) soll beim Test anschlagen, nicht erst im
Admin. Eine neue Payload-Spalte wäre eine Migration ohne Nutzen (G6). Der Hub wirkt nur bei gleicher Adresse und gleichem
Gemeindeschlüssel.

## L-002 · Die Indexsperre bleibt, wie sie ist

`stadtIndexierbar` und `ortsseiteGruende` bleiben unverändert (G8). Für Köln wird kein Text in `verfuegbarkeit`
eingetragen, auch wenn das die Sperre öffnen würde: Das Feld meint eine Verfügbarkeit vor Ort, die es in Köln nicht gibt
(R4). Die Hub-Prüfung macht nichts indexierbar. Ob Versand-Hubs ohne Werkstatt und ohne Partner in Suchmaschinen dürfen,
entscheidet der Inhaber (ML-001); bis dahin bleiben sie noindex und außerhalb der Sitemap.

## L-003 · Strukturdaten nur Webseite und Brotkrumen

Der Hub nutzt `SeitenDaten` (WebPage, BreadcrumbList). Kein `Service` mit `areaServed` Köln, kein LocalBusiness mit
Stadtadresse, kein FAQ-Markup (R8). Der Test `hub.test.tsx` prüft das.

## L-004 · Übersicht /standorte unverändert

Die Übersicht listet nur indexierbare Ortsseiten. Ein Hub erscheint dort erst mit Freigabe. Kein zusätzlicher Link in
Fußzeile, Menü oder Widgets (R6).

## L-005 · Entfernung als Luftlinie

Entfernungen sind Luftlinien zwischen dem Mittelpunkt der Postleitzahl der Werkstatt und dem Gemeindemittelpunkt aus
dem Ortsstamm, auf ganze Kilometer gerundet. Keine Fahrstrecke und keine Fahrzeit: dafür gibt es keinen Beleg. Die Seite
sagt dazu, dass die Strecke auf der Straße länger ist.

## L-006 · Umland als Abschnitt, berechnet

Das Umland (Radius und Einwohnerschwelle je Hub) kommt aus dem Gemeindeverzeichnis, gruppiert nach Kreis. Keine
eigenen Seiten, keine Links auf Orte, keine bloße Namensliste: Tabelle mit Entfernungen und die Zuständigkeiten, die im
Umland anders sind (Feuerwehr, Denkmalbehörde).

## L-007 · Vor Ort nur mit Weg aus den Auftragswegen

Ob der Hub einen Vor-Ort-Weg zeigt, entscheiden Werkstatt im Ort oder Kreis, eine Postleitzahl im Eigenbereich der
Einstellungen oder ein freigeschalteter Partner bei aktivem Partnerweg (`vorOrtWege`). Ohne Weg sagt die Seite in einem
Satz, dass es in der Stadt keine Einsätze vor Ort gibt, auch nicht im Notfall.

## L-008 · Wege und Nachweise aus dem Rubriken-Modell

Die Wege kommen aus `content/rubriken.json` (nur Status live), mit Abschluss und Berechtigungsnachweis. Bei Zylindern
und Schließanlagen zeigt der Hub zusätzlich, dass weitere Schlüssel nur mit Sicherungskarte nachbestellt werden, mit
derselben Adresse wie die Navigation (R13).

## L-009 · Erreichbarkeit nur im Werkstattblock, kein Abschlussband (ersetzt durch L-014)

Die Erreichbarkeit im Wortlaut des Inhabers (Komponente `Erreichbarkeit`) steht auf dem Hub nur im Block „Werkstatt in
…“, nach dem Satz, dass es in der Stadt keine Einsätze vor Ort gibt. Das dunkle Abschlussband mit „Notdienst rund um
die Uhr“ und „Anrufen“ entfällt auf Hubs, weil es neben einem Stadtnamen als Notdienst in dieser Stadt gelesen werden
kann (R9, UWG).

## L-010 · Belege sichtbar und nummeriert

Jede belegte Aussage trägt Nummern, die auf die Quellenliste am Seitenende zeigen (Titel, Herausgeber, Stand,
Abrufdatum). Fachliche Folgen („Für die Schließtechnik“, Schließplan) sind als eigene Einschätzung gekennzeichnet. Zahlen
ohne Stand an der Quelle (Schulstandorte, Hochschulen) stehen mit „nach Angabe der Stadt“.

## L-011 · Zeichnung statt Karte

Der Kopf zeigt eine schematische Zeichnung (Stadtmitte, Radius, Orte, Pfeil zur Werkstatt) aus dem Ortsstamm, ohne
Kartengrundlage, Grenzen, Wappen oder Zeichen. Beschriftungen nur, wo sie sich nicht überlappen; alle Orte stehen
zusätzlich in der Tabelle.

## L-012 · Was für Köln nicht verwendet wird

Nicht belegt oder nicht aktuell genug und deshalb weggelassen: Zahl der Kliniken, Konzessionär der Alarmübertragung,
Namen von Ansprechpersonen, Bestandszahlen der GAG (Seite ohne Stand), eine eigene Darstellung der EltVTR (genannt nur, wo die KhBauR sie nennt), Schulbaurichtlinie, DIN-Normen
zu Notausgangs- und Paniktürverschlüssen (nur zur Einordnung recherchiert), Dom und andere Wahrzeichen (für Schließtechnik
ohne Bezug).

## L-013 · Brotkrume ohne „Einsatzgebiete“ (Gegenprüfung W2)

Die Übersicht /standorte heißt „Einsatzgebiete“. Köln ist keins: Der Hub sagt selbst, dass es dort keine Einsätze vor
Ort gibt. Die Brotkrume (sichtbar und in den Strukturdaten) lautet deshalb nur „Start › Köln“. Die Übersicht bleibt
unverändert (L-004). Kehrt ein Hub mit Vor-Ort-Weg zurück, kann er die Stufe wieder bekommen.

## L-014 · Keine Erreichbarkeitsangabe auf dem Hub (ersetzt L-009, Gegenprüfung W1)

Auch im Werkstattblock zeigt der Hub keine Erreichbarkeit mehr. Die Zeilen des Inhabers („24 Stunden erreichbar“,
„Notdienst rund um die Uhr“) gelten für die Werkstatt und ihre Umgebung. Auf einer Seite mit Stadtnamen im Titel kann ein
Leser sie als Zusage für diese Stadt verstehen (R9, UWG). Die Werkstatt erscheint mit Anschrift und Luftlinie. Die
Leiste im Seitenkopf bleibt Sache des Orchestrators (ML-006).

## L-015 · Zwei Fassungen der Kölner Anschlussbedingungen (Gegenprüfung B1)

Öffentlich einsehbar sind die Fassung Mai 2010 (E-Pflicht-Sammlung der ULB Bonn, Titelseite statt Download-Pfad, weil
robots.txt `/download/` sperrt) und die Fassung 01.11.2018 (Kopie auf din-14675.de, robots.txt erlaubt `/tab/`). Welche
gilt, ist nicht belegt. Der Hub nennt beide, sagt das offen und nennt die Regeln der Fassung 2018 ausdrücklich als
solche (Depot Klasse 3, höchstens drei Schlüssel, Stahldrahtplombe, Kartensysteme im Regelfall abgelehnt). Die Behauptung
„aktuelle Fassung auf Wunsch“ entfällt. Die Zeile „Laufkarten, Abteilung Informationssysteme (Stand 2010)“ entfällt, weil
2018 eine andere Stelle nennt und Laufkarten für Schließtechnik keine Folge haben.

## L-016 · Inhaltsverzeichnis im Kopf (Gegenprüfung H10)

Der Hub hat sechs Abschnitte und die Quellen. Nach AUFTRAG Abschnitt 13 bekommt er ein Inhaltsverzeichnis mit Ankern
(„Auf dieser Seite“), aus denselben Titeln wie die Abschnitte. Kein Lesefortschritt, keine haftende Leiste: Das bleibt
den Ratgebern vorbehalten.

## L-017 · Eigene Einschätzung bei Rettungswegen getrennt

Der Satz zum Panikschloss steht nicht mehr in der Einleitung zwischen den Vorschriften, sondern als „Für die
Schließtechnik:“ unter den Regeln (Feld `rettungswege.folge`). Er ist damit wie die Folgen bei den Beständen als eigene
Einschätzung erkennbar und von der Prüfung erfasst.
