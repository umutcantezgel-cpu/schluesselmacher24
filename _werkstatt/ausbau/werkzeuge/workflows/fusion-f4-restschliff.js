export const meta = {
  name: 'fusion-f4-restschliff',
  description: 'Fusionslauf F4: Restschliff der Nebenbausteine (Mono, Versalien, alte Radien) in drei Haiku-Paketen, nur Klassen, ohne Commit',
  phases: [{ title: 'Restschliff', detail: 'drei Pakete, je eigene Dateien, model haiku' }],
}

const GEMEINSAM = `Du bist ein Umsetzungspaket im Fusionslauf von schluesselmacher24.de (Next.js 16, React 19, Tailwind 3.4; Arbeitsverzeichnis /home/user/schluesselmacher24). Die Seiten sind schon auf die neue Gestaltung umgestellt; du schleifst Nebenbausteine nach, die noch alte Gestaltklassen tragen. Du änderst NUR className-Werte (auch in cn(…)- und Vorlagen-Zeichenketten und in Konstanten, die nur Klassen enthalten).

HARTE GRENZEN
- Nur die Dateien deines Pakets (unten) und Testdateien direkt daneben, die nur diese Dateien prüfen. Keine anderen Dateien, nichts unter content/, src/lib, src/components/visual, keine Abhängigkeiten.
- Kein git (kein add, commit, push, stash, checkout, restore), kein Build, kein Server, kein Browser.
- Jeder Projektbefehl nur über die Datenweiche: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- <befehl>
- Andere Pakete ändern gleichzeitig andere Dateien. Fehler in fremden Dateien ignorierst du.

REGELN
1. Inhalt und Verhalten bleiben gleich: Texte, Rechtstexte, Preise, Zahlen, Links, Felder, State, Hooks, Handler, ids, aria- und data-Attribute, Bedingungen, Bildstellen (stelle: '…', mitFoto(…)). Kein Satz, keine Zahl, kein Abzeichen neu.
2. Beschriftungen, Kicker, Tabellenköpfe, Eckdaten-Namen: font-mono, uppercase, tracking-label, tracking-[…], tracking-wide/wider/widest entfernen; Beschriftung dann text-caption font-semibold text-foreground-muted.
3. Mono bleibt NUR an echten Codes und Kennungen (Schlüsselcode, Schließungsnummer, Artikelnummer, Vorgangs-, Termin-, Sendungsnummer, Fehlerkennung, USt-IdNr), an Maßen in Maßfeldern und Maßangaben (mm) und an Code-Eingabefeldern. Beträge, Mengen, Zählungen, Daten, Zeiten, Telefonnummern: kein font-mono, dafür tabular-nums.
4. Radien: rounded-md/lg/xl/2xl werden rounded-karte (Kästen, Karten, Tabellenrahmen), rounded-feld (Eingaben, Knöpfe, kleine Auswahl- und Linkflächen, Chips) oder rounded-bild (Bild- und Videoflächen). rounded-full und rounded-none bleiben. shadow-… entfällt.
5. Kästen: Hinweis- und Erklärkästen mit border + bg-surface werden rounded-karte bg-surface-muted p-5 sm:p-6 ohne Rand; liegt der Kasten schon auf einer grauen Fläche (bg-surface-muted), bekommt er stattdessen border border-border bg-surface.
6. Keine Klasse mit primary (bg-primary, text-primary, border-primary, ring-primary …) neu einführen; bestehende primary-Klassen änderst du nicht (eine Farbrollen-Prüfung kennt die erlaubten Stellen). Keine bg-area-…/text-area-… als Dekoration: text-area-strong an Glyphen/Icons wird text-accent oder text-foreground-subtle.
7. Schrift nur aus Tokens: text-caption | text-small | text-body | text-lead | text-title-sm | text-title | text-headline | text-seitentitel | text-display; text-h2/text-h3/text-h4 werden text-title bzw. text-title-sm; text-xs/text-sm/text-base/text-lg und text-[…px] werden zur nächsten Stufe (nie unter text-caption).

TESTS UND PRÜFUNGEN
- Tests zu deinen Dateien finden: grep -rlE '<Dateiname ohne Endung oder Komponentenname>' src --include='*.test.ts' --include='*.test.tsx'
- Ausführen: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx vitest run <gefundene Testdateien> src/lib/visual "src/app/(site)/schriftstufen.test.ts" src/lib/preis-schnappschuss-darstellung.test.tsx
- Typprüfung: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx tsc --noEmit -p .   (nur Fehler in deinen Dateien zählen)
- Lint: _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx eslint <deine Dateien>
- Schreibt ein Test genau die alte Klasse fest (Mono, Versalien, alter Radius), schreibe ihn auf die neue Klasse um, genauso streng: gleiche fachliche Aussage, gleiche Zahl an Prüfungen. Nie löschen, nie .skip oder .todo, nie lockern. Liegt der Test außerhalb deines Pakets, änderst du ihn nicht und meldest ihn.
- Unter Last kann src/lib/data/bildstellen.test.ts mit Zeitüberschreitung scheitern; dann einzeln wiederholen.
- Höchstens drei Reparaturrunden; danach meldest du den Stand.

ANTWORT AM ENDE (knapp, Klartext): je Datei 1 bis 2 Zeilen, was geändert ist (oder "unverändert, weil …"); Ergebnis von tsc (nur deine Dateien), vitest, eslint; geänderte Tests; rote fremde Tests mit Namen; offene Punkte.`

