# Plan: Portal, Kundenservice, Branchen und Sortiment

## Strategie
Das Portal und der Kundenservice kommen als neue Hubs über die vorhandenen Routen. Neue Inhalte laufen über die vorhandenen Sammlungen (Ratgeber `guides`, Anleitungen `tutorials`, Leistungsseiten `service-pages`, Festartikel) und neue JSON-Quellen mit Ladefunktion, nach dem Muster von `src/lib/data`. Adressen ziehen nicht um, und Seiten werden nicht doppelt gebaut. Wo es schon eine Seite gibt, verlinkt der Hub sie.
Abgewogen (D-01):
- (A) Hubs über dem Bestand, additiv: gewählt.
- (B) Umzug unter /informationsportal mit 308-Weiterleitungen: sauberer Baum, aber Umleitungsrisiko und keine Wirkung, solange Produktion auf noindex steht.
- (C) Eigene Portalsammlung in Payload: Pflege im Admin, aber Migrationen und Mehraufwand ohne Nutzen vor dem Start.

## Architektur
- Routen:
  - /informationsportal: Hub, darunter /lexikon, /normen und /selbst-gemacht. Das Lexikon ist eine Seite mit Ankern, keine Einzelseiten je Begriff (R3).
  - /kundenservice: Hub, darunter /bestellung-und-lieferung, /zahlung, /widerruf-und-ruecksendung, /berechtigungsnachweis, /reklamation-und-maengel, /unterlagen-und-datenschutz, /formulare-und-anfragen und /haeufige-fragen (so gebaut in M1-T02). Kontakt und Erreichbarkeit bleiben auf /service-und-termin/kontakt, der Hub verlinkt dorthin; eine zweite Kontaktseite gäbe es sonst doppelt.
  - /branchen: Hub und Branchenseiten. Danach bekommt /schluessel-nach-code Herstellerkacheln und Herstellerseiten.
- Daten:
  - `content/lexikon.json`, `content/normen.json` und `content/branchen.json` mit Typen und Ladern in `src/lib/portal/*` und `src/lib/branchen/*`. Der Kundenservice braucht keine eigene JSON-Datei: Seiten und Fragen stehen in `src/lib/kundenservice/*` und lesen Beträge, Fristen und Versandarten aus den Einstellungen. Tests prüfen Schema, eindeutige Anker, interne Ziele und Quellen.
  - Rechtliches kommt nur aus `src/lib/rechtliches/*` (gleiche Quelle wie die Rechtsseiten). Der Kundenservice formuliert nichts Rechtliches neu. Er zitiert Abschnitte wortgleich oder verlinkt sie.
  - Erreichbarkeit nur über `src/lib/erreichbarkeit.ts`.
- Darstellung: Bestehende Bausteine (PageHeader, Section, SectionHeading, Kacheln, Brotkrumen) und Tokens. Keine neue Designsprache, aber eigene Module je Hub: Themenkacheln, Inhaltsverzeichnis, Normentabelle.
- Messung: Wörter im Hauptinhalt per onpage.mjs, Informationsgewinn-Probe (AUFTRAG §14), slopscan.mjs, textabzug.mjs.

## Meilensteine
- M1 · L1 · Durchstich: Kachel umbenannt, Hubs Informationsportal und Kundenservice mit ersten echten Unterseiten, Navigation, Sitemap, Suche, Prüfkette, Livegang 37 zusammen mit A-136 und A-137. Tor:
  - Kachel heißt „Elektronische Zutrittslösungen“.
  - Beide Hubs und alle angelegten Unterseiten liefern Status 200 und stehen in der Sitemap.
  - Jede Kundenservice-Aussage hat eine Quelle.
  - 0 axe-Befunde, kein Überlauf bei 320 px.
  - Produktion geprüft.
- M2 · L1 · Thin Content, Welle 1: alle indexierbaren Seiten unter 300 Wörtern auf echte Substanz bringen (Festartikel, Ratgeber, Anleitungen, Leistungsseiten, Formularseiten mit Kontextmodulen). Tor:
  - 0 indexierbare Seiten unter 300 Wörtern außer begründeten Funktionsseiten.
  - Fakten-Jury ohne offenen Befund.
  - slopscan ohne Befund.
- M3 · L1 · Schlüssel nach Code mit Herstellerkacheln, Schlüsselkacheln, Sortieren, Filtern und Herstellerseiten. Tor: Z-05.
- M4 · L2 · Branchen und Einrichtungen: Recherche gereiht, Hub /branchen, mindestens 8 Branchenseiten, Projektanfrage mit PDF. Tor: Z-06.
- M5 · L2 · Sortiment mit „Preis auf Anfrage“ in allen Rubriken, Importbeweis für den eBay-Export, Bilder Panikschloss und Schließanlagen (BKS). Tor: Z-07, Z-08.
- M6 · L3 · Portal in der Tiefe: Lexikon ab 120 Begriffen, Normenübersicht vollständig, Ratgeber ab 40 Beiträgen, 12 PDF-Dokumente, Median ab 800 Wörtern. Tor: Z-04 vollständig, Z-10, Z-11.
- M7 · L2 · Städteseiten aus der Sitzung „Lokal“ zusammenführen, sobald gemeldet. Tor: Z-12.

## Spätere Meilensteine (beim Eintritt zerlegen)
- M3:
  - Herstellerliste aus der Recherche (Quelle je Hersteller).
  - Kachelraster wie bei eBay: Bild, Name, Hersteller, Preis oder „Preis auf Anfrage“.
  - Sortierung (A–Z, Hersteller, neu) und Filter (Hersteller, Einsatzbereich).
  - Herstellerseite: wo der Code steht, Systeme, Nachweis (R13), Bestellweg.
  - Ehrlicher Zustand ohne öffentliche Codelinien (A-046).
- M4:
  - Reihung der Zielgruppen nach Umsatzpotenzial.
  - Je Branche: Pflichten mit Fundstelle, typische Türen, Lösungen aus dem Sortiment, Projektablauf, Unterlagen, Prüfliste.
  - Projektanfrage mit PDF über den vorhandenen Anfrageweg.
  - Mögliche Kunden nur intern in `_werkstatt/ausbau/daten`.
- M5:
  - Rubrikenbaum in der Breite eines Fachhändlers, in eigenen Worten.
  - Artikelarten als Festartikel ohne Preis.
  - Keine Offer-Strukturdaten ohne Preis.
  - Importtest für den eBay-Export (scripts/sortiment-import.mjs).
  - Bildaufträge Runde 8 für Panikschloss und Schließanlagen, falls der Bestand nicht reicht.
- M6:
  - Lexikon und Normen ausbauen.
  - Neue Ratgeber nach den gesammelten Fragen.
  - PDF-Erzeugung aus den Anleitungen (barrierearm, Titel und Sprache).
  - Seite /informationsportal/dokumente.
- M7:
  - Branch der Sitzung „Lokal“ holen, zusammenführen, Prüfkette, Livegang.

## Ideen-Speicher
- Interaktiver Codefinder: Hersteller wählen, Bild, wo die Nummer steht.
- Prüfliste Fluchttür als ausfüllbares PDF.
- Schließplan-Vorlage zum Herunterladen.
- Vergleichstabelle Sicherheitsklassen nach DIN EN 1303 und DIN 18252.
