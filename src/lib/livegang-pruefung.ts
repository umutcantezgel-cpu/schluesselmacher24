import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { ValidationError, type CollectionSlug, type GlobalSlug, type Payload, type PayloadRequest } from 'payload';

import { firmendatenPruefen } from '../payload/globals/Einstellungen';
import { beispieleSichtbar } from './beispiele';
import { defaults } from './data/defaults';
import { enthaeltPlatzhalter } from './platzhalter';

/*
 * Prüfungen vor dem Livegang (src/scripts/livegang-pruefen.ts, im
 * Produktions-Build Pflicht): Firmendaten und Rechtsseiten dürfen keine
 * Redaktions-Platzhalter mehr enthalten, und kein Beispiel-Eintrag darf
 * veröffentlicht sein (A-046). Ausgegeben werden nur Feldnamen und
 * Fundstellen, nie Werte (die Steuernummer bleibt intern).
 * Dazu die Kontaktdaten in den gepflegten Inhalten der Datenbank (FA-27-17,
 * Abschnitt „Kontaktdaten in den Inhalten“ unten): Dort nennt die Meldung
 * einen kurzen Auszug, damit das Team die Stelle im Admin findet.
 */

export interface Fund {
  ort: string;
  hinweis: string;
}

/* ---------- Firmendaten -------------------------------------------------- */

type Firma = Record<string, unknown> & { platzhalter?: boolean | null };

/**
 * Prüft die Firmendaten (Global `einstellungen`, Tab „Firma“) mit derselben
 * Regel wie das Backend beim Entfernen des Hakens „Noch Platzhalter
 * hinterlegt“ (firmendatenPruefen).
 */
export async function firmendatenFunde(firma: Firma | null | undefined, req?: Partial<PayloadRequest>): Promise<Fund[]> {
  if (!firma) return [{ ort: 'Einstellungen › Firma', hinweis: 'Keine Firmendaten gespeichert.' }];
  const funde: Fund[] = [];
  if (firma.platzhalter !== false) {
    funde.push({
      ort: 'Einstellungen › Firma',
      hinweis: 'Der Haken „Noch Platzhalter hinterlegt“ ist gesetzt — Impressum und Fußzeile zeigen dann keine Firmendaten.',
    });
  }
  try {
    await firmendatenPruefen({
      data: { firma: { ...firma, platzhalter: false } },
      req: req as PayloadRequest,
    } as Parameters<typeof firmendatenPruefen>[0]);
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    for (const fehler of error.data.errors) {
      funde.push({ ort: 'Einstellungen › Firma', hinweis: fehler.message });
    }
  }
  funde.push(...mailadresseFunde(firma.email));
  return funde;
}

/** Die Domain, auf der Kundenanfragen und Betriebsmails liegen (FA-24, Vorgabe des Inhabers). */
export const EIGENE_MAILDOMAIN = 'schluesselmacher24.de';

const EIGENE_MUSTER = new RegExp(`^[^\\s@]+@${EIGENE_MAILDOMAIN.replace(/\./g, '\\.')}$`, 'i');

/** Liegt die Adresse auf der eigenen Domain? Leerzeichen am Rand zählen nicht. */
export function liegtAufEigenerDomain(wert: string): boolean {
  return EIGENE_MUSTER.test(wert.trim());
}

/**
 * Die Firmen-E-Mail ist die Kundenadresse der Seite: Sie muss echt sein und
 * auf der eigenen Domain liegen. Ein Platzhalter meldet firmendatenPruefen schon
 * unter „Noch offen“, deshalb steht er hier nicht noch einmal. Gemeldet werden
 * nur Feld und Grund, nie der Wert.
 */
export function mailadresseFunde(email: unknown): Fund[] {
  const ort = 'Einstellungen › Firma › E-Mail';
  const wert = typeof email === 'string' ? email.trim() : '';
  if (!wert) return [{ ort, hinweis: 'Keine Firmen-E-Mail hinterlegt.' }];
  if (enthaeltPlatzhalter(wert)) return [];
  if (!liegtAufEigenerDomain(wert)) {
    return [{ ort, hinweis: `Die Firmen-E-Mail liegt nicht auf der eigenen Domain ${EIGENE_MAILDOMAIN}.` }];
  }
  return [];
}

/**
 * Mailadressen aus der Umgebung (Vercel): Absender (`MAIL_FROM_ADDRESS`),
 * Antwortadresse (`MAIL_REPLY_TO`) und Betriebsempfänger (`MAIL_TEAM_ADDRESS`,
 * kommagetrennt). Sie gelten für Kundenmails und Systemmails wie die Firmen-E-Mail,
 * deshalb gilt für sie dieselbe Domainregel. Gemeldet wird nur der Variablenname, nie der Wert.
 */
