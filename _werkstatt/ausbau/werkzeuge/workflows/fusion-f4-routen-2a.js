export const meta = {
  name: 'fusion-f4-routen-2a',
  description: 'Fusionslauf F4: T4/T5-Reste, Konfiguratoren T6 und Warenkorb/Kasse T7 in Haiku-Paketen umstellen (ohne Commit)',
  phases: [{ title: 'Routen', detail: 'neun Pakete, je eigene Dateien, model haiku' }],
}

const GEMEINSAM = `Du bist ein Umsetzungspaket im Fusionslauf von schluesselmacher24.de (Next.js 16, React 19, Tailwind 3.4; Arbeitsverzeichnis /home/user/schluesselmacher24). Du stellst bestehende Seiten auf die neue Gestaltung um. Inhalt und Verhalten bleiben gleich, nur die Gestalt ändert sich.

HARTE GRENZEN
- Du änderst NUR die Dateien deines Pakets (unten) und Testdateien, die direkt daneben liegen und nur diese Dateien prüfen. Keine anderen Dateien, keine neuen Bausteine unter src/components, nichts unter content/, keine Abhängigkeiten.
- Besonders tabu (gemeinsam genutzt, gehören dem Orchestrator): alles unter src/components/ui, src/components/forms, src/components/layout, src/components/flow, src/components/weg, src/components/recht, src/lib.
- Kein git (kein add, commit, push, stash, checkout, restore), kein Build, kein Server, kein Browser.
- Jeder Projektbefehl nur über die Datenweiche: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- <befehl>
- Andere Pakete ändern gleichzeitig andere Dateien. Fehler in fremden Dateien ignorierst du.

SCHON NEU (nur lesen, nicht ändern)
- Ablaufrahmen src/components/flow/flow-shell.tsx: Schrittpillen, klebende Seite (raster="seite") für die Zusammenfassung rechts, feste Leiste unten am Telefon. Nichts daran nachbauen.
- Karte src/components/ui/card.tsx: Card ist jetzt eine ruhige hellgraue Fläche (rounded-karte bg-surface-muted, ohne Rand). Card darf bleiben.
- Zusammenfassung src/components/layout/summary-list.tsx: SummaryList ist neu gestaltet. Bleibt.
- Auswahlkarte src/components/forms/option-card.tsx, Felder src/components/forms/field.tsx und controls.tsx (48 px hoch).
- Fertige Beispiele: Produktliste src/app/(site)/artikel/page.tsx mit src/app/(site)/artikel/artikel-ansicht.tsx (WeiterLinks, ArtikelLeer), Produktkarte src/components/shop/produkt-karte.tsx, Artikelseite src/app/(site)/artikel/[slug]/page.tsx und artikel-kauf.tsx (Optionsbox rounded-karte bg-surface-muted p-5 sm:p-6, Preis Plex tabular-nums), Leistungsseite src/app/(site)/autoschluessel/schluesselverlust/page.tsx.
- Seitenkopf src/components/layout/page-header.tsx: art ('erzaehl' Standard | 'themenwelt' | 'arbeit' kompakt ohne Bild für Abläufe, Warenkorb, Kasse), bild ({ bildId?, foto?, ratio?: '4/3' | '3/2' | '16/9' }), haken, eyebrow (ruhige Themenzeile, darf bleiben), actions, children, funktion, crumbs.
- Bausteine: Bildrahmen src/components/ui/bildrahmen.tsx (bildId, foto, ratio '16/10' | '4/3' | '3/2' | '16/9' | '1/1', sizes, einpassen 'cover' | 'contain'), PfeilLink src/components/ui/pfeil-link.tsx (variante "sektion"), ButtonLink/Button src/components/ui/button.tsx, Alert src/components/ui/alert.tsx (tone 'info' | 'warning' | 'nachweis'), Section/SectionHeading src/components/layout/section.tsx, KategorieKachel src/components/ui/kategorie-kachel.tsx, Bildkarte src/components/ui/bildkarte.tsx, Zahlkreis src/components/ui/zahlkreis.tsx.

REGELN (alle Pflicht)
1. Inhalt bleibt wörtlich: Texte, Preise, Beträge, Fristen, Zahlen, Links, Formularfelder, FAQ, JSON-LD, generateMetadata, generateStaticParams, Datenabrufe, Konstanten mit Inhalt, jede Angabe stelle: '…' und jeder Aufruf mitFoto( (eine Prüfung verlangt sie). Du erfindest keinen Satz, keine Zahl, kein Siegel, keine Bewertung.
2. Verhalten bleibt gleich (Pflicht bei Konfigurator, Warenkorb, Kasse, Bestellung, Anfrage): keine Änderung an State, Hooks, Handlern, Berechnungen, Validierung, Feldnamen, Schrittfolge, Server-Aufrufen, PDF, ids, aria-Attributen, data-Attributen, Fokuslogik, Bedingungen. Du änderst nur className-Werte, entfernst rein dekorative Elemente (Icons, Zählungen "01") und ersetzt Gestaltungs-Bausteine wie unten beschrieben.
3. Keine neuen sichtbaren Beträge und keine wegfallenden: Ein Preis-Schnappschuss-Test zählt die Beträge auf Konfigurator und Warenkorb.
4. Beträge und Preise: Plex mit tabular-nums (font-semibold oder font-bold), NIE font-mono. Summen text-title font-bold tabular-nums.
5. Keine Mono-Augenbrauen, keine Versalien: entferne font-mono, uppercase, tracking-label, tracking-[…], tracking-wide(r/st) an Beschriftungen, Kickern, Zählungen, Eckdaten, Tabellenköpfen. Beschriftung dann: text-caption font-semibold text-foreground-muted; Gruppenüberschrift in Kästen: text-small font-semibold text-foreground. font-mono bleibt nur an echten Codes (Schließungscode, Schlüsselnummer, Artikelnummer, Bestellnummer, Sendungsnummer) und an Maßen in Maßfeldern und Maßtabellen.
6. An SectionHeading die Props eyebrow und nummer entfernen; Klassen-Überschreibungen wie className="[&_h2]:…" entfernen. Dekorative Zählungen wie "01" entfallen; Reihenfolge trägt <ol>.
7. Keine Fach-Icons als Dekoration (Icon… aus components/visual/icons, FachIcon, BereichIcon) in Köpfen, Abschnittsköpfen, Kacheln, Listen. Glyphen aus components/visual/glyphen (Haken, Pfeil, Info) sind erlaubt. Bedienelemente behalten ihre Icons.
8. Farben: keine Klasse mit primary (bg-primary, text-primary, border-primary …); eine Prüfung (src/lib/visual/farbrollen.test.ts) verbietet sie außerhalb von Button und Zahlkreis. Auswahl und Links tragen accent. Zahlkreise nur über <Zahlkreis n={…} />.
9. Kästen und Flächen: Zusammenfassungen, Hinweis- und Erklärkästen als rounded-karte bg-surface-muted p-5 sm:p-6 (ohne Rand); Listen darin divide-y divide-border. rounded-md/lg/xl/2xl werden rounded-karte (Kästen, Karten), rounded-feld (Eingaben, kleine Auswahlflächen) oder rounded-bild (Bilder). Ein Rand (border border-border bg-surface) nur, wenn der Kasten auf einer hellgrauen Fläche steht. shadow-… entfällt. Keine bg-area-… oder text-area-… als Dekoration. tone="ink" und eigene dunkle Flächen entfallen.
10. Schrift nur aus Tokens: text-caption | text-small | text-body | text-lead | text-title-sm | text-title | text-headline | text-seitentitel; text-h2/text-h3/text-h4 werden text-title bzw. text-title-sm. Fließtext höchstens max-w-[797px].
11. Bilder: ImagePlaceholder, ImageSlot, KopfBildstelle, BildFlaeche und Zeichnungs-Rückfälle werden Bildrahmen. Ein Bildstellen-Slot aus mitFoto(…) bleibt als Aufruf stehen (Prüfung!) und liefert das Foto: <Bildrahmen foto={slot.bild} ratio="4/3" sizes="…" />. Im Seitenkopf statt visual={<KopfBildstelle slot={x} …/>} jetzt bild={{ foto: x.bild, ratio: '4/3' }} (oder das im Paket genannte Format). visual={…} am PageHeader entfällt immer.
12. Berechtigungsnachweis (R13): Wo die Seite einen Nachweistext hat (Ausweis, Fahrzeugschein, Sicherungskarte, Eigentum, Vollmacht, Berechtigung), bleibt er sichtbar und wörtlich; als Kasten <Alert tone="nachweis" title="…">, wenn er bisher ein eigener Kasten war. Nie streichen.
13. Barrierefreiheit: Section mit labelledBy auf die id ihrer H2; Trefferflächen mindestens 44 px (min-h-touch); Kontraste wie bisher.

TESTS UND PRÜFUNGEN
- Tests zu deinen Dateien finden: grep -rlE '<Ordnername oder Komponentenname>' src --include='*.test.ts' --include='*.test.tsx'
- Ausführen: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx vitest run <gefundene Testdateien> src/lib/visual src/lib/data/bildstellen.test.ts src/lib/preis-schnappschuss-darstellung.test.tsx "src/app/(site)/seitenstruktur.test.ts" "src/app/(site)/schriftstufen.test.ts"
- Typprüfung: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx tsc --noEmit -p .   (nur Fehler in deinen Dateien zählen)
- Lint: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx eslint <deine Dateien>
- Schreibt ein Test genau das alte Aussehen fest (Mono, Versalien, Augenbraue, alte Klassen, Kopfzeichnung), schreibe ihn auf die neue Vorgabe um, genauso streng: gleiche fachliche Aussage, gleiche Zahl an Prüfungen. Nie löschen, nie .skip oder .todo, nie lockern. Liegt der Test außerhalb deines Pakets, änderst du ihn nicht und meldest ihn.
- Höchstens drei Reparaturrunden; danach meldest du den Stand.
- Große Dateien (über 500 Zeilen): arbeite abschnittsweise mit gezielten Ersetzungen, nie mit einem kompletten Neuschreiben.

ANTWORT AM ENDE (knapp, Klartext): je Datei 1 bis 3 Zeilen, was geändert ist; Ergebnis von tsc (nur deine Dateien), vitest, eslint; rote fremde Tests mit Namen; offene Punkte.`

