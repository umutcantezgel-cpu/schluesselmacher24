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

## L-018 · Auftrag des Inhabers vom 12.12.2026: alle Großstädte, jede eigenständig

Der Inhaber hat den Pilot freigegeben und Welle 1 gestartet. Die Arbeit läuft ohne Pause bis zu allen 79 Großstädten.
Jede Stadt bekommt eine eigene Seite mit eigener Gliederung, eigenen Strukturdaten und eigenem Inhalt, ohne Verbindung
zu den anderen Stadtseiten. Umsetzung: Wellen zu fünf Städten, jede mit Recherche an Primärquellen, eigener Gliederung,
Informationsgewinn-Probe und unabhängiger Gegenprüfung. Die Seiten verlinken sich nicht gegenseitig (R2, R6). Die
Freigabe zur Indexierung bleibt beim Orchestrator (ML-001, ML-010).

## L-019 · Abschnitte und Teile statt fester Felder

Ein Hub besteht aus eigenen Abschnitten (`abschnitte`) mit Teilen (Absätze, Regeln, Zahlen, Zuständigkeiten, Schritte,
Tabelle, Einschätzung, Verweis) und den Faktenteilen Wege, Ablauf, Versandarten, Werkstatt, Umlandtabelle. Reihenfolge,
Titel und Zusammensetzung wählt jede Stadt selbst. Die Prüfung verlangt eine eigene Gliederung (`hubGestalt`), eigene
Abschnittstitel, Ähnlichkeit unter 0,12 (Trigramme), mindestens zwei belegte Abschnitte und jeden Faktenteil höchstens
einmal. Grund: Ein festes Raster ergäbe Seiten, die sich nur im Stadtnamen unterscheiden (R3).

## L-020 · Eigene Strukturdaten je Stadtseite

`hubGraph()` baut aus dem Hub der Stadt einen eigenen Graphen: WebPage mit eigener Beschreibung, `about` City mit
Gemeindeschlüssel, `citation` nur für die Belege, die auf der Seite sichtbar sind (Gesetze als `Legislation`, sonst
`CreativeWork`), und Brotkrumen. Kein LocalBusiness, kein Service mit Stadtgebiet, kein FAQ-Markup (R8).

## L-021 · Was die Hubs der Welle 1 tragen

- Düsseldorf: Schlüsseldepot nach den Anschlussbedingungen der Feuerwehr (Typen, Generalschlüssel, Transponder), Hotels
  und Veranstaltungen, Denkmalzuständigkeit.
- Bonn: Bund, Land und Universität als Eigentümer und Nutzer, Zuständigkeit Stadt oder Bezirksregierung nach § 21 Abs. 4
  und § 38a DSchG NRW, Schritte vor dem Tausch.
- Frankfurt am Main: Abschließen nach §§ 36, 39 HBO, Türen im Hochhaus nach der Hessischen Hochhaus-Richtlinie, Bestände
  von Universität und ABG, Kulturdenkmal.
- Mainz: Merkblatt M-20 der Feuerwehr Mainz (Brandwarnanlage ohne Depot), Regelwerke für Sonderbauten in Rheinland-Pfalz,
  Wohnheime.
- Wiesbaden: Gesamtanlagen und Kulturdenkmal nach HDSchG, Antrag bei der Unteren Denkmalschutzbehörde, Versammlungsstätten
  nach H-VStättR.

Für Bonn, Frankfurt und Wiesbaden gibt es keinen Abschnitt zum Feuerwehr-Schlüsseldepot, weil keine Anschlussbedingungen
öffentlich belegt abrufbar waren (ML-011). Mainz stützt sich auf M-20.

## L-022 · Verweise auf Leistungsseiten mit Arbeiten vor Ort

Einige Leistungsseiten unter `/tuer-und-schliesstechnik/` beschreiben Arbeiten vor Ort (Türschließer einstellen,
Panikschloss prüfen, Zylinder tauschen), ohne ein Gebiet zu nennen. Ein Hub darf auf sie nur mit dem Hinweis verweisen,
dass es diese Arbeiten in der Stadt nicht gibt. Die Prüfung erzwingt das (R9, Test in `pruefung.test.ts`). Köln hat den
Hinweis nachträglich bekommen. Die Leistungsseiten selbst gehören dem Orchestrator (ML-012).

## L-023 · Zahlen zu Beständen nur mit Folge und Hinweis

Zahlen zu Hochschulen und Wohnungsgesellschaften stehen nur, wo sie eine Folge für Schließpläne haben, und immer mit dem
Hinweis, dass die genannten Einrichtungen nicht unsere Kunden sein müssen. Allgemeine Bestände ohne eigene Folge sind
nach der Gegenprüfung entfallen (Bonn VEBOWAG, Düsseldorf Wohnungszahl, Mainz JGU und Wohnbau, Wiesbaden Schulen und
Hochschule RheinMain).

## L-024 · Hessisches Denkmalschutzgesetz: geltende Fassung und Novelle