export function umgebungsMailFunde(env: Record<string, string | undefined> = process.env): Fund[] {
  const funde: Fund[] = [];
  for (const name of ['MAIL_FROM_ADDRESS', 'MAIL_REPLY_TO']) {
    const wert = env[name]?.trim();
    if (wert && !liegtAufEigenerDomain(wert)) {
      funde.push({ ort: `Umgebung › ${name}`, hinweis: `${name} liegt nicht auf der eigenen Domain ${EIGENE_MAILDOMAIN}.` });
    }
  }
  const team = (env.MAIL_TEAM_ADDRESS ?? '').split(',').map((eintrag) => eintrag.trim()).filter(Boolean);
  if (team.some((adresse) => !liegtAufEigenerDomain(adresse))) {
    funde.push({
      ort: 'Umgebung › MAIL_TEAM_ADDRESS',
      hinweis: `MAIL_TEAM_ADDRESS enthält mindestens eine Adresse außerhalb der eigenen Domain ${EIGENE_MAILDOMAIN}.`,
    });
  }
  return funde;
}

/* ---------- Rechtsseiten ------------------------------------------------- */

/** Text in eckigen Klammern, auch über Zeilen hinweg (JSX-Absätze). */
const KLAMMER = /\[[^[\]]*\]/g;
/** Bloße Erwähnung des Musters, etwa im Hinweiskasten: „[Platzhalter: …]“. */
const ERWAEHNUNG = /^\[\s*Platzhalter\s*:?\s*(?:…|\.\.\.)?\s*\]$/;

/** Platzhalter in einem Quelltext mit Zeilennummer und kurzem Auszug. */
export function platzhalterImText(text: string): Array<{ zeile: number; auszug: string }> {
  const funde: Array<{ zeile: number; auszug: string }> = [];
  for (const treffer of text.matchAll(KLAMMER)) {
    const klammer = treffer[0];
    if (!enthaeltPlatzhalter(klammer) || ERWAEHNUNG.test(klammer)) continue;
    const zeile = text.slice(0, treffer.index).split('\n').length;
    const auszug = klammer.replace(/\s+/g, ' ');
    funde.push({ zeile, auszug: auszug.length > 90 ? `${auszug.slice(0, 87)}…]` : auszug });
  }
  return funde;
}

function quelldateien(ordner: string): string[] {
  const dateien: string[] = [];
  for (const eintrag of readdirSync(ordner, { withFileTypes: true })) {
    const pfad = path.join(ordner, eintrag.name);
    if (eintrag.isDirectory()) dateien.push(...quelldateien(pfad));
    else if (/\.(tsx?|mdx?)$/.test(eintrag.name) && !/\.test\.tsx?$/.test(eintrag.name)) dateien.push(pfad);
  }
  return dateien.sort();
}

/** Durchsucht die Rechtsseiten (Quelltext) nach Redaktions-Platzhaltern. */
export function rechtsseitenFunde(ordner: string, basis = process.cwd()): Fund[] {
  return quelldateien(ordner).flatMap((datei) =>
    platzhalterImText(readFileSync(datei, 'utf8')).map(({ zeile, auszug }) => ({
      ort: `${path.relative(basis, datei)}:${zeile}`,
      hinweis: auszug,
    })),
  );
}

/* ---------- Beispiel-Einträge (A-046) ------------------------------------ */

/** Ein Produkt (Codelinie oder Standardartikel), wie die Prüfung es braucht. */
export interface ProduktEintrag {
  kennung: string;
  name: string;
  beispiel: boolean;
}

/** Kennungen der Musterdaten: die 52 Muster-Codelinien und die Beispielartikel aus den Standardwerten. */
export function musterKennungen(): Set<string> {
  return new Set([...defaults.codeLines(), ...defaults.standardArticles()].map((eintrag) => eintrag.id));
}

/**
 * Meldet, wenn ein Beispiel-Eintrag auf der Seite erschiene:
 * - `SM24_BEISPIELE=1` ist gesetzt (macht alle Beispiele sichtbar, nur für Tests gedacht),
 * - ein veröffentlichtes Produkt stammt aus den Musterdaten, ist aber nicht als Beispiel markiert
 *   (etwa aus einer Datenbank aus der Zeit vor A-046 oder mit entferntem Haken).
 * `eintraege` sind die veröffentlichten Produkte (ohne Entwürfe und Papierkorb).
 */
export function beispielFunde(
  eintraege: readonly ProduktEintrag[],
  env: Record<string, string | undefined> = process.env,
  muster: ReadonlySet<string> = musterKennungen(),
): Fund[] {
  const funde: Fund[] = [];
  if (beispieleSichtbar(env)) {
    funde.push({
      ort: 'Umgebung › SM24_BEISPIELE',
      hinweis: 'SM24_BEISPIELE=1 ist gesetzt. Dann wären alle Beispiel-Codelinien und -Artikel auf der Seite sichtbar und bestellbar.',
    });
  }
  for (const eintrag of eintraege) {
    if (eintrag.beispiel || !muster.has(eintrag.kennung)) continue;
    funde.push({
      ort: `Produkte › ${eintrag.kennung}`,
      hinweis: `„${eintrag.name}“ stammt aus den Musterdaten, ist aber nicht als Beispiel markiert und wäre veröffentlicht.`,
    });
  }
  return funde;
}

/* ---------- Kontaktdaten in den Inhalten (FA-27-17) ---------------------- */