const PAKETE = [
  {
    key: 'A1',
    titel: 'Code-Listen: Schlüssel nach Code, Hersteller, Kategorie (T4)',
    dateien: [
      'src/app/(site)/schluessel-nach-code/page.tsx',
      'src/app/(site)/schluessel-nach-code/hersteller/[hersteller]/page.tsx',
      'src/app/(site)/schluessel-nach-code/kategorie/[kategorie]/page.tsx',
      'src/app/(site)/schluessel-nach-code/shop-liste.tsx',
    ],
    auftrag: `- Übersicht /schluessel-nach-code: PageHeader (art Standard) mit bild={{ bildId: 'L16', ratio: '16/9' }}. visual={<CodeFundstelleGrafik …/>} geht ersatzlos (Import entfernen). Der Hinweis zum Originalschlüssel als children bleibt.
- Der Abschnitt mit den weiterführenden Zielen (WeiterIcon mit IconSchluesselNachVorlage, IconSicherungskarte, IconGleichschliessendeZylinder, IconVersandPaket, BereichIcon) wird eine Liste ohne Icons: import { WeiterLinks } from '../artikel/artikel-ansicht' (Props links: { href, label, description? }[]) mit denselben Zielen, Beschriftungen und Beschreibungen. Die Funktion WeiterIcon entfällt.
- Hersteller- und Kategorieseite: PageHeader (art Standard) ohne bild; nummer und eyebrow an SectionHeading weg.
- shop-liste.tsx: nur Regeln 4, 5, 9, 10 anwenden; Card bleibt.
- Tests neben den Seiten (z. B. src/app/(site)/schluessel-nach-code/page.test.tsx) prüfen Texte wie "Nach Code bestellen", "Vom Code zur Anfrage", "Schlüssel finden"; diese Texte müssen bleiben.`,
  },
  {
    key: 'A2',
    titel: 'Markenseiten Autoschlüssel und Gehäuse-Teile (T4)',
    dateien: [
      'src/app/(site)/autoschluessel/marken/page.tsx',
      'src/app/(site)/autoschluessel/marken/[make]/page.tsx',
      'src/app/(site)/autoschluessel/gehaeuse/teile/page.tsx',
    ],
    auftrag: `- marken: PageHeader (art Standard) ohne bild. Die ImagePlaceholder-Bildstelle (stelle: 'autoschluessel-marken') wird <Bildrahmen foto={…bild} ratio="4/3" sizes="(min-width: 1024px) 503px, 100vw" />; der mitFoto-Aufruf mit stelle bleibt.
- marken/[make]: PageHeader (art Standard) ohne bild; eyebrow darf bleiben. ImagePlaceholder mit make.image wird <Bildrahmen foto={make.image?.bild} ratio="4/3" … />. Keine Herstellerlogos (R12).
- gehaeuse/teile: nummer und eyebrow an SectionHeading weg; Card bleibt (ist schon ruhig); Card interaktiv bleibt.
- Die Bausteine unter src/components/autoschluessel (key-kinds, vehicle-facts, fahrzeug-ziel) änderst du nicht.`,
  },
  {
    key: 'A3',
    titel: 'Modellseite Autoschlüssel (T5)',
    dateien: [
      'src/app/(site)/autoschluessel/marken/[make]/[model]/page.tsx',
      'src/components/autoschluessel/schluesselarten-reihe.tsx',
    ],
    auftrag: `- Seitenkopf: PageHeader (art Standard). Die Kopf-Bildstelle (KopfBildstelle im visual) wird bild={{ foto: <slot>.bild, ratio: '4/3' }}; der mitFoto-Aufruf mit stelle bleibt; Import KopfBildstelle entfernen.
- ImageSlot-Stellen im Inhalt werden Bildrahmen (Regel 11).
- Alle eyebrow und nummer an SectionHeading weg (Regel 6), Mono-Beschriftungen nach Regel 5, Preise nach Regel 4.
- schluesselarten-reihe.tsx: nur Regeln 4, 5, 7, 9 anwenden; ihre Tests liegen daneben.
- Die Datei ist lang (rund 700 Zeilen): abschnittsweise ersetzen.`,
  },
  {
    key: 'A4',
    titel: 'Konfigurator Gleichschließende Zylinder (T6, Vorzeigeseite)',
    dateien: [
      'src/app/(site)/gleichschliessende-zylinder/konfigurator/page.tsx',
      'src/app/(site)/gleichschliessende-zylinder/konfigurator/konfigurator.tsx',
      'src/app/(site)/gleichschliessende-zylinder/konfigurator/teile.tsx',
    ],
    auftrag: `Ziel T6: Schrittpillen oben (macht FlowShell), Auswahl als Option-Karten, Zusammenfassung rechts in der klebenden Seite (raster="seite", seite={…}), am Telefon die Leiste unten (macht FlowShell).
- page.tsx: PageHeader art="arbeit" bleibt. Abschnitt "Weiterführend": eyebrow und className="[&_h2]:…" an SectionHeading weg; die Linkliste bleibt.
- konfigurator.tsx (rund 1400 Zeilen, abschnittsweise): Regeln 4, 5, 9, 10 auf alle Kästen, Eckdaten-Listen (dt/dd), Preisaufstellung und Positionsliste. Der Kasten in seite={…} (Sperrschließung erklärt) wird rounded-karte bg-surface-muted p-5. Die Eckdaten (dt mono uppercase) werden dt text-caption font-semibold text-foreground-muted, dd text-title-sm font-bold tabular-nums (Beträge) bzw. font-semibold (Anzahl). Die Summe text-title font-bold tabular-nums. <Card> bleibt. Inline-Maße in Sätzen (mm) und Stückzahlen: tabular-nums ohne font-mono; Beträge in Sätzen ebenso.
- Eingabefeld für Codes/Maße (font-mono an einem input) darf mono bleiben; rounded-lg daran wird rounded-feld.
- teile.tsx: dieselben Regeln.
- Tests: src/app/(site)/gleichschliessende-zylinder/konfigurator/*.test.tsx und Tests, die konfigurator.tsx lesen (grep nach 'gleichschliessende-zylinder/konfigurator').`,
  },
  {
    key: 'A5',
    titel: 'Konfiguratoren BKS PZ 88 und ABUS Magtec (T6)',
    dateien: [
      'src/app/(site)/bks-pz-88/einzelschliessung/page.tsx',
      'src/app/(site)/bks-pz-88/sperrschliessung/page.tsx',
      'src/app/(site)/bks-pz-88/konfigurator/einzel.tsx',
      'src/app/(site)/bks-pz-88/konfigurator/sperr.tsx',
      'src/app/(site)/abus-magtec/einzelschliessung/page.tsx',
      'src/app/(site)/abus-magtec/gleichschliessend/page.tsx',
      'src/app/(site)/abus-magtec/konfigurator/einzel.tsx',
      'src/app/(site)/abus-magtec/konfigurator/gleich.tsx',
      'src/components/zylindersystem/einzel-konfigurator.tsx',
      'src/components/zylindersystem/gruppen-konfigurator.tsx',
      'src/components/zylindersystem/teile.tsx',
      'src/components/zylindersystem/anfrage-schritt.tsx',
      'src/components/abus-magtec/preistabellen.tsx',
    ],
    auftrag: `Ziel T6 wie beim Konfigurator Gleichschließende Zylinder: Schrittpillen und Leiste kommen aus FlowShell, die Zusammenfassung steht in der klebenden Seite.
- Die vier page.tsx: PageHeader art="arbeit" (falls noch nicht), eyebrow darf bleiben; className-Überschreibungen wie tracking-normal an Überschriften weg.
- Komponenten: Regeln 4, 5, 8, 9, 10 auf Kästen, Eckdaten, Preisaufstellungen, Tabellenköpfe. Preistabellen: Kopfzeilen text-caption font-semibold text-foreground-muted, Beträge rechtsbündig tabular-nums ohne mono.
- schliessung-schema.tsx und wege.tsx änderst du nicht.`,
  },
  {
    key: 'A6',
    titel: 'Schließanlagen-Konfigurator und Schließplan (T6)',
    dateien: [
      'src/app/(site)/schliessanlagen/konfigurator/page.tsx',
      'src/app/(site)/schliessanlagen/konfigurator/projekt-konfigurator.tsx',
      'src/app/(site)/schliessanlagen/konfigurator/schliessplan/page.tsx',
      'src/components/konfigurator/schliessplan-editor.tsx',
      'src/components/konfigurator/schliessplan-planer.tsx',
    ],
    auftrag: `- Beide page.tsx: PageHeader art="arbeit"; nummer und eyebrow an SectionHeading weg.
- projekt-konfigurator.tsx (sehr lang, abschnittsweise) und die Schließplan-Bausteine: Regeln 4, 5, 8, 9, 10. Der Schließplan selbst (Raster aus Türen und Schlüsseln, Kreuze) bleibt in Aufbau und Bedienung gleich; dort nur rounded-lg zu rounded-feld bzw. rounded-karte und Mono-Beschriftungen nach Regel 5 (Schlüssel- und Türkennungen wie "S1", "T01" sind Codes und dürfen mono bleiben).
- Tests: src/components/konfigurator/schliessplan-editor.test.tsx und alles, was grep nach 'projekt-konfigurator' oder 'schliessplan' findet.`,
  },
  {
    key: 'A7',
    titel: 'Zutritts-Konfigurator und Sicherheitscheck (T6)',
    dateien: [
      'src/app/(site)/elektronische-zutrittsloesungen/konfigurator/page.tsx',
      'src/app/(site)/elektronische-zutrittsloesungen/konfigurator/zutritt-konfigurator.tsx',
      'src/app/(site)/sicherheitstechnik/sicherheitscheck/page.tsx',
      'src/app/(site)/sicherheitstechnik/sicherheitscheck/sicherheitscheck.tsx',
    ],
    auftrag: `- Beide page.tsx: PageHeader art="arbeit"; nummer und eyebrow an SectionHeading weg; IconSicherheitscheck im Kopf oder Abschnitt geht (Regel 7); font-mono uppercase tracking-label nach Regel 5.
- Die Komponenten: Regeln 4, 5, 8, 9, 10. Bedienung, Fragen, Auswertung, Texte bleiben.`,
  },
  {
    key: 'A8',
    titel: 'Warenkorb und Kasse (T7, Vorzeigeseite, nur Aussehen)',
    dateien: [
      'src/app/(site)/warenkorb/page.tsx',
      'src/app/(site)/warenkorb/warenkorb-ansicht.tsx',
      'src/app/(site)/warenkorb/code-profil-bild.tsx',
      'src/app/(site)/kasse/page.tsx',
      'src/app/(site)/kasse/kasse-formular.tsx',
    ],
    auftrag: `Ziel T7: nur Aussehen, Ablauf unverändert. Warenkorb: links die Positionen als ruhige Zeilen (Bild 1:1 in Bildrahmen einpassen="contain" auf bg-surface, Titel, Angaben, Mengenwähler, Preis rechtsbündig Plex tabular-nums), rechts ab 1024 px die Zusammenfassung als Kasten rounded-karte bg-surface-muted p-5 sm:p-6 mit Zwischensumme, Versand, Gesamtsumme (text-title font-bold tabular-nums), PreisHinweis und dem Hauptknopf zur Kasse; am Telefon steht die Zusammenfassung unter den Positionen.
- PageHeader art="arbeit" auf beiden Seiten (leadClassName bleibt).
- ImagePlaceholder und BildFlaeche in den Positionen werden Bildrahmen (ratio "1/1", einpassen="contain", sizes="96px"); Bildstelle-Aufrufe mit stelle bleiben.
- Regel 2 gilt streng: keine Änderung an Mengenlogik, Entfernen, Gutschein, Versandwahl, Rechtstexten, Einwilligungen, Zahlungsauswahl, Absenden. Alle Texte bleiben wörtlich (auch Fehlermeldungen und Rechtshinweise).
- Kasse: Gruppen (Kontakt, Lieferanschrift, Versand, Zahlung, Prüfen) als Abschnitte mit H2 text-title; Kästen nach Regel 9; die SummaryList bleibt wie sie ist.
- Tests: grep nach 'warenkorb' und 'kasse' unter src (Tests der Seiten und der Ansicht, Preis-Schnappschuss).`,
  },
  {
    key: 'A9',
    titel: 'Bestellung, Auftrag bestätigen, Termin buchen (T7, nur Aussehen)',
    dateien: [
      'src/app/(site)/bestellung/[id]/page.tsx',
      'src/app/(site)/bestellung/[id]/foto-ergebnis.tsx',
      'src/app/(site)/bestellung/[id]/jetzt-bezahlen.tsx',
      'src/app/(site)/bestellung/[id]/sendungsnummer-formular.tsx',
      'src/app/(site)/auftrag-bestaetigen/[id]/page.tsx',
      'src/app/(site)/auftrag-bestaetigen/[id]/bestaetigen-knopf.tsx',
      'src/app/(site)/autoschluessel/termin-buchen/[id]/page.tsx',
      'src/app/(site)/autoschluessel/termin-buchen/[id]/termin-buchung.tsx',
      'src/components/autoschluessel/termin-auswahl.tsx',
      'src/components/autoschluessel/bestaetigung.tsx',
    ],
    auftrag: `- Alle page.tsx: PageHeader art="arbeit"; nummer und eyebrow an SectionHeading weg.
- bestellung/[id] (rund 670 Zeilen, abschnittsweise): Bestell- und Sendungsnummern bleiben mono (Codes); Beschriftungen, Beträge, Status nach Regeln 4, 5; Kästen nach Regel 9. Der Ordner begleitschein/ bleibt unberührt.
- Regel 2 streng: Zahlung, Bestätigung, Terminwahl, Status, Rechtstexte unverändert.`,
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