Der Landtag hat am 10. Juni 2026 ein neues Denkmalschutzgesetz beschlossen, verkündet mit Gesetz vom 22. Juni 2026
(GVBl. 2026 Nr. 39), geplant ab 1. Januar 2027. Die Hubs Frankfurt und Wiesbaden zitieren die Paragrafen der Fassung
von 2016, sagen das und nennen die Änderungen mit Beleg (FAQ des Ministeriums, Synopse mit Begründung): neue Fristen,
genehmigungsfreie Arbeiten in Gesamtanlagen ohne Wirkung nach außen. Bußgeldbeträge stehen nicht auf den Seiten, weil
die Synopse sie nicht eindeutig lesbar wiedergibt. Nach dem 1. Januar 2027 sind beide Hubs mit den neuen
Paragrafennummern zu prüfen (ML-013).

## L-025 · Bereitschaft je Stadt als Meldung, nicht als Schalter

`src/lib/lokal/freigabe.ts` meldet für eine Ortsseite, ob ein passender Hub die Prüfung besteht
(`hubBereitschaft`). Die Funktion ist nirgends eingebunden. Ob sie die Indexierung öffnet, entscheidet der
Orchestrator in `indexierung.ts` (ML-010). So bleibt die bestehende Sperre unverändert (G8), und die Übergabe ist eine
Zeile statt einer neuen Logik.

## L-026 · Welle 2: was die Hubs Berlin, Hamburg, München, Stuttgart und Dortmund tragen

Jede Seite hat ihre eigene Gliederung aus dem, was nur in dieser Stadt gilt. Berlin: Berliner Schlüssel, Genehmigung
beim Bezirk, Schlüsselregeln und Flächenmerkblatt der Berliner Feuerwehr, Dachausbau nach BauO Bln, landeseigene
Wohnungen. Hamburg: Gestaltungsverordnung der Speicherstadt, Ablauf mit der Zwei-Monats-Frist des DSchG,
Feuerwehraufzug nach Merkblatt 11, Zimmertüren nach BeVO, SAGA und Studierendenwerk. München: Tabelle zum FSD 3 mit
Transpondern und Karten, Feuerwehrschließung München, Ensemble und Ausstattungsstück nach Art. 6 BayDSchG, Münchner
Wohnen und Studierendenwerk. Stuttgart: Generalhauptschlüssel im Depot nach TAB, Hoftor und Depot der Klasse 1 nach
Merkblatt, Ablauf bis zum Feuerwehrzylinder, Antrag am Kulturdenkmal, SWSG und Hochschulen. Dortmund: Tabelle der
Schließungen an der Brandmeldeanlage, Meldepflicht bei neuer Schließanlage, Stadiontore nach § 27 SBauVO NRW,
DOGEWO21 und TU. Dortmund hat keinen Denkmalabschnitt, weil das NRW-Recht schon auf den Seiten Köln, Düsseldorf und
Bonn steht und für Dortmund nichts Eigenes belegt ist. Keine Seite verweist auf eine andere Stadtseite.

## L-027 · Nichtamtliche Wiedergaben als Beleg

Wo das amtliche Portal nicht erreichbar ist oder Abrufe sperrt (landesrecht-hamburg.de ohne Antwort, landesrecht-bw.de
sperrt alle Pfade), stützen sich die Seiten auf Lesefassungen der Behörde oder auf eine nichtamtliche Wiedergabe.
Der Belegtitel sagt das („nichtamtliche Lesefassung“, „nichtamtliche Wiedergabe“), der Hinweis unter den Regeln nennt
die verkündete Fassung als maßgeblich. Für Hamburg betrifft das das Denkmalschutzgesetz (gesetze.co) und die BeVO.
Den Wortlaut des Denkmalschutzgesetzes Baden-Württemberg zitiert die Seite Stuttgart nicht, nur das Merkblatt der Stadt.

## L-028 · Stuttgart: TAB und Merkblatt widersprechen sich nicht

Die Recherche meldete einen Widerspruch: TAB BMA verlangt ein FSD der Klasse 3 mit Generalhauptschlüssel, das
Merkblatt Feuerwehrschließungen verbietet einen Generalhauptschlüssel im FSD der Klasse 1. Das Merkblatt sagt in
Ziffer 1 selbst, dass für aufgeschaltete Brandmeldeanlagen die TAB gilt. Es regelt nur Tore, Schranken und andere
Feuerwehrzugänge. Die Seite trennt beide Fälle in eigene Abschnitte.

## L-029 · Ältere Bestandszahlen nur mit Stichtag und Hinweis

Wo nur eine ältere Zahl belegt ist (DOGEWO21, 31.12.2021), steht sie mit Stichtag und dem Satz, dass wir keine neuere
gefunden haben. Zahlen von Einrichtungen, die über die Stadt hinausreichen (Studierendenwerk Stuttgart mit
Ludwigsburg, Esslingen und weiteren Orten), sagen das im Text.

## L-030 · Folge bei Zahlen nur, wo sie an die Zahl gebunden ist

Die Gegenprüfung zu Welle 2 fand, dass die Folgen unter Wohnheimzahlen in jede Stadt passen würden. Eine solche Folge
ist Schablone (R3). Das Feld `folge` ist deshalb freiwillig: Es steht nur, wo es an die Zahl oder die Einrichtung
dieser Stadt anknüpft (Olympisches Dorf in München, Neubau Avenariusstraße in Nürnberg). Sonst stehen die Zahlen als
Einordnung ohne Folge. Zugleich erfasst die Verweisprüfung jetzt auch `/elektronische-zutrittsloesungen`, weil auch
diese Seite Montage und Termine vor Ort beschreibt (G8: verschärft, nicht gelockert).

