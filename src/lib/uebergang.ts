/*
 * Seitenwechsel je Rubrik (A-187): Vor jedem Wechsel per Link schließt sich eine dunkle Blende (`UebergangsBlende`).
 * Auf ihr zeichnet sich das Handwerk der Zielrubrik als Strichzeichnung, darunter steigt ihr Name aus der Maske;
 * Form und Richtung der Blende folgen demselben Handwerk (uebergaenge.css). Ziele ohne eigenen Typ zeigen die Marke.
 * „Ruhig“ wechselt sofort, Zurück und Vor im Browser bleiben ohne Blende.
 */

export const UEBERGAENGE = [
  'start',
  'fahrt',
  'fraesen',
  'trennlinie',
  'schliessplan',
  'scan',
  'tuer',
  'riegel',
  'kalender',
  'blaettern',
  'kasse',
] as const;

export type Uebergang = (typeof UEBERGAENGE)[number];

/** Erstes Pfadsegment → Übergang. */
export const UEBERGANG_JE_RUBRIK: Readonly<Record<string, Uebergang>> = {
  // Fahrzeuge: die neue Seite fährt waagrecht ein
  autoschluessel: 'fahrt',
  motorradschluessel: 'fahrt',
  fahrradschluessel: 'fahrt',
  'e-scooter': 'fahrt',
  'roller-und-kleinstfahrzeuge': 'fahrt',
  seniorenmobile: 'fahrt',
  // Schlüssel nachmachen: eine Zahnkante fräst die neue Seite frei
  'schluessel-nach-code': 'fraesen',
  'schluessel-nach-vorlage': 'fraesen',
  'schluessel-einschicken': 'fraesen',
  // Zylinder: die neue Seite öffnet sich an der Trennlinie, wie im Eingang
  'gleichschliessende-zylinder': 'trennlinie',
  'bks-pz-88': 'trennlinie',
  'abus-magtec': 'trennlinie',
  // Schließanlagen: Spalte für Spalte wie ein Schließplan
  schliessanlagen: 'schliessplan',
  // Zutritt: von oben nach unten gelesen wie ein Scan
  'elektronische-zutrittsloesungen': 'scan',
  // Tür- und Schließtechnik: die Seite schwenkt wie ein Türblatt auf
  'tuer-und-schliesstechnik': 'tuer',
  // Sicherheitstechnik: Schub mit hartem Anschlag wie ein Riegel
  sicherheitstechnik: 'riegel',
  // Service, Beratung, Kundenservice: das Blatt klappt herunter wie ein Kalender
  'service-und-termin': 'kalender',
  beratung: 'kalender',
  kundenservice: 'kalender',
  'ki-berater': 'kalender',
  // Wissen: von rechts aufgeschlagen wie eine Seite
  informationsportal: 'blaettern',
  ratgeber: 'blaettern',
  tutorials: 'blaettern',
  branchen: 'blaettern',
  // Kaufen: ruhig und kurz, nichts lenkt ab
  shop: 'kasse',
  artikel: 'kasse',
  warenkorb: 'kasse',
  kasse: 'kasse',
  suche: 'kasse',
  bestellung: 'kasse',
  'auftrag-bestaetigen': 'kasse',
  // Nebenseiten nehmen den Übergang ihres Handwerks: Rechtstexte werden gelesen, Partner fragen an
  rechtliches: 'blaettern',
  'partner-werden': 'kalender',
};