/*
 * Was das Team im Admin pflegt (Seitentexte, Rubriken, Leistungsseiten, Ratgeber, Shop, Einstellungen …),
 * steht in der Datenbank. Das Prüfwerkzeug des Ausbaus (reste.mjs) liest nur Repository und Build und sieht
 * es nicht. Diese Prüfung liest die gepflegten Texte und sucht mit denselben Mustern nach Testkontakten,
 * früheren und fremden Kontaktdaten und Redaktionsresten (Vorgabe des Inhabers, Abschnitt 27: „Keine Demo
 * Daten, keine Platzhalter, keine falschen Kontaktdaten.“).
 */

/**
 * Muster wie im Prüfwerkzeug `_werkstatt/ausbau/werkzeuge/reste.mjs` (Gruppen PLATZHALTER, ALT,
 * DEMO_WOERTER, EMAIL, TELEFON und ANSCHRIFT dort), Wortlaut und Schalter gleich. Der Test
 * `livegang-kontakte-werkzeug.test.ts` liest die Listen des Werkzeugs und vergleicht; eine Änderung gehört in
 * beide Dateien. Das Werkzeug liegt außerhalb des Produkts und wird hier nicht importiert.
 * Bewusst als Regex-Literale: Das Werkzeug liest Zeichenketten dieser Datei als Text, Regex-Literale nicht.
 */
export const KONTAKT_MUSTER = {
  platzhalter: [
    // Klammern mit Wörtern, Leerzeichen, Komma, Doppelpunkt, z. B. [Ort], [PLZ], [Name, Ort], [Hersteller eintragen];
    // nicht Muster wie [A-Z], [0-9] oder [a-z], nicht Zugriffe im Code wie ART_LABEL[art] oder zuUns[carrier]
    // Ohne Verweise in Markdown: „[Kontakt](…)“ ist eine Beschriftung mit Ziel, kein Platzhalter.
    /(?<![\p{L}\d_$)\]])\[(?![A-Za-z0-9]-[A-Za-z0-9]\])\p{L}[\p{L} ,:.\-]{1,40}\](?!\()/gu,
    /(?<!\p{L})(?:TODO|XXX)(?!\p{L})/gu,
    /lorem ipsum/gi,
    /Max Mustermann|Erika Mustermann|Musterstra(?:ß|ss)e|Musterweg/gi,
    /example\.(?:org|com)/gi,
    // Wortform erlaubt: Platzhalter, Platzhaltern, Platzhaltertext
    /(?<!\p{L})Platzhalter\p{L}*/giu,
    /Firmendaten sind noch Platzhalter/gi,
  ],
  alt: [
    /Gloelstra(?:ß|ss)e/giu,
    /Langgasse\s+70(?!\d)/giu,
    // Zeiten mit oder ohne Minuten: „09:00 bis 13:00“, „9 bis 13 Uhr“, „Mo–Fr 9–13 Uhr“, „9:00 Uhr – 13:00 Uhr“
    /(?<![\d:.])0?9(?:[:.]00)?\s*(?:Uhr\s*)?(?:bis|[-‐‑‒–—])\s*13(?:[:.]00\s*(?:Uhr)?|\s*Uhr)/giu,
    /(?<![\d:.])14(?:[:.]00)?\s*(?:Uhr\s*)?(?:bis|[-‐‑‒–—])\s*17(?:[:.]00\s*(?:Uhr)?|\s*Uhr)/giu,
    /(?<!\p{L})Öffnungszeiten/giu,
    /(?<!\p{L})nach Foto(?!\p{L})/giu,
  ],
  // „Demo“ als Wortanfang (nicht Demografie, Demontage …), Testnamen der Hersteller, Kennzeichnung der Beispielartikel
  // Erreichbarkeit nur im Wortlaut des Inhabers (FA-23, R9): kein „24 Stunden geöffnet“ in gepflegten Texten
  erreichbarkeit: [
    /(?<!\d)24\s?(?:Stunden|h)\s+geöffnet/giu,
    /rund\s+um\s+die\s+Uhr\s+geöffnet/giu,
    /durchgehend\s+geöffnet/giu,
  ],
  demo: /(?<!\p{L})(?:Demo(?!gra|kra|nst|nt)|Testwerk|Musterwerk|Musterbau|Testbau|Testhersteller|\(Beispiel\))/giu,
  email: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,24}/g,
  // Inland +49 / 0049 / 0, Ausland mit Ländervorwahl; Mindestlängen in kontaktTreffer
  telefon: /(?<![\d+\-.\/:,])(?:(?:\+49(?:[ \/\-]*\(0\))?|0049|0)[ \/\-]?\d{2,}|(?:\+\d{2,3}|00\d{2,3})[ \/\-]?\d)[\d \/\-() ]{4,}\d/g,
  // Straße mit Hausnummer und fünfstelliger Postleitzahl (im Werkzeug aus STRASSE zusammengesetzt)
  anschrift: /(?<![\p{L}\-])([\p{L}\-]*(?:straße|strasse|str\.|weg|gasse|platz|allee|ring|damm|ufer|hof|chaussee))\s+(\d+[a-zA-Z]?)\s*(?:,|\bin\b)?\s*(\d{5})\s+\p{L}[\p{L}\-]+/giu,
} as const;