## L-031 · Dresden und Leipzig ohne Zahlenabschnitt

Für Dresden und Leipzig ist kein Bestand mit Stichtag aus einer lesbaren Quelle belegt. Die Leipziger Wohnungsgesellschaft
sperrt Abrufe, die Zahlen der Hochschulen und Studierendenwerke standen nur in Suchausschnitten oder ohne Stand. Ein
Zahlenabschnitt ist kein Pflichtteil. Statt Zahlen ohne Stand tragen beide Seiten mehr Vorschriften der Feuerwehr und
der Denkmalbehörden (Dresden: acht Denkmalschutzgebiete; Leipzig: drei Richtlinien der Branddirektion und die
Erhaltungssatzung). Essen und Nürnberg haben Zahlen mit Stand und behalten den Abschnitt.

## L-032 · Bremen zurückgestellt

Drei Rechercheläufe fanden die Vorgaben der Feuerwehr Bremen, die Denkmalliste und das Amtsblatt nur auf Hosts, deren
robots.txt mit 403 antwortet (feuerwehr.bremen.de, denkmalpflege.bremen.de, amtsblatt.bremen.de und weitere). Lesbar
waren nur das Denkmalschutzgesetz und die Bauordnung in nichtamtlicher Wiedergabe sowie die Welterbeseite der
UNESCO-Kommission. Die Regel zu nicht abschließbaren Abschlüssen in Fluren steht fast gleich in Leipzig. Ein Hub nur
aus Landesrecht hätte kaum eigenen Informationsgewinn (R3). Bremen bekommt vorerst weder Ortsseite noch
Hub und kommt wieder auf die Liste, wenn die städtischen Quellen lesbar sind. Suchausschnitte ersetzen keinen Volltext (R4).

## L-033 · robots.txt: 404 heißt keine Regel, 403 heißt gesperrt

Die Rechercheagenten haben fehlende robots.txt unterschiedlich gewertet. Ab Welle 4 gilt einheitlich: Antwortet ein
Host auf /robots.txt mit 404 oder 410, gibt es keine Regel, und Abrufe sind mit höchstens einem pro Sekunde erlaubt
(RFC 9309, Abschnitt 2.3.1.3, „unavailable“). Antwortet er mit 401, 403, einem Serverfehler, einem Verbindungsabbruch
oder einer Anmeldeseite, gilt er als gesperrt. Das ist strenger als die Norm, die auch bei 403 Abrufe zuließe; wir
werten eine 403 als Zeichen, dass der Betreiber Abrufe durch Programme nicht wünscht (G1). Ein Crawl-delay der Gruppe `*`
oder der Gruppe des Abrufers gilt, wenn er größer als eine Sekunde ist.

## L-034 · Anschlussbedingungen der Feuerwehr sind Dokumente, keine Rechtsvorschrift

Technische Anschlussbedingungen, Merkblätter und Richtlinien einer Feuerwehr oder Branddirektion (Dresden, Leipzig,
Essen, Hannover und alle folgenden) stehen als Belegart `dokument` und erscheinen in den Strukturdaten als
`CreativeWork`. Sie regeln die Aufschaltung beim Betreiber der Leitstelle, sind aber weder Gesetz noch Verordnung noch
Satzung (R8: die Auszeichnung darf nicht mehr behaupten, als die Seite zeigt). Die Belegart `richtlinie` bleibt den
Verwaltungsvorschriften eines Landes vorbehalten (Kölner KhBauR, Hessische und Rheinland-pfälzische VV TB), die als
`Legislation` mit dem Typ Verwaltungsvorschrift erscheinen. `strukturdaten.ts` ändert sich dafür nicht; geändert sind nur
die Belege in Leipzig und Hannover, die vorher als `richtlinie` standen.

## L-035 · Die Übersicht der Standorte sagt bei Hub-Städten „Versand, keine Einsätze vor Ort“

Die Liste unter `/standorte` nannte jede Stadt ohne Einsatzradius „Einsätze vor Ort nach Prüfung“. Für die Hub-Städte
widerspricht das dem Hub selbst, der Einsätze vor Ort dort ausschließt (R9, Befund der Gegenprüfung zu Welle 3). Die
Zeile lautet für Städte mit Hub jetzt „Versand, keine Einsätze vor Ort“; Wetzlar und alle Orte ohne Hub behalten den
bisherigen Text. Die Änderung liegt im eigenen Bereich (`src/app/(site)/standorte/page.tsx`), die Adressen bleiben.
Sichtbar wird sie erst, wenn ein Hub indexierbar ist: Die Übersicht zeigt nur indexierbare Orte, und die Hubs stehen
bis zur Entscheidung des Inhabers auf `noindex` (ML-001, ML-010).

## L-036 · Mönchengladbach zurückgestellt, Gelsenkirchen rückt in Welle 5

