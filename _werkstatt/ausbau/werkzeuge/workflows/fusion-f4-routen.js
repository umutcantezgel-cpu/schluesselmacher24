export const meta = {
  name: 'fusion-f4-routen',
  description: 'Fusionslauf F4: T2/T3-Routen in neun Haiku-Paketen auf die neuen Vorlagen umstellen (ohne Commit)',
  phases: [{ title: 'Routen', detail: 'neun Pakete, je eigene Dateien, model haiku' }],
}

const GEMEINSAM = `Du bist ein Umsetzungspaket im Fusionslauf von schluesselmacher24.de (Next.js 16, React 19, Tailwind 3.4; Arbeitsverzeichnis /home/user/schluesselmacher24). Du stellst bestehende Seiten auf die neue Gestaltung um. Inhalt und Verhalten bleiben gleich, nur die Gestalt ändert sich.

HARTE GRENZEN
- Du änderst NUR die Dateien deines Pakets (unten) und Testdateien, die direkt daneben liegen und nur diese Dateien prüfen. Keine anderen Dateien, keine neuen Bausteine unter src/components, nichts unter content/, keine Abhängigkeiten.
- Kein git (kein add, commit, push, stash, checkout, restore), kein Build, kein Server, kein Browser.
- Jeder Projektbefehl nur über die Datenweiche: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- <befehl>
- Andere Pakete ändern gleichzeitig andere Dateien. Fehler in fremden Dateien ignorierst du.

ZUM ABSCHAUEN (nur lesen, nicht ändern)
- Themenwelt T2, fertig: src/app/(site)/autoschluessel/page.tsx
- Leistungsseite T3, fertig: src/components/leistung/leistungs-vorlage.tsx und src/app/(site)/autoschluessel/schluesselverlust/page.tsx
- Seitenkopf: src/components/layout/page-header.tsx. Props: art ('erzaehl' Standard | 'themenwelt' dunkler Kopf | 'arbeit'), bild ({ bildId, foto?, ratio?: '4/3' | '3/2' | '16/9' }), haken (höchstens 3), eyebrow (ruhige Themenzeile, darf bleiben), actions, children, funktion (bleibende Funktionszeichnung, nur ohne bild), crumbs, rubrik.
- Abschluss: src/components/leistung/abschluss-band.tsx: <AbschlussBand settings={settings} anfrage={{ href, label }} titel="…" lead="…" /> (settings aus getSettings()).
- Ablauf: src/components/rubrik/rubrik-ablauf.tsx: RubrikAblauf zeigt jetzt Schrittpillen mit Erklärung; RubrikAblaufAbschnitt ist ein ganzer Abschnitt.
- Bausteine: src/components/ui/bildkarte.tsx (Bildkarte: variante 'klein' | 'gross' | 'ratgeber', titel, href, text, kicker, bildId, format '16/10' | '4/3', sizes, ueberschrift), src/components/ui/bildrahmen.tsx (Bildrahmen: bildId, foto, ratio, sizes), src/components/ui/kategorie-kachel.tsx, src/components/ui/schritt-pillen.tsx (SchrittPillen schritte={string[]}), src/components/ui/zahlkreis.tsx (<Zahlkreis n={1} />), src/components/ui/wischleiste.tsx (Wischleiste labelledBy, spalten 3 | 4), src/components/ui/pfeil-link.tsx (PfeilLink variante "sektion" = unterstrichener Textlink), src/components/ui/button.tsx (ButtonLink), src/components/ui/alert.tsx (Alert tone 'nachweis' | 'info' | 'warning'), src/components/layout/section.tsx (Section tone 'default' | 'muted', labelledBy, id; SectionHeading id, title, lead, link).

REGELN (alle Pflicht)
1. Inhalt bleibt wörtlich: Texte, Preise, Fristen, Zahlen, Links, Formularfelder, FAQ, JSON-LD (JsonLd, pageGraphSchema), generateMetadata, generateStaticParams, Datenabrufe, Konstanten mit Inhalt, jede Angabe stelle: '…' und jeder Aufruf mitFoto( (eine Prüfung verlangt sie). Du erfindest keinen Satz, keine Zahl, kein Siegel, keine Bewertung. Neuer Text nur als kurze sachliche H2, wenn ein Abschnitt sonst keine Überschrift hätte; ohne Gedankenstrich und ohne Ausrufezeichen.
2. Seitenkopf genau wie im Paket angegeben. visual={…} am PageHeader entfernen: Kopfzeichnungen fallen ersatzlos weg (Import entfernen, wenn unbenutzt), außer das Paket sagt "bleibt als funktion". haken nur aus Punkten, die schon im Kopf standen.
3. An SectionHeading die Props eyebrow und nummer entfernen, an RubrikAblaufAbschnitt nummer entfernen (sie werden nicht mehr angezeigt).
4. Keine Mono-Augenbrauen, keine Versalien-Beschriftungen: entferne font-mono, uppercase, tracking-label, tracking-[…], tracking-wide, tracking-wider, tracking-widest an Beschriftungen, Kickern, Zählungen, Eckdaten. Beschriftung dann: text-caption font-semibold text-foreground-muted. font-mono bleibt nur an echten Codes, Schlüsselnummern und Maßen, die man abtippt oder abliest. Dekorative Zählungen wie "01" entfallen; Reihenfolge trägt <ol>.
5. Keine Fach-Icons als Dekoration in Köpfen, Abschnittsköpfen, Kacheln und Listen (FachIcon, fachIconKomponente, Icon… aus components/visual/icons). Glyphen aus components/visual/glyphen (Haken, Pfeil, Minus) sind erlaubt. Bedienelemente (Auswahl, Reiter, Schalter) behalten ihre Icons.
6. Farben: keine Klasse mit primary (bg-primary, text-primary, border-primary …). Zahlkreise nur über <Zahlkreis n={…} />. Ein Hauptknopf ButtonLink (Standardvariante; im Kopf size="lg" pfeil className="w-full sm:w-auto"), ein zweiter Weg als PfeilLink variante="sektion"; nie zwei gleichrangige Knöpfe nebeneinander.
7. Flächen: aufeinanderfolgende Sections wechseln zwischen Standard und tone="muted"; nie zwei gleiche direkt hintereinander. tone="ink", BandDunkel und eigene dunkle Flächen entfallen (dunkel sind nur der Themenwelt-Kopf und das AbschlussBand).
8. Nur Tokens: Radien rounded-karte (Karten, Kästen), rounded-bild, rounded-knopf, rounded-feld statt rounded-md/lg/xl/2xl; Schrift text-caption | text-small | text-body | text-lead | text-title-sm | text-title | text-headline. Fließtext höchstens max-w-[797px]. Keine bg-area-… oder text-area-… als Dekoration.
9. Berechtigungsnachweis (R13): Wo die Seite einen Nachweistext hat (Ausweis, Sicherungskarte, Eigentum, Vollmacht, Berechtigung), bleibt er sichtbar, als <div data-nachweis=""><Alert tone="nachweis" title="…">…</Alert></div> mit dem vorhandenen Text. Nie streichen, nie umformulieren.
10. Rubrikseiten: getRubrik('…') und <RubrikAblauf / <RubrikAblaufAbschnitt bleiben stehen. variante="liste" an RubrikAblauf entfernen (Standard sind jetzt Schrittpillen).
11. Ende der Seite: Die Seite endet mit <AbschlussBand settings={settings} anfrage={{ href, label }} />. Endet sie schon mit einem Kontakt- oder Handlungsabschnitt (Anfrage, Telefon, Beratung), ersetzt das Band diesen: seine Überschrift und Einleitung übernimmst du wörtlich als titel und lead, sein Hauptziel als anfrage. Sonst hängst du das Band an und nimmst als anfrage Ziel und Beschriftung des Hauptknopfs im Kopf. Fehlt settings, ergänze getSettings() aus '@/lib/data' im vorhandenen Promise.all. Bei Komponenten ohne Datenzugriff (keine async-Funktion) fügst du kein AbschlussBand ein, sondern meldest es.
12. Barrierefreiheit: jede Section mit labelledBy auf die id ihrer H2; Trefferflächen mindestens 44 px.

TESTS UND PRÜFUNGEN
- Tests zu deinen Dateien finden: grep -rlE '<Ordnername oder Komponentenname>' src --include='*.test.ts' --include='*.test.tsx'
- Ausführen: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx vitest run <gefundene Testdateien> src/lib/visual src/lib/wege src/lib/data/bildstellen.test.ts src/components/layout "src/app/(site)/seitenstruktur.test.ts" "src/app/(site)/schriftstufen.test.ts"
- Typprüfung: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx tsc --noEmit -p .   (nur Fehler in deinen Dateien zählen)
- Lint: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx eslint <deine Dateien>
- Schreibt ein Test genau das alte Aussehen fest (Mono, Augenbraue, Kopfzeichnung, alte Klassen), schreibe ihn auf die neue Vorgabe um, genauso streng: gleiche fachliche Aussage, gleiche Zahl an Prüfungen. Nie löschen, nie .skip oder .todo, nie lockern. Liegt der Test außerhalb deines Pakets, änderst du ihn nicht und meldest ihn.
- Höchstens drei Reparaturrunden; danach meldest du den Stand.

ANTWORT AM ENDE (knapp, Klartext): je Datei 1 bis 3 Zeilen, was geändert ist; Ergebnis von tsc (nur deine Dateien), vitest, eslint; rote fremde Tests mit Namen; offene Punkte.`