/** Endungen nach einem @, die eine Datei bezeichnen und keine Mailadresse (etwa icon@2x.png); wie im Werkzeug. */
export const KEINE_MAIL_ENDUNG: ReadonlySet<string> = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg', 'ico', 'css', 'js', 'mjs',
  'ts', 'tsx', 'json', 'woff', 'woff2', 'html', 'pdf']);

/** Ein gepflegter Text aus der Datenbank mit seiner Stelle im Admin. */
export interface InhaltsText {
  /** Sammlung oder Global, wie im Admin beschriftet, etwa „Seitentexte“. */
  quelle: string;
  /** Titel und Kennung des Eintrags; bei Globals leer. */
  eintrag?: string;
  /** Feld, wie im Admin beschriftet, etwa „Häufige Fragen › Nr. 2 › Antwort“. */
  feld: string;
  /** Pfad im Admin, etwa „/admin/collections/seiten/12“. */
  adresse?: string;
  text: string;
}

/** Gültige Kontaktdaten aus den Einstellungen: Telefonnummern als Ziffern, Anschriften als Vergleichsschlüssel. */
export interface GueltigeKontakte {
  telefon: ReadonlySet<string>;
  anschriften: ReadonlySet<string>;
}

export type KontaktPruefung = 'platzhalter' | 'alt' | 'erreichbarkeit' | 'demo' | 'mail' | 'telefon' | 'anschrift';

/** Bezeichnung je Prüfung in der Meldung. */
export const KONTAKT_PRUEFUNG_TITEL: Record<KontaktPruefung, string> = {
  platzhalter: 'Entwurfsrest oder Testangabe',
  alt: 'Ersetzte Angabe (frühere Anschrift, Zeit oder Bezeichnung)',
  erreichbarkeit: 'Aussage zur Erreichbarkeit nicht im Wortlaut des Inhabers (FA-23)',
  demo: 'Test- oder Beispielname',
  mail: 'Mailadresse außerhalb der eigenen Domain',
  telefon: 'Telefonnummer, die nicht in den Einstellungen steht',
  anschrift: 'Anschrift, die nicht in den Einstellungen steht',
};

export interface KontaktTreffer {
  pruefung: KontaktPruefung;
  fundstueck: string;
  index: number;
}

/** Ziffern einer Telefonangabe; +49 und 0049 werden zur 0 der Nationalnummer, „(0)“ nach +49 entfällt (wie im Werkzeug). */
export function telefonZiffern(s: string): string {
  const ohneZusatz = s.replace(/^(\+49|0049)[ \/\-]*\(0\)/, '$1');
  const kompakt = ohneZusatz.replace(/[\s/\-()]/g, '');
  if (kompakt.startsWith('+49')) return '0' + kompakt.slice(3).replace(/\D/g, '');
  if (kompakt.startsWith('0049')) return '0' + kompakt.slice(4).replace(/\D/g, '');
  return kompakt.replace(/\D/g, '');
}

/**
 * Kürzt einen Telefontreffer auf höchstens 13 Ziffern der Nationalform in ganzen Ziffernbündeln (wie im
 * Werkzeug): Eine nachfolgende Zahl („… 24 Stunden“) gehört nicht zur Nummer.
 */
export function telefonKuerzen(s: string): string {
  const kopf = /^(?:\+49(?:[ \/\-]*\(0\))?|0049|\+\d{2,3}|00\d{2,3})/.exec(s);
  // Inland: +49 oder 0049 zählt als die 0 der Nationalnummer; Ausland: die Ländervorwahl zählt nicht mit
  const inland = kopf !== null && /^(?:\+49|0049)/.test(kopf[0]);
  let out = kopf ? kopf[0] : '';
  let ziffern = inland ? 1 : 0;
  for (const teil of s.slice(out.length).match(/\d+|\D+/g) ?? []) {
    if (/^\d/.test(teil)) {
      if (ziffern + teil.length > 13) break;
      ziffern += teil.length;
    }
    out += teil;
  }
  return out.trimEnd();
}

/** Straße, Hausnummer und Postleitzahl als Vergleichsschlüssel (wie im Werkzeug). */
function anschriftSchluessel(strasse: string, nummer: string, plz: string): string {
  return (strasse + nummer).toLowerCase().replace(/ß/g, 'ss').replace(/[^\p{L}\d]/gu, '') + plz;
}

function mailFremd(adresse: string): boolean {
  const endung = (adresse.split('@')[1] ?? '').split('.').pop()?.toLowerCase() ?? '';
  // Ausnahme „dateiname“: kein Fund.
  if (KEINE_MAIL_ENDUNG.has(endung)) return false;
  return !liegtAufEigenerDomain(adresse);
}