const PAKETE = [
  {
    key: 'R1',
    titel: 'Schließtechnik, Zylinder, Rechner, Zutritt',
    dateien: [
      'src/components/schliessanlagen/anlage-beispiele.tsx',
      'src/components/schliessanlagen/system-erklaerung.tsx',
      'src/components/zylindersystem/wege.tsx',
      'src/components/zylindersystem/schliessung-schema.tsx',
      'src/components/zylindersystem/teile.tsx',
      'src/components/calculator/rechner-bausteine.tsx',
      'src/components/zutritt/berechtigungen.tsx',
      'src/components/zutritt/wer-oeffnet-was.tsx',
      'src/app/(site)/gleichschliessende-zylinder/page.tsx',
      'src/app/(site)/bks-pz-88/page.tsx',
      'src/app/(site)/abus-magtec/page.tsx',
    ],
  },
  {
    key: 'R2',
    titel: 'Formularhilfen, Tutorial, Recht, Hinweise',
    dateien: [
      'src/components/forms/photo-upload.tsx',
      'src/components/forms/hilfe.tsx',
      'src/components/forms/upload-beispiel.tsx',
      'src/components/forms/option-card.tsx',
      'src/components/tutorial/video-hinweis.tsx',
      'src/components/tutorial/video-rahmen.tsx',
      'src/components/tutorial/tutorial-hinweis.tsx',
      'src/components/statistik/einwilligung-hinweis.tsx',
      'src/components/recht/gpsr-angaben.tsx',
      'src/app/(site)/rechtliches/cookie-einstellungen/cookie-einstellungen.tsx',
      'src/app/(site)/rechtliches/datenschutz/datenschutz-inhalt.tsx',
      'src/components/ui/info-tip.tsx',
      'src/components/bild/vorher-nachher.tsx',
    ],
  },
  {
    key: 'R3',
    titel: 'Fahrzeugauswahl, Code-Shop, Artikel, Standorte, Vertrauen',
    dateien: [
      'src/components/autoschluessel/vehicle-facts.tsx',
      'src/components/autoschluessel/fahrzeug-suche.tsx',
      'src/components/fahrzeug-auswahl/auswahl.tsx',
      'src/app/(site)/autoschluessel/gehaeuse/teile/mein-fahrzeug.tsx',
      'src/app/(site)/schluessel-nach-code/hersteller-marke.tsx',
      'src/app/(site)/schluessel-nach-code/verfuegbarkeit-hinweis.tsx',
      'src/app/(site)/schluessel-nach-code/linien-zeile.tsx',
      'src/app/(site)/schluessel-nach-code/[slug]/page.tsx',
      'src/app/(site)/schluessel-nach-code/[slug]/bestell-formular.tsx',
      'src/components/shop/produkt-zeile.tsx',
      'src/components/shop/produkt-karte.tsx',
      'src/app/(site)/artikel/[slug]/page.tsx',
      'src/app/(site)/artikel/[slug]/artikel-kauf.tsx',
      'src/components/hub/intent-hub.tsx',
      'src/components/hub/code-motiv.tsx',
      'src/app/(site)/standorte/quellenvermerk.tsx',
      'src/app/(site)/standorte/page.tsx',
      'src/components/vertrauen/werkstatt-zeile.tsx',
      'src/components/vertrauen/nachweise-liste.tsx',
      'src/components/rubrik/rubrik-ablauf.tsx',
    ],
  },
]

phase('Restschliff')
const ergebnisse = await parallel(PAKETE.map((p) => () =>
  agent(`${GEMEINSAM}\n\nPAKET ${p.key}: ${p.titel}\nDeine Dateien:\n${p.dateien.map((d) => `- ${d}`).join('\n')}\n\nLies jede Datei, suche mit grep nach font-mono, uppercase, tracking-, rounded-(md|lg|xl|2xl), shadow, text-area-, text-h[234], text-(xs|sm|base|lg)\\b und wende die Regeln an. Dateien ohne Befund bleiben unverändert.`, {
    label: `${p.key} ${p.titel}`,
    phase: 'Restschliff',
    model: 'haiku',
  }).then((text) => ({ paket: p.key, text }))
))
return ergebnisse.filter(Boolean)