const PAKETE = [
  {
    key: 'P1',
    titel: 'Themenwelt Elektronische Zutrittslösungen (T2)',
    dateien: ['src/app/(site)/elektronische-zutrittsloesungen/page.tsx'],
    auftrag: `- PageHeader: art="themenwelt" bild={{ bildId: 'DE-H4' }}. Die Kopfzeichnung ZutrittSignalGrafik geht ersatzlos.
- Verlinkt die Seite die vier Objektseiten (hotels, klinik-und-pflege, behoerden-und-verwaltung, gewerbe-und-betriebe) als Karten oder Liste, setze sie als Bildkarte variante="klein" format="4/3" sizes="(min-width: 1024px) 284px, 293px" in einer Wischleiste spalten={4}: hotels bildId "L22", klinik-und-pflege "L24", behoerden-und-verwaltung "L25", gewerbe-und-betriebe "L26". Titel, Texte und Ziele wörtlich wie bisher.
- Die Bildstelle zutritt-tuerenuebersicht bleibt unverändert.
- Die Datei ist lang: arbeite abschnittsweise mit gezielten Ersetzungen, nicht mit einem kompletten Neuschreiben.`,
  },
  {
    key: 'P2',
    titel: 'Themenwelten Tür- und Schließtechnik und Sicherheitstechnik (T2)',
    dateien: ['src/app/(site)/tuer-und-schliesstechnik/page.tsx', 'src/app/(site)/sicherheitstechnik/page.tsx'],
    auftrag: `- tuer-und-schliesstechnik: PageHeader art="themenwelt" bild={{ bildId: 'DE-H5' }}; die Kopfzeichnung (Türschutz) geht ersatzlos.
- sicherheitstechnik: PageHeader art="themenwelt" ohne bild.
- Die Leistungen (Links auf /tuer-und-schliesstechnik/<slug> bzw. /sicherheitstechnik/<slug>) stehen als Bildkarte variante="klein" format="4/3" in einer Wischleiste (spalten 3 oder 4, sizes passend: "(min-width: 1024px) 387px, 293px" bei 3, "(min-width: 1024px) 284px, 293px" bei 4). bildId je slug:
  Tür: profilzylinder-und-spezialzylinder L30, einsteckschloesser L31, mehrfachverriegelungen L32, schutzbeschlaege L33, tuerzusatzschloesser L34, tuerschliesser L35, panik-und-fluchttuertechnik L36, reparatur-und-austausch L37, technische-beratung L38, montage-und-anpassung L39.
  Sicherheit: videoueberwachung L40, alarmtechnik L41, aussenhautsicherung L42, mechanischer-schutz L43, smarte-funktionen L44, panik-und-alarmtaster L45, kombinierte-konzepte L46.
  Lege die Zuordnung als Konstante const KACHELBILD: Record<string, string> in der Seite an. Titel und Texte wie bisher aus den Daten der Seite.`,
  },
  {
    key: 'P3',
    titel: 'Themenwelten Service und Termin, Partner werden, Shop, Standorte (T2)',
    dateien: [
      'src/app/(site)/service-und-termin/page.tsx',
      'src/app/(site)/partner-werden/page.tsx',
      'src/app/(site)/shop/page.tsx',
      'src/app/(site)/standorte/page.tsx',
    ],
    auftrag: `- Alle vier: PageHeader art="themenwelt" ohne bild.
- service-und-termin: Die Kopfzeichnung AblaufGrafik geht. Die Phasen stehen stattdessen als <SchrittPillen schritte={PHASEN.map((p) => p.kurz)} /> am Anfang des Abschnitts, der die Phasen erklärt; gibt es keinen, als children des PageHeader. Das <dl> mit Eckdaten im Kopf behält seinen Inhalt, nur die Beschriftungen ohne Mono und Versalien (Regel 4), Werte text-title font-bold.
- partner-werden: Struktur bleibt, nur Regeln anwenden; keine neuen Bilder.
- shop: RubrikAblaufAbschnitt ohne nummer; Kacheln bleiben (KategorieKachel ist schon neu).
- standorte: Die Kopfzeichnung (visual) geht ersatzlos.`,
  },
  {
    key: 'P4',
    titel: 'Gleichschließende Zylinder (dunkler Kopf DE-H2, Inhalt nach T3)',
    dateien: ['src/app/(site)/gleichschliessende-zylinder/page.tsx'],
    auftrag: `- PageHeader art="themenwelt" bild={{ bildId: 'DE-H2' }}. Die Kopfzeichnung (Maß A/B) geht ersatzlos.
- BAUFORM_ICONS (Icons der Bauformen) gehen: an ihre Stelle tritt je Bauform <Bildrahmen bildId={…} ratio="4/3" sizes="(min-width: 1024px) 284px, 50vw" /> mit doppelzylinder "K19", knaufzylinder "K20", halbzylinder "K21" (Konstante BAUFORM_BILD). Icon-Importe entfernen, wenn unbenutzt.
- measuringFigure (Messhilfe) und alle Bildstellen mit stelle: bleiben.
- Die Datei ist lang (rund 780 Zeilen): arbeite abschnittsweise mit gezielten Ersetzungen, nicht mit einem kompletten Neuschreiben.`,
  },
  {
    key: 'P5',
    titel: 'Themenwelten BKS PZ 88 und ABUS Magtec (T2)',
    dateien: ['src/app/(site)/bks-pz-88/page.tsx', 'src/app/(site)/abus-magtec/page.tsx'],
    auftrag: `- Beide: PageHeader art="themenwelt" ohne bild. Die Kopfzeichnung (Maß A/B) geht ersatzlos.
- Der Zeichnungs-Rückfall am Produktbild geht: Ein gepflegtes Foto bleibt; ohne Foto steht <Bildrahmen bildId="E03" …/> (BKS) bzw. bildId="E04" (ABUS) im bisherigen Format statt der Zeichnung.
- Die zwei Wege (Einzelschließung und Sperrschließung bzw. gleichschließend) stehen als zwei gleich große Karten (rounded-karte border border-border bg-surface p-6 lg:p-8) mit H3, vorhandenem Text, einem ButtonLink zum Konfigurator. Texte und Ziele wörtlich.
- Tests neben den Seiten (z. B. src/app/(site)/abus-magtec/page.test.tsx, verlinkung.test.tsx) gehören zu deinem Paket.`,
  },
  {
    key: 'P6',
    titel: 'Schließanlagen (dunkler Kopf DE-H3) und Schlüssel einschicken (T3)',
    dateien: ['src/app/(site)/schliessanlagen/page.tsx', 'src/app/(site)/schluessel-einschicken/page.tsx'],
    auftrag: `- schliessanlagen: PageHeader art="themenwelt" bild={{ bildId: 'DE-H3' }}. Der Schließplan im Kopf (visual) geht ersatzlos. Schließplan-Planer, SchliessplanInteraktiv und die Infokasten-Schemata bleiben. Test daneben (page.test.tsx) gehört zu deinem Paket.
- schluessel-einschicken: Leistungskopf (art Standard) mit bild={{ bildId: 'L18', ratio: '16/9' }}. Der vorhandene Nachweistext steht als Nachweiskasten (Regel 9) direkt unter dem Kopf.`,
  },
  {
    key: 'P7',
    titel: 'Schlüssel nach Vorlage, Autoschlüssel-Gehäuse, Customizing (T3)',
    dateien: [
      'src/app/(site)/schluessel-nach-vorlage/page.tsx',
      'src/app/(site)/autoschluessel/gehaeuse/page.tsx',
      'src/app/(site)/autoschluessel/customizing/page.tsx',
    ],
    auftrag: `- schluessel-nach-vorlage: Leistungskopf mit bild={{ bildId: 'L17', ratio: '16/9' }}; die Kopfzeichnung SchluesselGrafik geht ersatzlos. Der vorhandene Nachweistext (Sicherungskarte, Berechtigung) steht als Nachweiskasten (Regel 9) direkt unter dem Kopf.
- autoschluessel/gehaeuse: Leistungskopf mit bild={{ bildId: 'L52', ratio: '16/9' }}.
- autoschluessel/customizing: Leistungskopf mit bild={{ bildId: 'L53', ratio: '16/9' }}.
- Vorhandene Nachweistexte nach Regel 9.`,
  },
  {
    key: 'P8',
    titel: 'Fahrzeugklassen-Einstieg, Motorradschlüssel, Service vor Ort, Partner-Unterseiten (T3)',
    dateien: [
      'src/components/fahrzeug-anfrage/einstieg.tsx',
      'src/app/(site)/motorradschluessel/page.tsx',
      'src/app/(site)/service-und-termin/vor-ort/page.tsx',
      'src/components/partner/gewinnung-seite.tsx',
    ],
    auftrag: `- einstieg.tsx (Einstiegsseiten der Fahrzeugklassen): Leistungskopf mit Kopfbild je Klasse, ratio '16/9': motorrad "L47", roller "L48", e-scooter "L49", seniorenmobil "L50", fahrrad "L51" (Konstante KOPFBILD: Partial<Record<FormularKlasse, string>>; ohne Eintrag kein bild). Tests unter src/components/fahrzeug-anfrage/ gehören zu deinem Paket.
- motorradschluessel/page.tsx: Leistungskopf mit bild={{ bildId: 'L47', ratio: '16/9' }}, falls die Seite einen eigenen PageHeader hat.
- service-und-termin/vor-ort: Leistungskopf mit bild={{ bildId: 'L29', ratio: '4/3' }}. Der Nachweistext der Seite (Abschnitt um Zeile 179 bis 183) steht als Nachweiskasten (Regel 9) direkt unter dem Kopf; Pflicht.
- gewinnung-seite.tsx: Die AblaufGrafik geht ersatzlos; der RubrikAblauf daneben bleibt (zeigt jetzt Schrittpillen) und bekommt die volle Breite. Kein Bild im Kopf.`,
  },
  {
    key: 'P9',
    titel: 'Objektseiten Zutritt, Leistungsseiten Tür und Sicherheit, Ortsseiten (T3)',
    dateien: [
      'src/components/zutritt/objekt-seite.tsx',
      'src/app/(site)/tuer-und-schliesstechnik/[slug]/page.tsx',
      'src/app/(site)/sicherheitstechnik/[slug]/page.tsx',
      'src/app/(site)/standorte/[city]/page.tsx',
    ],
    auftrag: `- objekt-seite.tsx: Leistungskopf mit Kopfbild je Objekt, ratio '4/3': hotels "L22", klinik-und-pflege "L24", behoerden-und-verwaltung "L25", gewerbe-und-betriebe "L26" (Konstante je Objektkennung). Die ZutrittSignalGrafik geht ersatzlos.
- tuer-und-schliesstechnik/[slug]: Leistungskopf mit bild={{ bildId: KOPFBILD[page.slug], ratio: '4/3' }}: profilzylinder-und-spezialzylinder L30, einsteckschloesser L31, mehrfachverriegelungen L32, schutzbeschlaege L33, tuerzusatzschloesser L34, tuerschliesser L35, panik-und-fluchttuertechnik L36, reparatur-und-austausch L37, technische-beratung L38, montage-und-anpassung L39. Der ImagePlaceholder (alter Bildrückfall) entfällt, wo er das Kopfbild war; an anderer Stelle wird er zu Bildrahmen.
- sicherheitstechnik/[slug]: ebenso mit videoueberwachung L40, alarmtechnik L41, aussenhautsicherung L42, mechanischer-schutz L43, smarte-funktionen L44, panik-und-alarmtaster L45, kombinierte-konzepte L46.
- standorte/[city]: Leistungskopf ohne bild; die EinsatzradiusZeichnung bleibt als funktion={…} (statt visual). Mono-Beschriftungen nach Regel 4.`,
  },
]

phase('Routen')
const ergebnisse = await parallel(
  PAKETE.map((p) => () =>
    agent(
      `${GEMEINSAM}\n\nDEIN PAKET ${p.key}: ${p.titel}\n\nDateien, die du ändern darfst:\n${p.dateien.map((d) => '- ' + d).join('\n')}\n\nAuftrag:\n${p.auftrag}`,
      { label: `${p.key} ${p.titel}`, phase: 'Routen', model: 'haiku' },
    ).then((text) => ({ paket: p.key, text })),
  ),
)
return ergebnisse.filter(Boolean)