/**
 * Alle Treffer in einem Text, noch ohne Ausnahmen. Regeln wie `pruefeText` im Werkzeug: Telefon ab zehn
 * Ziffern (Ausland ab acht) und nur, wenn die Nummer nicht in den Einstellungen steht; Anschrift nur, wenn
 * Straße, Hausnummer und Postleitzahl zu keiner Anschrift der Einstellungen passen; „tel:“ vor einer Nummer
 * zählt wie die Nummer. Mailadressen gelten nur auf der eigenen Domain (`liegtAufEigenerDomain`); das
 * Werkzeug lässt dazu Unterdomains gelten, diese Prüfung nicht.
 */
export function kontaktTreffer(text: string, gueltig: GueltigeKontakte): KontaktTreffer[] {
  const treffer: KontaktTreffer[] = [];
  const suchen = (muster: RegExp, pruefung: KontaktPruefung, passt: (m: RegExpMatchArray) => boolean = () => true) => {
    for (const m of text.matchAll(muster)) {
      if (passt(m)) treffer.push({ pruefung, fundstueck: m[0], index: m.index ?? 0 });
    }
  };
  for (const muster of KONTAKT_MUSTER.platzhalter) suchen(muster, 'platzhalter');
  for (const muster of KONTAKT_MUSTER.alt) suchen(muster, 'alt');
  for (const muster of KONTAKT_MUSTER.erreichbarkeit) suchen(muster, 'erreichbarkeit');
  suchen(KONTAKT_MUSTER.email, 'mail', (m) => mailFremd(m[0]));
  // „tel:“ vor der Nummer durch gleich viele Leerzeichen ersetzen: Die Stellen bleiben gleich.
  for (const m of text.replace(/\btel:/gi, '    ').matchAll(KONTAKT_MUSTER.telefon)) {
    const fund = telefonKuerzen(m[0]);
    const ziffern = telefonZiffern(fund);
    const ausland = /^(?:\+|00)(?!49)/.test(fund);
    if (ziffern.length >= (ausland ? 8 : 10) && !gueltig.telefon.has(ziffern)) {
      treffer.push({ pruefung: 'telefon', fundstueck: fund, index: m.index ?? 0 });
    }
  }
  suchen(KONTAKT_MUSTER.anschrift, 'anschrift', (m) => !gueltig.anschriften.has(anschriftSchluessel(m[1], m[2], m[3])));
  suchen(KONTAKT_MUSTER.demo, 'demo');
  return treffer;
}

/**
 * Erlaubte Fremdangaben, übernommen aus dem Prüfwerkzeug (reste-ausnahmen.json und Regeln in reste.mjs),
 * jede mit Grund und eigenem Test in `livegang-kontakte.test.ts`. Eine neue Ausnahme nur mit Grund und Test.
 */
export const KONTAKT_AUSNAHMEN = [
  {
    kennung: 'aufsichtsbehoerde',
    grund:
      'Anschrift der zuständigen Datenschutz-Aufsichtsbehörde (Der Hessische Beauftragte für Datenschutz und '
      + 'Informationsfreiheit) in der Datenschutzerklärung: Pflichtangabe, keine Kontaktangabe des Betriebs.',
  },
  {
    kennung: 'dateiname',
    grund: 'Nach dem @ steht eine Dateiendung (etwa bei Bildern in doppelter Auflösung): keine Mailadresse.',
  },
  {
    kennung: 'amtlicher-schluessel',
    grund:
      'Amtlicher Schlüssel aus dem Gemeindeverzeichnis (Feldname endet auf „schluessel“, nur fünf bis zwölf '
      + 'Ziffern): eine Kennung, keine Telefonnummer und kein Kundentext.',
  },
  {
    kennung: 'beispiel-eintrag',
    grund:
      'Einträge mit Haken „Beispiel“ zeigt die Seite nicht (A-046, src/lib/beispiele.ts); ob einer davon '
      + 'veröffentlicht wäre, prüft beispielFunde.',
  },
] as const;

export type KontaktAusnahme = (typeof KONTAKT_AUSNAHMEN)[number]['kennung'];

// Ausnahme „aufsichtsbehoerde“: genau diese Anschrift, mit oder ohne Komma vor der Postleitzahl.
const AUFSICHTSBEHOERDE = /^Gustav-Stresemann-Ring\s+1\s*,?\s*65189\s+Wiesbaden$/iu;

/** Greift eine erlaubte Fremdangabe für diesen Treffer? */
export function erlaubteFremdangabe(treffer: KontaktTreffer): KontaktAusnahme | null {
  if (treffer.pruefung === 'anschrift' && AUFSICHTSBEHOERDE.test(treffer.fundstueck.trim())) return 'aufsichtsbehoerde';
  return null;
}

/** Ausschnitt mit 30 Zeichen Umgebung links und rechts (wie im Werkzeug), Leerraum zusammengezogen. */
function auszug(text: string, index: number, laenge: number): string {
  const a = Math.max(0, index - 30);
  const b = Math.min(text.length, index + laenge + 30);
  const kern = text.slice(a, b).replace(/\s+/g, ' ').trim();
  return `${a > 0 ? '…' : ''}${kern}${b < text.length ? '…' : ''}`;
}