Zwei Rechercheläufe fanden keine lesbare Vorgabe der Feuerwehr Mönchengladbach. Merkblätter und Anschlussbedingungen
liegen unter `/fileadmin/` auf www.moenchengladbach.de, und die robots.txt sperrt diesen Pfad. Die Satzungstexte
(Denkmalbereich Rheydt vom 20.07.2016, Gestaltungs- und Erhaltungssatzungen) liegen dort ebenfalls, das
Ratsinformationssystem sperrt Claude ausdrücklich. Lesbar sind nur Landesrecht, die Zahl der Denkmäler und die
Grundsätze der Denkmalbehörde, die fast gleich in anderen Hubs aus NRW stehen. Wie bei Bremen (L-032) hätte ein Hub
daraus kaum eigenen Informationsgewinn (R3). Mönchengladbach bekommt vorerst weder Ortsseite noch Hub und kommt zurück,
wenn die Quellen lesbar sind. Gelsenkirchen, die nächste Stadt nach Einwohnern, rückt in Welle 5 nach.

## L-037 · Gelsenkirchen zurückgestellt

Die Recherche zu Gelsenkirchen fand keine lesbare Stadtquelle. www.gelsenkirchen.de und gelsenkirchen.de beantworten
die robots.txt mit 403, nach L-033 gilt das als Sperre. Anschaltrichtlinie und Vereinbarung der Feuerwehr zum Depot
sind nur aus Suchausschnitten bekannt, ihr Wortlaut ist nicht gelesen. Lesbar waren zwei Einträge im Denkmalkataster
mit erneuerten Haustüren und das Landesrecht, das in anderen Hubs aus NRW schon steht. Für einen eigenen Hub reicht das
nicht (R3, R4). Gelsenkirchen bekommt vorerst weder Ortsseite noch Hub und steht in Welle 16 bei Bremen und
Mönchengladbach. Welle 5 bleibt bei vier Städten, die Reihenfolge der übrigen Wellen ändert sich nicht.

## L-038 · Aachen zurückgestellt

Die Recherche zu Aachen fand keine lesbare Stadtquelle. www.aachen.de, aachen.de und ratsinfo.aachen.de brechen die
Verbindung schon beim Abruf der robots.txt ab, auch bei einer eigenen Kontrolle dieser Sitzung am 13.12.2026. Nach L-033
gilt das als Sperre. Die Anschlussbedingungen der Feuerwehr Aachen (Stand 12.2024), die Satzungen der Denkmalbereiche
und die Zahlen der gewoge sind nur aus Suchausschnitten bekannt, ihr Wortlaut ist nicht gelesen. Für einen eigenen Hub
reicht das nicht (R3, R4). Aachen bekommt vorerst weder Ortsseite noch Hub und steht in Welle 16. Welle 6 bleibt bei
vier Städten, die Reihenfolge der übrigen Wellen ändert sich nicht.

## L-039 · Chemnitz und Magdeburg zurückgestellt, Welle 7 vorgezogen

Chemnitz: www.chemnitz.de beantwortet die robots.txt mit 403 (eigene Kontrolle am 13.12.2026), nach L-033 gesperrt. Eine
eigene Regel der Feuerwehr Chemnitz war nicht zu lesen; die gelesene TAB des Landkreises Mittelsachsen gilt nicht für
das Stadtgebiet und darf auf einer Chemnitzer Seite nicht als Chemnitzer Regel erscheinen. Magdeburg: www.magdeburg.de
sperrt für alle Nutzer den Pfad /media/custom/, unter dem TAB, Informationsblatt Feuerwehrschließung und die Unterlagen
zum Denkmalschutz liegen. Das Landesrecht von Sachsen-Anhalt war nicht erreichbar. Lesbar waren in beiden Städten nur
Hochschul- und Unternehmenszahlen. Für einen eigenen Hub reicht das nicht (R3, R4). Beide stehen in Welle 16.
Damit die Arbeit nicht stockt, beginnt die Recherche der Welle 7 schon jetzt, parallel zu den Hubs Braunschweig und
Kiel. Kiel bekommt eine zweite Runde, weil www.kiel.de erlaubt ist und nur die Dokumentadressen aus der Suche veraltet
waren.

## L-040 · Halle (Saale), Erfurt und Lübeck zurückgestellt

Halle: feuerwehr.halle.de beantwortet die robots.txt mit 500, m.halle.de mit 502; nach L-033 gesperrt. Eine Regel der
Feuerwehr zu Depot, Schließung oder Zufahrt war nicht zu lesen. Erfurt: www.erfurt.de bricht die Verbindung ab, die
Unterlagen von Feuerwehr und Denkmalbehörde sind nur aus Suchausschnitten bekannt. Lübeck: www.luebeck.de sperrt die
Gruppe ClaudeBot mit `Disallow: /`, deshalb wurde dort nichts abgerufen. Lesbar waren in allen drei Städten nur
Landesrecht und einzelne Zahlen ohne Stadtbezug zu Schließtechnik. Für einen eigenen Hub reicht das nicht (R3, R4). Die
drei Städte stehen in Welle 16. Welle 7 bleibt bei Freiburg im Breisgau und Krefeld.

## L-041 · Sicherungskarte in Kurzantwort und Auftrag