/** Name der Rubrik auf der Blende; Ziele ohne Eintrag zeigen nur die Zeichnung (die Startseite die Wortmarke). */
export const TITEL_JE_RUBRIK: Readonly<Record<string, string>> = {
  autoschluessel: 'Autoschlüssel',
  motorradschluessel: 'Motorradschlüssel',
  fahrradschluessel: 'Fahrradschlüssel',
  'e-scooter': 'E-Scooter',
  'roller-und-kleinstfahrzeuge': 'Roller und Kleinstfahrzeuge',
  seniorenmobile: 'Seniorenmobile',
  'schluessel-nach-code': 'Schlüssel nach Code',
  'schluessel-nach-vorlage': 'Schlüssel nach Vorlage',
  'schluessel-einschicken': 'Schlüssel einschicken',
  'gleichschliessende-zylinder': 'Gleichschließende Zylinder',
  'bks-pz-88': 'BKS PZ 88',
  'abus-magtec': 'ABUS Magtec',
  schliessanlagen: 'Schließanlagen',
  'elektronische-zutrittsloesungen': 'Elektronische Zutrittslösungen',
  'tuer-und-schliesstechnik': 'Tür- und Schließtechnik',
  sicherheitstechnik: 'Sicherheitstechnik',
  'service-und-termin': 'Service und Termin',
  beratung: 'Beratung',
  kundenservice: 'Kundenservice',
  'ki-berater': 'KI-Berater',
  informationsportal: 'Informationsportal',
  ratgeber: 'Ratgeber',
  tutorials: 'Tutorials',
  branchen: 'Branchen',
  shop: 'Shop',
  artikel: 'Shop',
  warenkorb: 'Warenkorb',
  kasse: 'Kasse',
  suche: 'Suche',
  bestellung: 'Bestellung',
  'auftrag-bestaetigen': 'Auftrag',
  rechtliches: 'Rechtliches',
  'partner-werden': 'Partner werden',
};

/** Zeiten einer Blende in ms: schließen, frühestens öffnen (ab dem Klick, damit die Zeichnung steht), öffnen. */
export interface BlendenZeiten {
  zu: number;
  halten: number;
  auf: number;
}

const ZEITEN: BlendenZeiten = { zu: 400, halten: 900, auf: 560 };

/** Kaufen bleibt kurz, der Riegel schießt schneller; alle anderen teilen den Grundtakt. */
export const BLENDEN_ZEITEN: Readonly<Record<Uebergang, BlendenZeiten>> = {
  start: ZEITEN,
  fahrt: ZEITEN,
  fraesen: ZEITEN,
  trennlinie: ZEITEN,
  schliessplan: { zu: 460, halten: 940, auf: 600 },
  scan: ZEITEN,
  tuer: { zu: 440, halten: 920, auf: 620 },
  riegel: { zu: 300, halten: 860, auf: 480 },
  kalender: { zu: 440, halten: 920, auf: 560 },
  blaettern: { zu: 440, halten: 920, auf: 600 },
  kasse: { zu: 300, halten: 680, auf: 420 },
};

function erstesSegment(pfad: string): string | undefined {
  return pfad.split(/[?#]/)[0].split('/').filter(Boolean)[0];
}

/** Übergang zu einem Zielpfad; `null` heißt: ohne eigenen Typ (die Blende zeigt dann die Marke). */
export function uebergangFuer(pfad: string): Uebergang | null {
  const segment = erstesSegment(pfad);
  if (!segment) return 'start';
  return UEBERGANG_JE_RUBRIK[segment] ?? null;
}

/** Typ und Titel der Blende zu einem Zielpfad. */
export function blendeFuer(pfad: string): { typ: Uebergang; titel: string | null } {
  const segment = erstesSegment(pfad);
  return { typ: uebergangFuer(pfad) ?? 'start', titel: (segment && TITEL_JE_RUBRIK[segment]) || null };
}

/**
 * Ziel eines Klicks: nur bei einem einfachen Linksklick auf einen Link derselben Herkunft, der auf einen anderen
 * Pfad führt (sonst gibt es keinen Seitenwechsel, oder er geht in einen neuen Tab). Schnittstellen und Dateien
 * (`/api/…`, `….pdf`) wechseln keine Seite. `data-volle-navigation` am Link lädt das Ziel neu: Nur dann fragt der
 * Browser vor dem Verlassen nach, solange Dateien gewählt sind (`verlassen-warnung.ts`); `router.push` täte es nicht.
 * Liefert Pfad, Abfrage und Anker des Ziels.
 */
export function zielAusKlick(
  event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'target'>,
  ort: Pick<Location, 'href' | 'origin' | 'pathname'>,
): string | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const ziel = event.target as Element | null;
  const link = ziel?.closest?.('a[href]') as HTMLAnchorElement | null | undefined;
  if (!link || link.hasAttribute('download') || link.hasAttribute('data-volle-navigation')) return null;
  const fenster = link.getAttribute('target');
  if (fenster && fenster !== '_self') return null;
  let url: URL;
  try {
    url = new URL(link.getAttribute('href') ?? '', ort.href);
  } catch {
    return null;
  }
  if (url.origin !== ort.origin || url.pathname === ort.pathname) return null;
  if (url.pathname.startsWith('/api/') || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return null;
  return url.pathname + url.search + url.hash;
}