/**
 * Meldet Testkontakte, frühere und fremde Kontaktdaten und Redaktionsreste in gepflegten Texten. Je Treffer
 * ein Fund mit Sammlung, Eintrag, Feld, Fundstück, kurzem Auszug und Pfad im Admin. Liegt ein Treffer ganz
 * in einem anderen derselben Prüfung (etwa das Wort im Klammerausdruck), zählt er nicht doppelt.
 */
export function kontaktFunde(texte: readonly InhaltsText[], gueltig: GueltigeKontakte): Fund[] {
  const funde: Fund[] = [];
  for (const eintrag of texte) {
    const behalten: KontaktTreffer[] = [];
    const sortiert = kontaktTreffer(eintrag.text, gueltig)
      .filter((t) => erlaubteFremdangabe(t) === null)
      .sort((a, b) => a.index - b.index || b.fundstueck.length - a.fundstueck.length);
    for (const t of sortiert) {
      const enthalten = behalten.some((b) => b.pruefung === t.pruefung && t.index >= b.index
        && t.index + t.fundstueck.length <= b.index + b.fundstueck.length);
      if (!enthalten) behalten.push(t);
    }
    const ort = [eintrag.quelle, eintrag.eintrag, eintrag.feld].filter(Boolean).join(' › ');
    for (const t of behalten) {
      const admin = eintrag.adresse ? ` · im Admin: ${eintrag.adresse}` : '';
      funde.push({
        ort,
        hinweis: `${KONTAKT_PRUEFUNG_TITEL[t.pruefung]}: „${t.fundstueck}“ · Auszug: „${auszug(eintrag.text, t.index, t.fundstueck.length)}“${admin}`,
      });
    }
  }
  return funde;
}

/* ---------- Texte aus den Dokumenten ------------------------------------ */

/** Technische Felder: Kennungen und Adressen, Zeitstempel, Status, Dateiangaben, Rollen. Ihr Wert ist kein Kundentext. */
const TECHNISCHE_FELDER: ReadonlySet<string> = new Set([
  'id', 'kennung', 'slug', 'route', 'blockType', '_status', 'createdAt', 'updatedAt', 'publishedAt',
  'url', 'thumbnailURL', 'filename', 'mimeType', 'filesize', 'prefix', '_object_key', 'rolle', 'rollen',
]);
/**
 * Interne Felder, deren Wert nie auf der Seite erscheint: die Steuernummer (gehört nicht ins Build-Protokoll) und
 * die Notiz zur Logo-Freigabe beim Hersteller (darf die Mailadresse des Herstellers nennen, die zugestimmt hat).
 */
export const INTERNE_FELDER: ReadonlySet<string> = new Set(['steuernummer', 'freigabeNotiz']);
const ZEITSTEMPEL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;

/** Ein Text aus einem Dokument: Pfad aus Feldnamen und Zeilen (ab 0), `verweis` für das Ziel eines Verweises im Rich Text. */
export interface DokumentText {
  pfad: Array<string | number>;
  text: string;
  verweis?: boolean;
}

interface LexicalKnoten {
  type?: unknown;
  text?: unknown;
  children?: LexicalKnoten[];
  fields?: { url?: unknown } | null;
}

function istRichText(wert: unknown): wert is { root: LexicalKnoten } {
  if (!wert || typeof wert !== 'object' || Array.isArray(wert)) return false;
  const root = (wert as { root?: LexicalKnoten }).root;
  return Boolean(root) && root?.type === 'root' && Array.isArray(root.children);
}

const INLINE = new Set(['text', 'linebreak', 'tab', 'link', 'autolink']);

/** Text eines Rich-Text-Knotens: Absätze, Überschriften und Listenpunkte je eine Zeile, Text darin fortlaufend. */
function richTextZuText(knoten: LexicalKnoten): string {
  if (typeof knoten.text === 'string') return knoten.text;
  if (knoten.type === 'linebreak') return '\n';
  const kinder = knoten.children ?? [];
  const fortlaufend = kinder.every((kind) => INLINE.has(String(kind.type)));
  return kinder.map(richTextZuText).join(fortlaufend ? '' : '\n');
}

/** Ziele der Verweise in einem Rich Text (etwa mailto: oder tel:). */
function verweisZiele(knoten: LexicalKnoten): string[] {
  const eigene = typeof knoten.fields?.url === 'string' ? [knoten.fields.url] : [];
  return [...eigene, ...(knoten.children ?? []).flatMap(verweisZiele)];
}

/**
 * Alle Zeichenketten und Rich-Text-Inhalte eines Dokuments, ohne technische und interne Felder, ohne
 * Zeitstempel und ohne amtliche Schlüssel (Ausnahme „amtlicher-schluessel“). Läuft über das Dokument, nicht
 * über eine Feldliste: Ein neues Feld wird ohne Änderung hier mitgeprüft.
 */