Die Gegenprüfung der Welle 5 (Q1) hat bemängelt, dass Kurzantworten und Auftragsabschnitte Zylinder und Schlüssel
„Ihrer Anlage“ anbieten, ohne den Nachweis zu nennen. Die Kurzantwort steht allein im Kopf der Seite und wird von
Suchmaschinen und KI-Antworten oft ohne den Rest gezeigt. Ab Welle 5 nennt jeder neue Hub die Sicherungskarte in der
Kurzantwort und im Lead des Auftragsabschnitts. Die vier Hubs der Welle 5 sind nachgezogen. Die älteren Hubs bleiben,
wie sie sind; dort zeigt die Komponente „wege“ den Nachweis je Rubrik, und eine Freigabe wird sie ohnehin noch einmal
prüfen. Eine Regel in `pruefung.ts` gibt es dafür nicht, weil der Wortlaut je Stadt verschieden ist.

## L-042 · Kassel und Hagen zurückgestellt, Krefeld ohne Feuerwehrabschnitt

Kassel: www.kassel.de, selbstauskunft.kassel.de und www1.kassel.de sperren ClaudeBot mit `Disallow: /`. Hagen:
www.hagen.de bricht die Verbindung schon beim Abruf der robots.txt ab. In beiden Städten sind die Anschlussbedingungen
der Feuerwehr nur aus Suchausschnitten bekannt, und eine Stadtquelle zu Denkmal oder Bestand war nicht zu lesen. Beide
stehen in Welle 16 (R3, R4). Krefeld: Die Seiten der Feuerwehr auf www.krefeld.de liefern eine Sperrseite, die
Anschlussbedingungen gibt es nur auf Drittseiten. Lesbar und belegt sind die Gestaltungssatzung Uerdingen mit
Vorgaben für Haustüren, die Denkmalbereichssatzung Linn, der Bestand der Wohnstätte Krefeld mit Fluktuation, die
Studierenden der Hochschule Niederrhein und die Wohnheimplätze am Hochschulort. Das trägt einen eigenen Hub ohne
Feuerwehrabschnitt. Drittkopien der Krefelder Anschlussbedingungen werden nicht verwendet.

## L-043 · Versandüberschriften ohne Schema, eine Regel je Fundstelle und Geltung

Die Gegenprüfung der Wellen 6 und 7 (G1) hat gezeigt, dass neun Hubs ihren Versandabschnitt „Versand nach <Stadt>“
nennen. Die Überschrift ist sichtbar und für Suchmaschinen ein Gliederungsmerkmal. Jeder Hub bekommt deshalb eine
eigene Überschrift für diesen Abschnitt, ohne Stadtteile und ohne Versprechen zu Laufzeiten. Die Prüfung auf gleiche
Abschnittstitel in `pruefung.ts` fängt Wiederholungen ab. Zusätzlich verbietet eine neue Regel zwei Regeln mit gleicher
Fundstelle und Geltung in einem Teil, weil die Liste sie sonst mit demselben Schlüssel rendert (G3).

## L-044 · Potsdam ohne Feuerwehrteil und ohne Landesbauordnung

vv.potsdam.de, wo die Anschlussbedingungen der Feuerwehr liegen, brach schon den Abruf der robots.txt ab und gilt nach
L-033 als gesperrt. Die Feuerwehrregeln sind nur aus Suchausschnitten bekannt und stehen deshalb nicht auf der Seite;
der Auftragsabschnitt sagt das offen. Die Brandenburgische Bauordnung auf bravors.brandenburg.de zeigt eine ältere
Fassung als die, die die Gestaltungssatzung Babelsberg Nord zitiert. Der Hub nennt die Bauordnung deshalb nicht. Er
stützt sich auf die Gestaltungssatzung, das Hinweisblatt der Stadt und den Bericht der ProPotsdam.

## L-045 · Ludwigshafen am Rhein zurückgestellt, Oldenburg mit Nachrecherche

Ludwigshafen: Die robots.txt von ludwigshafen.de leitet auf eine Sperrseite des Schutzdienstes weiter und gilt nach
L-033 als gesperrt. Ortsrecht, Amtsblatt und alle Dokumente der Feuerwehr liegen dort und sind nur als Suchausschnitt
bekannt. Lesbar sind nur das Denkmalverzeichnis der GDKE und der Geschäftsbericht der GAG. Das reicht nicht für eine
Seite mit eigenen Regeln der Stadt (R3, R4). Ludwigshafen steht deshalb in Welle 16. Oldenburg: Die erste Recherche
fand keine Feuerwehrregeln und nur die Begründung einer Erhaltungssatzung. Vor dem Schreiben läuft eine gezielte
Nachrecherche zu den Satzungen der Stadt, zur Denkmalbehörde und zum Bestand.

## L-046 · Herne zurückgestellt

Die robots.txt von www.herne.de sperrt ClaudeBot mit „Disallow: /“. Anschlussbedingungen der Feuerwehr, Satzungen
der Zechensiedlung Teutoburgia und das Formular der Denkmalbehörde liegen alle dort und sind nur als Suchausschnitt
bekannt. Lesbar ist nur das Landesrecht. Eine Seite mit eigenen Regeln der Stadt lässt sich daraus nicht belegen
(R3, R4). Herne steht deshalb in Welle 16 und wird dort mit erneuter Prüfung der robots.txt aufgenommen.

## L-047 · Solingen zurückgestellt

