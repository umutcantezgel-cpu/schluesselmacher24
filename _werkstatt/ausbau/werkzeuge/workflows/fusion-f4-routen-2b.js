export const meta = {
  name: 'fusion-f4-routen-2b',
  description: 'Fusionslauf F4: Anfragen T8, Ratgeber T9, Recht T10, Suche und 404 T11 in Haiku-Paketen umstellen (ohne Commit)',
  phases: [{ title: 'Routen', detail: 'sieben Pakete, je eigene Dateien, model haiku' }],
}

const GEMEINSAM = `Du bist ein Umsetzungspaket im Fusionslauf von schluesselmacher24.de (Next.js 16, React 19, Tailwind 3.4; Arbeitsverzeichnis /home/user/schluesselmacher24). Du stellst bestehende Seiten auf die neue Gestaltung um. Inhalt und Verhalten bleiben gleich, nur die Gestalt ändert sich.

HARTE GRENZEN
- Du änderst NUR die Dateien deines Pakets (unten) und Testdateien, die direkt daneben liegen und nur diese Dateien prüfen. Keine anderen Dateien, keine neuen Bausteine unter src/components, nichts unter content/, keine Abhängigkeiten.
- Besonders tabu (gemeinsam genutzt, gehören dem Orchestrator): alles unter src/components/ui, src/components/forms, src/components/flow, src/components/weg, src/components/recht (außer im Paket genannt), src/components/autoschluessel/fahrzeug-suche.tsx, src/lib; unter src/components/layout nur die im Paket genannte Datei.
- Kein git (kein add, commit, push, stash, checkout, restore), kein Build, kein Server, kein Browser.
- Jeder Projektbefehl nur über die Datenweiche: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- <befehl>
- Andere Pakete ändern gleichzeitig andere Dateien. Fehler in fremden Dateien ignorierst du.

SCHON NEU (nur lesen, nicht ändern)
- Ablaufrahmen src/components/flow/flow-shell.tsx: Schrittpillen, klebende Seite (raster="seite"), feste Leiste unten am Telefon. Nichts davon nachbauen.
- Felder src/components/forms/field.tsx und controls.tsx (48 px hoch), Auswahlkarte src/components/forms/option-card.tsx, Bestätigung src/components/weg/bestaetigung.tsx.
- Karte src/components/ui/card.tsx (ruhige hellgraue Fläche, ohne Rand) und Zusammenfassung src/components/layout/summary-list.tsx: bleiben.
- Seitenkopf src/components/layout/page-header.tsx: art ('erzaehl' Standard | 'themenwelt' | 'arbeit' kompakt ohne Bild für Anfragen, Formulare, Recht), bild ({ bildId?, foto?, ratio?: '4/3' | '3/2' | '16/9' }), haken, eyebrow (ruhige Themenzeile, darf bleiben), actions, children, crumbs.
- Fertige Beispiele: Leistungsseite src/app/(site)/autoschluessel/schluesselverlust/page.tsx, Produktliste src/app/(site)/artikel/page.tsx mit src/app/(site)/artikel/artikel-ansicht.tsx (WeiterLinks: Linkliste mit Pfeil; ArtikelLeer: Leerzustand als Kasten rounded-karte bg-surface-muted px-5 py-8 sm:px-12 sm:py-11 mit einem Hauptknopf und einem Textlink).
- Bausteine: Bildrahmen src/components/ui/bildrahmen.tsx (bildId, foto, ratio '16/10' | '4/3' | '3/2' | '16/9' | '1/1', sizes), Bildkarte src/components/ui/bildkarte.tsx (variante 'klein' | 'gross' | 'ratgeber', titel, href, text, kicker, bildId, foto?, format, sizes), Wischleiste src/components/ui/wischleiste.tsx, PfeilLink src/components/ui/pfeil-link.tsx (variante "sektion"), ButtonLink src/components/ui/button.tsx, Alert src/components/ui/alert.tsx (tone 'info' | 'warning' | 'nachweis'), Section/SectionHeading src/components/layout/section.tsx.

REGELN (alle Pflicht)
1. Inhalt bleibt wörtlich: Texte, Rechtstexte, Preise, Fristen, Zahlen, Links, Formularfelder, FAQ, JSON-LD, generateMetadata, generateStaticParams, Datenabrufe, Konstanten mit Inhalt, jede Angabe stelle: '…' und jeder Aufruf mitFoto( (eine Prüfung verlangt sie). Du erfindest keinen Satz, keine Zahl, kein Siegel, keine Bewertung.
2. Verhalten bleibt gleich (Pflicht bei Formularen und Anfragen): keine Änderung an State, Hooks, Handlern, Validierung, Feldnamen, Pflichtangaben, Schrittfolge, Uploads, Server-Aufrufen, PDF, Einwilligungen, ids, aria-Attributen, data-Attributen, Fokuslogik, Bedingungen. Du änderst nur className-Werte, entfernst rein dekorative Elemente (Icons, Zählungen "01") und ersetzt Gestaltungs-Bausteine wie unten beschrieben.
3. Keine Mono-Augenbrauen, keine Versalien: entferne font-mono, uppercase, tracking-label, tracking-[…], tracking-wide(r/st) an Beschriftungen, Kickern, Zählungen, Eckdaten, Daten und Zeiten. Beschriftung dann: text-caption font-semibold text-foreground-muted. font-mono bleibt nur an echten Codes (Schlüsselnummer, Vorgangsnummer, Terminnummer, Sendungsnummer) und an Maßen in Maßfeldern. Beträge immer Plex mit tabular-nums, nie mono.
4. An SectionHeading die Props eyebrow und nummer entfernen; Klassen-Überschreibungen wie className="[&_h2]:…" entfernen. Dekorative Zählungen wie "01" entfallen; Reihenfolge trägt <ol>.
5. Keine Fach-Icons als Dekoration (Icon… aus components/visual/icons, FachIcon, BereichIcon) in Köpfen, Abschnittsköpfen, Kacheln, Listen. Glyphen aus components/visual/glyphen sind erlaubt. Bedienelemente behalten ihre Icons.
6. Farben: keine Klasse mit primary (bg-primary, text-primary, border-primary …). Auswahl und Links tragen accent. Zahlkreise nur über <Zahlkreis n={…} /> aus src/components/ui/zahlkreis.tsx.
7. Kästen: Hinweis- und Erklärkästen als rounded-karte bg-surface-muted p-5 sm:p-6 (ohne Rand) oder als <Alert tone="info">, wenn es ein reiner Hinweis mit Titel und Text ist. rounded-md/lg/xl/2xl werden rounded-karte (Kästen), rounded-feld (Eingaben, kleine Auswahlflächen) oder rounded-bild (Bilder). shadow-… entfällt. Keine bg-area-…/text-area-… als Dekoration; tone="ink" und eigene dunkle Flächen entfallen.
8. Schrift nur aus Tokens: text-caption | text-small | text-body | text-lead | text-title-sm | text-title | text-headline | text-seitentitel | text-display; text-h2/text-h3/text-h4 werden text-title bzw. text-title-sm. Fließtext höchstens max-w-[797px] (oder max-w-measure).
9. Bilder: ImagePlaceholder, ImageSlot, KopfBildstelle, BildFlaeche, FotoFlaeche und Zeichnungs-Rückfälle werden Bildrahmen. Ein Bildstellen-Slot aus mitFoto(…) bleibt als Aufruf stehen und liefert das Foto: <Bildrahmen foto={slot.bild} ratio="…" sizes="…" />. Im Seitenkopf statt visual={<KopfBildstelle slot={x} …/>} jetzt bild={{ foto: x.bild, ratio: '16/9' }}. visual={…} am PageHeader entfällt immer.
10. Berechtigungsnachweis (R13): Wo eine Seite einen Nachweistext hat (Ausweis, Fahrzeugschein, Sicherungskarte, Eigentum, Vollmacht, Berechtigung), bleibt er sichtbar und wörtlich; als <Alert tone="nachweis" title="…">, wenn er bisher ein eigener Kasten war. Nie streichen.
11. Anfrageseiten (T8): PageHeader art="arbeit"; das Formular steht in der Shell; ein Hinweiskasten (Regel 7) darf über dem Formular stehen, wenn die Seite schon einen Hinweis hat. "Verwandte Bereiche"-Zeilen mit kleinen Links am Seitenende werden eine WeiterLinks-Liste (import { WeiterLinks } from '@/app/(site)/artikel/artikel-ansicht') unter einer H2 "Verwandte Bereiche" in einem Section-Abschnitt tone="muted" mit SectionHeading; gleiche Ziele und Beschriftungen.
12. Barrierefreiheit: Section mit labelledBy auf die id ihrer H2; Trefferflächen mindestens 44 px (min-h-touch).

TESTS UND PRÜFUNGEN
- Tests zu deinen Dateien finden: grep -rlE '<Ordnername oder Komponentenname>' src --include='*.test.ts' --include='*.test.tsx'
- Ausführen: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx vitest run <gefundene Testdateien> src/lib/visual src/lib/data/bildstellen.test.ts src/components/forms "src/app/(site)/seitenstruktur.test.ts" "src/app/(site)/schriftstufen.test.ts"
- Typprüfung: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx tsc --noEmit -p .   (nur Fehler in deinen Dateien zählen)
- Lint: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx eslint <deine Dateien>
- Schreibt ein Test genau das alte Aussehen fest (Mono, Versalien, Augenbraue, alte Klassen, Kopfzeichnung, Fach-Icon), schreibe ihn auf die neue Vorgabe um, genauso streng: gleiche fachliche Aussage, gleiche Zahl an Prüfungen. Nie löschen, nie .skip oder .todo, nie lockern. Liegt der Test außerhalb deines Pakets, änderst du ihn nicht und meldest ihn.
- Höchstens drei Reparaturrunden; danach meldest du den Stand.
- Große Dateien (über 500 Zeilen): abschnittsweise mit gezielten Ersetzungen, nie komplett neu schreiben.

ANTWORT AM ENDE (knapp, Klartext): je Datei 1 bis 3 Zeilen, was geändert ist; Ergebnis von tsc (nur deine Dateien), vitest, eslint; rote fremde Tests mit Namen; offene Punkte.`