export function dokumentTexte(dokument: unknown): DokumentText[] {
  const texte: DokumentText[] = [];
  const besuche = (wert: unknown, pfad: Array<string | number>) => {
    if (typeof wert === 'string') {
      const name = String(pfad.findLast((teil) => typeof teil === 'string') ?? '');
      if (!wert.trim() || ZEITSTEMPEL.test(wert)) return;
      if (/schluessel$/i.test(name) && /^\d{5,12}$/.test(wert.trim())) return;
      texte.push({ pfad, text: wert });
      return;
    }
    if (Array.isArray(wert)) {
      wert.forEach((element, zeile) => besuche(element, [...pfad, zeile]));
      return;
    }
    if (istRichText(wert)) {
      const text = richTextZuText(wert.root);
      if (text.trim()) texte.push({ pfad, text });
      for (const ziel of verweisZiele(wert.root)) texte.push({ pfad, text: ziel, verweis: true });
      return;
    }
    if (wert && typeof wert === 'object') {
      for (const [name, kind] of Object.entries(wert)) {
        if (TECHNISCHE_FELDER.has(name) || INTERNE_FELDER.has(name)) continue;
        besuche(kind, [...pfad, name]);
      }
    }
  };
  besuche(dokument, []);
  return texte;
}

/** Beschriftung eines Feldes, eines Reiters oder einer Sammlung; ohne Text der Name. */
function beschriftung(label: unknown, ersatz: string): string {
  if (typeof label === 'string' && label.trim()) return label;
  if (label && typeof label === 'object' && typeof (label as Record<string, unknown>).de === 'string') {
    return (label as Record<string, string>).de;
  }
  return ersatz;
}

interface FeldAngabe {
  name?: string;
  label?: unknown;
  type?: string;
  fields?: readonly unknown[];
  tabs?: ReadonlyArray<{ name?: string; label?: unknown; fields?: readonly unknown[] }>;
}

/**
 * Beschriftungen der Felder nach Namenspfad ohne Zeilen, etwa „faq.antwort“ → „Antwort“. Zeilen, Reiter
 * ohne Namen und Gruppen ohne Namen sind durchlässig; nur für die Meldung, nicht für die Auswahl der Texte.
 */
export function feldBeschriftungen(felder: readonly unknown[], karte = new Map<string, string>(), namen: string[] = []): Map<string, string> {
  for (const roh of felder) {
    const feld = roh as FeldAngabe;
    if (feld.type === 'tabs') {
      for (const reiter of feld.tabs ?? []) {
        const tiefer = reiter.name ? [...namen, reiter.name] : namen;
        if (reiter.name) karte.set(tiefer.join('.'), beschriftung(reiter.label, reiter.name));
        feldBeschriftungen(reiter.fields ?? [], karte, tiefer);
      }
      continue;
    }
    const tiefer = feld.name ? [...namen, feld.name] : namen;
    if (feld.name) karte.set(tiefer.join('.'), beschriftung(feld.label, feld.name));
    if (feld.fields) feldBeschriftungen(feld.fields, karte, tiefer);
  }
  return karte;
}

/** Feld für die Meldung, etwa „Häufige Fragen › Nr. 3 › Antwort“; Zeilen ab 1 gezählt wie im Admin. */
export function feldAnzeige(pfad: ReadonlyArray<string | number>, karte: ReadonlyMap<string, string>, verweis = false): string {
  const namen: string[] = [];
  const teile = pfad.map((teil) => {
    if (typeof teil === 'number') return `Nr. ${teil + 1}`;
    namen.push(teil);
    return karte.get(namen.join('.')) ?? teil;
  });
  return `${teile.join(' › ') || 'Eintrag'}${verweis ? ' (Verweisziel)' : ''}`;
}

/**
 * Sammlungen und Globals mit Kundentext, die die Prüfung liest. Ein Datenbanktest hält diese Listen und
 * NICHT_GEPRUEFT mit der Payload-Konfiguration vollständig: Eine neue Sammlung muss in eine der Listen.
 */
export const GEPRUEFTE_SAMMLUNGEN = [
  'seiten', 'rubriken', 'leistungsseiten', 'ratgeber', 'tutorials', 'einsatzgebiete', 'nachweise',
  'produkte', 'kategorien', 'hersteller', 'bauformen',
  'fahrzeugmarken', 'fahrzeugreihen', 'umbau-beispiele', 'autoschluessel-leistungen', 'preisregeln', 'preisgruppen',
] as const satisfies readonly CollectionSlug[];

export const GEPRUEFTE_GLOBALS = ['einstellungen', 'zylinderkatalog', 'zylindersysteme', 'richtwerte', 'systemerklaerungen'] as const satisfies readonly GlobalSlug[];