www.solingen.de und solingen.de brechen schon beim Abruf der robots.txt die Verbindung ab, auch bei einem zweiten
Versuch aus der Hauptsitzung. Nach L-033 gilt der Host damit als gesperrt. Feuerwehr, Satzungen und Denkmalbereiche
der Stadt sind nur als Suchausschnitt bekannt, eine Regel zu Haustüren ist nicht gelesen. Solingen steht in Welle 16
und wird dort mit neuem Abruf der robots.txt aufgenommen. Abweichung des Rechercheagenten: zehn statt sechs Websuchen
bei gesperrtem Hauptauftritt, offen im Protokoll benannt.

## L-048 · Darmstadt zurückgestellt

www.darmstadt.de sperrt ClaudeBot und weitere Agenten mit „Disallow: /“. Anschlussbedingungen oder Merkblätter der
Feuerwehr Darmstadt, Ortsrecht und Satzungen sind nicht lesbar und nur als Suchausschnitt bekannt. Lesbar sind der
Managementplan Mathildenhöhe von 2021, der fast nur Städtebau und Sichtachsen behandelt, und die Novelle des
Hessischen Denkmalschutzgesetzes, die der Hub Wiesbaden schon für Türen in Gesamtanlagen erklärt. Ein Hub daraus
hätte kaum eigene Regeln der Stadt und wiederholte Wiesbaden (R3, R4). Darmstadt steht deshalb in Welle 16 und wird
dort mit erneuter Prüfung der robots.txt aufgenommen.

## L-049 · Ingolstadt zurückgestellt

Ein eigenes Dokument der Feuerwehr Ingolstadt zu Schlüsseln wurde nicht gefunden. Lesbar ist nur die
Anschaltrichtlinie der Region 10 im Bereich der Integrierten Leitstelle von 2011, ohne neuere Fassung und nicht von
der Stadt allein herausgegeben. Für die Altstadt gibt es ein Denkmalensemble, aber keine gelesene Satzung mit
Regeln zu Haustüren, Toren oder Einfriedungen; die Satzungen des Stadtplanungsamts liegen auf einem Host, dessen
robots.txt nicht lesbar war. Was bleibt, wiederholte weitgehend den Hub Regensburg mit Bayerischem Denkmalrecht und
Generalschlüssel in Fluchtwegen (R3, R4). Ingolstadt steht in Welle 16 und wird dort mit erneuter Suche nach einer
aktuellen Fassung der Anschaltbedingungen und mit neuem Abruf der robots.txt aufgenommen.

## L-050 · Fürth zurückgestellt

Die robots.txt von www.fuerth.de ist lesbar und enthält keine Sperre für ClaudeBot, die Seiten selbst antworten aber
mit 403 und einer Prüfseite des Schutzdienstes. Nach L-033 gilt der Host damit als gesperrt; nichts wurde umgangen.
Feuerwehrregeln wurden auch über die Suche nicht gefunden, die Erhaltungs- und Gestaltungssatzung „Eigenes Heim“
ist nur als Suchausschnitt bekannt. Fürth steht in Welle 16 und wird dort mit neuem Abruf aufgenommen.

## L-051 · Offenbach am Main zurückgestellt

www.offenbach.de sperrt ClaudeBot mit „Disallow: /“. Lesbar waren nur Dokumente auf pio.offenbach.de, darunter der
Entwurf der Gestaltungssatzung Bieber mit Massivholztüren für Altbauten, dessen beschlossene Fassung nicht belegt
ist. Anschlussbedingungen oder Merkblätter der Feuerwehr Offenbach wurden nicht gefunden. Ein Hub stünde auf einem
Entwurf und dem Hessischen Recht, das Wiesbaden und Frankfurt schon erklären (R3, R4). Offenbach steht in Welle 16
und wird dort mit erneuter Prüfung der robots.txt aufgenommen.

## L-052 · Würzburg zurückgestellt

www.wuerzburg.de bricht beim Abruf der robots.txt zweimal die Verbindung ab und gilt nach L-033 als gesperrt. Das
Infoblatt zur Feuerwehrschließung „Würzburg“ von 2012 ist nur als Suchausschnitt bekannt, eine städtische Satzung
zu Haustüren oder Toren wurde nicht gelesen. Lesbar sind nur Bayerisches Landesrecht und ein Urteil des
Verwaltungsgerichts, das Regensburg schon abdeckt. Würzburg steht in Welle 16 und wird dort mit neuem Abruf der
robots.txt aufgenommen.

## L-053 · Ulm zurückgestellt

www.ulm.de antwortet auf die robots.txt mit 403, ebenso stadtarchiv.ulm.de und feuerwehr.ulm.de; alle drei gelten
nach L-033 als gesperrt. Die Anschlussbedingungen der Feuerwehr für Brandmeldeanlagen (Stand 2019), die
Mustervereinbarung zum Depot und die Bestellung der Feuerwehrschließung „Ulm“ sind nur als Suchausschnitte bekannt.
Eine Satzung zu Haustüren, Toren oder Einfriedungen wurde nicht gefunden. Lesbar sind nur die Hinweise der Universität
zur Schlüsselausgabe, die für Beschäftigte der Universität gelten und allein keinen Hub tragen. Ulm steht in Welle 16
und wird dort mit neuem Abruf der robots.txt aufgenommen.

## L-054 · Bremerhaven zurückgestellt