const PAKETE = [
  {
    key: 'B1',
    titel: 'Autoschlüssel-Anfrage und Gehäuse-Anfrage (T8)',
    dateien: [
      'src/app/(site)/autoschluessel/anfrage/page.tsx',
      'src/app/(site)/autoschluessel/anfrage/assistent.tsx',
      'src/components/autoschluessel/anfrage-bestaetigung.tsx',
      'src/components/autoschluessel/etappen.tsx',
      'src/components/autoschluessel/optionen.tsx',
      'src/app/(site)/autoschluessel/gehaeuse/anfrage/page.tsx',
      'src/app/(site)/autoschluessel/gehaeuse/anfrage/anfrage-formular.tsx',
    ],
    auftrag: `- assistent.tsx ist sehr lang (über 1700 Zeilen): nur Regeln 3, 6, 7, 8 per gezielter Ersetzung; Card bleibt; die Fahrzeugsuche (src/components/autoschluessel/fahrzeug-suche.tsx) änderst du nicht.
- page.tsx beider Anfragen: PageHeader art="arbeit"; eyebrow darf bleiben; className-Überschreibungen wie tracking-normal weg.
- Nachweistexte (Fahrzeugschein, Ausweis) nach Regel 10.`,
  },
  {
    key: 'B2',
    titel: 'Anfragen Schlüssel nach Vorlage, Einsenden, Motorrad, Widerruf erklären (T8)',
    dateien: [
      'src/app/(site)/schluessel-nach-vorlage/anfrage/page.tsx',
      'src/app/(site)/schluessel-nach-vorlage/anfrage/anfrage-formular.tsx',
      'src/app/(site)/schluessel-einschicken/anmelden/page.tsx',
      'src/app/(site)/schluessel-einschicken/anmelden/einsende-formular.tsx',
      'src/app/(site)/motorradschluessel/anfrage/page.tsx',
      'src/app/(site)/rechtliches/widerruf/erklaeren/page.tsx',
      'src/app/(site)/rechtliches/widerruf/erklaeren/widerruf-formular.tsx',
    ],
    auftrag: `- Alle page.tsx: PageHeader art="arbeit" (Widerruf erklären bekommt einen PageHeader art="arbeit" nur, wenn es schon einen Kopf hat; sonst Regel 4 auf den bestehenden).
- schluessel-nach-vorlage/anfrage/page.tsx: Die Zeile "Verwandte Bereiche" am Ende nach Regel 11.
- Widerruf: Texte und Felder sind Rechtsinhalt und bleiben wörtlich; nur Klassen nach Regeln 3, 4, 7, 8.`,
  },
  {
    key: 'B3',
    titel: 'Fahrzeugklassen-Anfragen und Beratung (T8)',
    dateien: [
      'src/components/fahrzeug-anfrage/formular.tsx',
      'src/components/fahrzeug-anfrage/seiten.tsx',
      'src/components/fahrzeug-anfrage/nicht-gefunden.tsx',
      'src/components/fahrzeug-anfrage/kraftrad-suche.tsx',
      'src/app/(site)/autoschluessel/fahrzeug-nicht-gefunden/page.tsx',
      'src/app/(site)/e-scooter/anfrage/page.tsx',
      'src/app/(site)/fahrradschluessel/anfrage/page.tsx',
      'src/app/(site)/roller-und-kleinstfahrzeuge/anfrage/page.tsx',
      'src/app/(site)/seniorenmobile/anfrage/page.tsx',
      'src/app/(site)/beratung/page.tsx',
      'src/app/(site)/beratung/beratung-formular.tsx',
    ],
    auftrag: `- seiten.tsx (FahrzeugAnfrageSeite): PageHeader art="arbeit" für die Anfrageseiten. einstieg.tsx im selben Ordner ist schon fertig und bleibt unberührt.
- beratung/page.tsx: PageHeader art="arbeit"; nummer und eyebrow an SectionHeading weg (Regel 4).
- Tests unter src/components/fahrzeug-anfrage/ (seiten.test.tsx, nicht-gefunden.test.tsx …) und src/app/(site)/beratung gehören zu deinem Paket.`,
  },
  {
    key: 'B4',
    titel: 'Service und Termin: Anfrage, Kontakt, Terminstatus, Einsatz; Partner-Formular (T8)',
    dateien: [
      'src/app/(site)/service-und-termin/anfrage/page.tsx',
      'src/app/(site)/service-und-termin/anfrage/anfrage-formular.tsx',
      'src/app/(site)/service-und-termin/kontakt/page.tsx',
      'src/app/(site)/service-und-termin/kontakt/kontakt-formular.tsx',
      'src/app/(site)/service-und-termin/terminstatus/page.tsx',
      'src/app/(site)/service-und-termin/terminstatus/status-formular.tsx',
      'src/app/(site)/service-und-termin/vor-ort/einsatz-formular.tsx',
      'src/app/(site)/partner-werden/partner-formular.tsx',
    ],
    auftrag: `- Alle page.tsx: PageHeader art="arbeit"; nummer und eyebrow weg.
- kontakt/page.tsx: drei ImagePlaceholder werden Bildrahmen (Regel 9; mitFoto/stelle bleiben); Mono-Versal-Beschriftungen (Erreichbarkeit, Adresse, Telefon) nach Regel 3. Erreichbarkeits- und Telefontexte bleiben wörtlich (kommen aus den Einstellungen).
- status-formular.tsx: Terminnummern und Codes dürfen mono bleiben; Status-Beschriftungen nach Regel 3.`,
  },
  {
    key: 'B5',
    titel: 'Ratgeber und Tutorials (T9)',
    dateien: [
      'src/app/(site)/ratgeber/page.tsx',
      'src/app/(site)/ratgeber/[slug]/page.tsx',
      'src/app/(site)/tutorials/page.tsx',
      'src/app/(site)/tutorials/[slug]/page.tsx',
      'src/components/tutorial/tutorial-inhalt.tsx',
    ],
    auftrag: `Ziel T9: Übersicht als Raster aus Ratgeber-Karten, Artikel als ruhige Textseite mit Kopfbild.
- ratgeber/page.tsx und tutorials/page.tsx: PageHeader (art Standard) ohne bild. Die Einträge als <Bildkarte variante="ratgeber" titel href text kicker? foto? format="16/10" sizes="(min-width: 1024px) 387px, (min-width: 768px) 50vw, 100vw" /> in einem Raster ul grid gap-6 md:grid-cols-2 lg:grid-cols-3 (je li eine Karte). Datum, Lesezeit oder Kategorie als kicker in normaler Schreibung, ohne mono. Lies src/components/ui/bildkarte.tsx für die Props; hat ein Eintrag ein Bild (Medien), gib es als foto.
- ratgeber/[slug]: PageHeader (art Standard) mit bild={{ foto: <slot>.bild, ratio: '16/9' }} statt visual={<KopfBildstelle …/>} (Regel 9). Der Artikeltext in einer Spalte max-w-[797px]; Zwischenüberschriften text-title; Mono-Versal-Zeilen nach Regel 3.
- tutorials/[slug] und tutorial-inhalt.tsx: dieselben Regeln; Schritte als <ol> ohne dekorative Zählung, Zahlkreise nur über Zahlkreis.`,
  },
  {
    key: 'B6',
    titel: 'Rechtliches und eigene Seiten (T10, Inhalte unverändert)',
    dateien: [
      'src/app/(site)/rechtliches/agb/page.tsx',
      'src/app/(site)/rechtliches/cookie-einstellungen/page.tsx',
      'src/app/(site)/rechtliches/datenschutz/page.tsx',
      'src/app/(site)/rechtliches/impressum/page.tsx',
      'src/app/(site)/rechtliches/impressum/impressum-inhalt.tsx',
      'src/app/(site)/rechtliches/versand-und-zahlung/page.tsx',
      'src/app/(site)/rechtliches/versand-und-zahlung/versand-inhalt.tsx',
      'src/app/(site)/rechtliches/widerruf/page.tsx',
      'src/components/recht/eigentext.tsx',
      'src/app/(site)/[...unbekannt]/page.tsx',
    ],
    auftrag: `Ziel T10: ruhige Textseite. PageHeader art="arbeit" (wo die Seite einen PageHeader hat oder EigentextSeite ihn rendert), Text in einer Spalte max-w-[797px], Zwischenüberschriften text-title font-bold, Absätze text-body.
- Rechtstexte, Firmendaten, Fristen, Preise, Einwilligungs- und Cookie-Verhalten sind unantastbar: kein Wort, keine Reihenfolge, keine Logik ändern; nur className-Werte (Regeln 3, 7, 8).
- Widerruf: Fristen und Musterformular bleiben wörtlich; font-mono nur, wo es Adressen oder Codes zum Abschreiben sind, sonst nach Regel 3.
- [...unbekannt]/page.tsx (eigene Seiten aus der Verwaltung): text-h3 wird text-title; FotoFlaeche wird Bildrahmen mit foto={abschnitt.image.bild} ratio "16/10"; sonst gleich.`,
  },
  {
    key: 'B7',
    titel: 'Suche, 404 und Fehlerseite (T11)',
    dateien: [
      'src/app/(site)/suche/page.tsx',
      'src/components/suche/seitensuche.tsx',
      'src/app/(site)/not-found.tsx',
      'src/app/(site)/error.tsx',
      'src/components/layout/fehler-ansicht.tsx',
    ],
    auftrag: `Ziel T11: 404 mit Bild DE-09, ruhige Leerzustände.
- fehler-ansicht.tsx: links Text (Themenzeile ohne die Klasse eyebrow, also text-small font-semibold text-foreground-muted; H1 text-seitentitel font-bold; Lead text-lead; Aktionen: ein Hauptknopf und ein PfeilLink variante="sektion"), rechts <Bildrahmen bildId="DE-09" ratio="4/3" sizes="(min-width: 1024px) 503px, 100vw" />. Profillinie, die bisherige Zeichnung in figure und die figcaption entfallen. Die Bereichsliste darunter ohne BereichIcon und ohne text-area-…: Titel als Link (PfeilLink-Stil oder font-semibold text-foreground mit hover:underline), Kurztext darunter text-small text-foreground-muted; H2 text-title-sm font-semibold statt Klasse eyebrow. Texte und Ziele bleiben.
- not-found.tsx und error.tsx: nur, was die Fehleransicht braucht (Props unverändert lassen, wenn möglich).
- suche/page.tsx: PageHeader art="arbeit"; seitensuche.tsx: Leerzustand ("keine Treffer") als Kasten rounded-karte bg-surface-muted px-5 py-8 sm:px-12 sm:py-11 wie ArtikelLeer, Trefferliste ruhig (Titel als Link font-semibold, Pfad oder Bereich text-small text-foreground-muted, ohne mono und ohne Fach-Icons). Such- und Filterlogik unverändert.
- Tests: src/components/suche/seitensuche.test.tsx und Tests der Fehleransicht gehören zu deinem Paket.`,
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