/** Sammlungen, die die Prüfung bewusst nicht liest, je mit Grund. */
export const NICHT_GEPRUEFT: Readonly<Record<string, string>> = {
  vorgaenge: 'Aufträge mit Daten der Kunden (personenbezogen).',
  partnerbetriebe: 'Partnerbewerbungen und Daten der Partnerbetriebe (personenbezogen).',
  kundendateien: 'Uploads der Kunden.',
  widerrufe: 'Widerrufserklärungen der Kunden (personenbezogen).',
  kunden: 'Kundenkonten (personenbezogen).',
  kundenlinks: 'Anmeldelinks der Kundenkonten (personenbezogen).',
  kundensitzungen: 'Anmeldungen der Kundenkonten, nur technische Angaben.',
  medien: 'Uploads (Bilder und Dateien).',
  'interne-dateien': 'Uploads (interne Dateien).',
  benutzer: 'Benutzerkonten mit Rollen und Mailadressen.',
  'webhook-ereignisse': 'Technische Ereignisse der Zahlungsanbindung.',
  orte: 'Amtlicher Ortsstamm: nur über den Import gepflegt, im Admin nur lesbar, ohne eigene Seiten.',
  sperrtage: 'Interner Grund einer Terminsperre; Kunden sehen ihn nicht.',
  bildstellen: 'Nur die Zuordnung von Bildstelle und Foto aus den Medien, kein eigener Text (FA-INHALT-04).',
};

/**
 * Liest die gepflegten Texte der Sammlungen und Globals aus GEPRUEFTE_SAMMLUNGEN und GEPRUEFTE_GLOBALS:
 * bei Sammlungen mit Entwürfen nur Veröffentlichtes, ohne Papierkorb, ohne Beispiel-Einträge
 * (Ausnahme „beispiel-eintrag“).
 */
export async function inhaltsTexte(payload: Payload): Promise<InhaltsText[]> {
  const admin = payload.config.routes?.admin ?? '/admin';
  const texte: InhaltsText[] = [];
  for (const slug of GEPRUEFTE_SAMMLUNGEN) {
    const sammlung = payload.collections[slug].config;
    const karte = feldBeschriftungen(sammlung.fields);
    const quelle = beschriftung(sammlung.labels?.plural, slug);
    const titelFeld = sammlung.admin?.useAsTitle;
    const mitEntwuerfen = typeof sammlung.versions === 'object' && Boolean(sammlung.versions?.drafts);
    const { docs } = await payload.find({
      collection: slug,
      depth: 0,
      pagination: false,
      overrideAccess: true,
      ...(mitEntwuerfen ? { where: { _status: { equals: 'published' } } } : {}),
    });
    for (const dokument of docs as unknown as Array<Record<string, unknown>>) {
      if (dokument.beispiel === true) continue;
      const titel = titelFeld && typeof dokument[titelFeld] === 'string' ? String(dokument[titelFeld]).trim() : '';
      const eintrag = titel ? `„${titel}“ (ID ${String(dokument.id)})` : `ID ${String(dokument.id)}`;
      for (const { pfad, text, verweis } of dokumentTexte(dokument)) {
        texte.push({ quelle, eintrag, feld: feldAnzeige(pfad, karte, verweis), adresse: `${admin}/collections/${slug}/${String(dokument.id)}`, text });
      }
    }
  }
  for (const slug of GEPRUEFTE_GLOBALS) {
    const global = payload.config.globals.find((eintrag) => eintrag.slug === slug);
    const karte = feldBeschriftungen(global?.fields ?? []);
    const quelle = beschriftung(global?.label, slug);
    const dokument = await payload.findGlobal({ slug, depth: 0, overrideAccess: true });
    for (const { pfad, text, verweis } of dokumentTexte(dokument)) {
      texte.push({ quelle, feld: feldAnzeige(pfad, karte, verweis), adresse: `${admin}/globals/${slug}`, text });
    }
  }
  return texte;
}

/**
 * Gültige Kontaktdaten aus dem Global „Einstellungen“ wie im Werkzeug: jede Telefonnummer in einem seiner
 * Texte, jede Anschrift darin und die Anschriften von Firma und Standort aus Straße, PLZ und Ort.
 */
export function gueltigeKontakte(einstellungen: unknown): GueltigeKontakte {
  const texte: string[] = [];
  const sammeln = (wert: unknown) => {
    if (typeof wert === 'string') texte.push(wert);
    else if (Array.isArray(wert)) wert.forEach(sammeln);
    else if (wert && typeof wert === 'object') Object.values(wert).forEach(sammeln);
  };
  sammeln(einstellungen);
  const firma = ((einstellungen as { firma?: Record<string, unknown> } | null)?.firma ?? {}) as Record<string, unknown>;
  for (const stelle of [firma, (firma.standort ?? {}) as Record<string, unknown>]) {
    const { strasse, plz, ort } = stelle;
    if (typeof strasse === 'string' && typeof plz === 'string' && typeof ort === 'string' && strasse && plz && ort) {
      texte.push(`${strasse}, ${plz} ${ort}`);
    }
  }
  const telefon = new Set<string>();
  for (const text of texte) {
    for (const m of text.matchAll(KONTAKT_MUSTER.telefon)) {
      telefon.add(telefonZiffern(m[0]));
      telefon.add(telefonZiffern(telefonKuerzen(m[0])));
    }
  }
  const anschriften = new Set<string>();
  for (const m of texte.join('\n').matchAll(KONTAKT_MUSTER.anschrift)) anschriften.add(anschriftSchluessel(m[1], m[2], m[3]));
  return { telefon, anschriften };
}