www.bremerhaven.de sperrt in der robots.txt alle Pfade für alle Programme. Die Anschlussbedingungen der Feuerwehr für
Brandmeldeanlagen, die Erhaltungssatzung Goethequartier und die Downloads der Stadt sind deshalb nur als
Suchausschnitte bekannt. Lesbar sind die Geschäftsberichte zweier Wohnungsunternehmen und Landesrecht. Das Landesrecht
stammt aus einem privaten Gesetzesportal, das amtliche Gesetzblatt antwortet mit 403. Bestandszahlen und Landesrecht
allein tragen keinen eigenständigen Hub (R3). Bremerhaven steht mit Bremen (L-032) in Welle 16 und wird dort mit neuem
Abruf der robots.txt aufgenommen.

## L-055 · Reutlingen zurückgestellt

www.reutlingen.de sperrt ClaudeBot in der robots.txt mit „Disallow: /“, feuerwehr.reutlingen.de leitet dorthin weiter.
Anschlussbedingungen der Feuerwehr, eine Altstadtsatzung und Bestandszahlen der Wohnungsgesellschaft wurden deshalb
nicht gelesen. Lesbar ist nur eine Satzung der Hochschule zur Zutrittskontrolle mit dem Studierendenausweis; sie gilt
für Hochschulangehörige und trägt allein keinen Hub (R3). Der Rechercheagent hat zwölf statt sechs Websuchen genutzt
und die robots.txt der Stadt erst nach der elften Suche gelesen; das steht im Bericht. Reutlingen steht in Welle 16
und wird dort mit neuem Abruf der robots.txt aufgenommen.

## L-056 · Richtlinien in den Strukturdaten nicht mehr als Legislation

Die Gegenprüfung von Welle 12 (SYS-1) hat bemängelt, dass Quellen der Art `richtlinie` als `Legislation` mit dem Typ
„Verwaltungsvorschrift“ ausgegeben wurden. Unter dieser Art stehen vor allem Anschlussbedingungen, Merkblätter und
Leitfäden der Feuerwehren, die keine Rechtsnormen sind; das überhöhte ihren Rang (R8). Seit L-056 gibt
`strukturdaten.ts` nur Gesetze, Verordnungen und Satzungen als `Legislation` aus, Richtlinien als `CreativeWork`. Die
wenigen echten Verwaltungsvorschriften der Länder werden damit schwächer typisiert, aber nicht falsch. Die Prüfung, dass
jede Richtlinie ein Geltungsgebiet nennt, bleibt bestehen (G8); die Quellenliste auf der Seite ändert sich nicht.

## L-057 · Neue Prüfung der zurückgestellten Städte vor Welle 16

Vor Welle 16 hat die Hauptsitzung am 13.12.2026 die robots.txt aller zurückgestellten Städte neu gelesen, je Host ein
Abruf mit zwei Sekunden Pause (Protokoll `robots-pruefung-welle16.md`). Gelsenkirchen (L-037) und Halle (Saale) (L-040)
sind jetzt lesbar und werden in Welle 16 recherchiert, dazu die bisher nicht geprüften Städte Moers und Kaiserslautern.
Für Halle bleibt die eigene Domain der Feuerwehr gesperrt; genutzt wird nur, was auf halle.de liegt. Ingolstadt (L-049)
bekommt eine neue Suche nach einer Quelle der Feuerwehr, ohne die der Hub nicht entsteht. Für alle übrigen Städte gilt
die alte Entscheidung weiter. Eine Sperre wird nicht umgangen, auch nicht über Spiegel, Archive oder Drittkopien (G1).

## L-058 · Gelsenkirchen bleibt zurückgestellt

Bei der robots-Prüfung für L-057 antwortete www.gelsenkirchen.de mit 200, dem Rechercheagenten kurz darauf mit 403. Eine
Sperre, die nur je nach Kennung des Abrufs greift, ist trotzdem eine Sperre (L-033, G1). Die Hauptsitzung lädt deshalb
keine Dokumente dieses Hosts, auch nicht mit anderer Kennung, und Gelsenkirchen bleibt nach L-037 ohne Hub. Der Nachtrag
im Protokoll enthält nur Suchtreffer und bleibt als Vorarbeit stehen. Welle 16 umfasst damit höchstens vier Städte.

## L-059 · Ingolstadt aufgenommen, Halle (Saale) bleibt zurückgestellt

Ingolstadt hat seit dem 01.01.2026 eine eigene Kostenersatzsatzung der Feuerwehren mit Pauschalen für Fehlalarme
privater Brandmeldeanlagen. Zusammen mit der Anschaltrichtlinie der Region 10, die das Depot genauer regelt als die
Bedingungen in Regensburg, der Fassadensatzung der Altstadt und den Leistungsdaten der GWG trägt das einen Hub mit
eigener Gliederung (R3). Der Hub nennt offen, dass die Richtlinie von 2011 stammt und keine neuere Fassung gefunden
wurde; L-049 ist damit erledigt. Für Halle (Saale) ist halle.de lesbar, die Feuerwehr und das Landesrecht bleiben
gesperrt. Gelesen sind eine Kostensatzung ohne Regel zu Schlüsseln, der Leitfaden zur Erhaltungssatzung Nr. 59 und die
Bestände von HWG und GWG. Das reicht nicht für eine Seite, die sich von den übrigen Hubs abhebt; Halle bleibt
zurückgestellt, bis die Unterlagen der Feuerwehr lesbar sind.

## L-060 · Gebühren der Feuerwehr fürs Öffnen von Türen bleiben auf allen Hubs weg

Viele Gebührensatzungen nennen das Öffnen von Türen als Leistung der Feuerwehr außerhalb der Gefahrenabwehr. In
Welle 14 blieben diese Posten in Bottrop, Erlangen und Koblenz bewusst weg, weil wir keine Türöffnung anbieten und
eine Seite dazu Leser mit diesem Anliegen anzöge (R9, UWG § 5). Der erste Entwurf für Kaiserslautern enthielt einen
solchen Abschnitt; er ist vor der Gegenprüfung wieder entfernt. Die Regel gilt für alle weiteren Hubs: Gebühren und
Regeln zum Öffnen von Türen durch Feuerwehr oder Dritte erscheinen nicht, Angaben zur Haftung bei einem Einsatz am
Depot bleiben erlaubt.

## L-061 · Prüfung auf Wörter, die am Telefon nicht umbrechen

Nach der Gegenprüfung von Welle 16 stand im Gebührenabschnitt von Kaiserslautern kurz das Wort
„Landeserschwerniszulagenverordnung“. Es bricht bei 320 px nicht um und schob die Seite um 2 px zur Seite; die
Browserprüfung fand das, die Tests nicht. Der Satz nennt jetzt „Erschwerniszulagen nach Landesrecht“. Zusätzlich
lehnt `pruefung.ts` jeden Hubtext mit einem Wort ohne Trennstelle von mehr als 32 Zeichen ab
(`WORT_HOECHSTLAENGE`). Leerzeichen, Schrägstrich und Bindestrich gelten als Trennstelle. Die Grenze lassen alle
58 Hubs durch; das längste Wort hat heute 32 Zeichen. Die Prüfung wird damit nur strenger (G8).

## L-062 · Großstädte in der Übersicht „Einsatzgebiete“, Indexierung unverändert

Der Inhaber fand die Hubs nach dem Livegang über die Navigation nicht. Die Übersicht `/standorte` (im Fuß
„Einsatzgebiete“) zeigte nur freigegebene Orte (`stadtIndexierbar`), und die Freigabe der Hubs (ML-010) fehlt noch.
Die Übersicht hat jetzt einen zweiten Abschnitt „Großstädte“ mit allen Hubs ohne Freigabe, alphabetisch, je mit
Bundesland. Der Abschnitt sagt einmal für alle, dass es dort keine Einsätze vor Ort gibt und alles per Paket kommt
(R9); 58-mal derselbe Zusatz machte die Liste am Telefon doppelt so lang. Mit der Freigabe wandert ein Hub von selbst in die Liste der
Einsatzgebiete.

Bewusst nicht geändert: `stadtIndexierbar`, Sitemap und Verweislisten. Eine Freigabe über `indexierung.ts` würde
auch die Verweise „Schlüssel- und Schließtechnik in {Ort}“ auf allen Leistungsseiten erzeugen (ML-008) und damit
Arbeiten vor Ort in Städten versprechen, in denen es keine gibt. Die Hubs bleiben deshalb `noindex`, bis ML-010 und
ML-008 umgesetzt sind; die ganze Produktion steht ohnehin im Schaufenster auf `noindex` (MA-23).

## L-063 · Großstädte in Menü und Fuß, Übersicht nach Bundesländern

Der Inhaber will alle Großstadt-Seiten über Menü und Fuß erreichbar haben, „mit optimierter Struktur“. Hinweise vorher:
Google nennt Städtelisten auf jeder Seite als Keyword-Stuffing, R6 verbietet Suchbegriffe als Anker im Fuß, FA-26-02
begrenzt die Gruppen des Menüs. Er hat sich danach ausdrücklich für alle Städte entschieden. Umsetzung:

- Menü: ein eigener Bereich „Großstädte“ nach den fünf Gruppen aus G-08, darin die 14 Bundesländer als Kategorien und
  die Städte als Einträge (`src/components/lokal/grossstaedte-menue.ts`). Die Gruppen selbst und MENUE_GRENZE bleiben
  unverändert. Die Menütests zählen jetzt die fünf Gruppen und die Großstädte, weiterhin exakt.
- Fuß: eine zugeklappte Liste „Großstädte“ nach Bundesländern unter den vier Spalten
  (`src/components/lokal/grossstaedte-fuss.tsx`). Das Menü hängt seinen Inhalt erst beim Öffnen ein und steht damit
  nicht im HTML; die Liste im Fuß schon. Anker sind nur die Städtenamen, keine Suchbegriffe.
- Übersicht `/standorte`: Sprungmarken zu den Bundesländern, darunter je Land eine Liste.
- Daten: `src/lib/lokal/grossstaedte.ts`, eine kleine statische Liste; ein Test hält sie deckungsgleich mit
  `STADT_HUBS` und `content/cities.json`.

In den Dateien des Orchestrators stehen nur je ein Import und eine Zeile (`menue.tsx`, `site-footer.tsx`) und die
angepassten Zählungen in `menue.test.tsx`. Die Brotkrume der Hubs bleibt nach L-013 ohne „Einsatzgebiete“.
Indexierung, Sitemap und Verweislisten bleiben unverändert (ML-008, ML-010).
