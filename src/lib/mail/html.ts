/* ==========================================================================
   Mailgerüst
   Jede Mail entsteht aus denselben Bausteinen als HTML und als reiner Text.
   Oben steht immer derselbe Kopf (REQ-55): Bereich, Art des Vorgangs und die
   Vorgangsnummer; daraus entsteht auch der Betreff. HTML: Tabellen mit
   Inline-Stilen, höchstens 600 px breit, Wortmarke als Text, keine externen
   Bilder, kein Tracking (Bausteine: html-bausteine.ts, Farben: gestaltung.ts).
   Ohne 'server-only' und nur mit relativen Importen (Backend-Hooks).
   ========================================================================== */

import { enthaeltPlatzhalter, istPlatzhalter } from '../platzhalter';
import { standort } from '../rechtliches/firma';
import type { CompanyProfile } from '../types';
import { FARBE, REGELN, SCHRIFT } from './gestaltung';
import { ABSATZ, TABELLE, bausteinHtml, escapeHtml, kopfHtml, sichereUrl, wortmarke } from './html-bausteine';

export { escapeHtml } from './html-bausteine';

export interface MailInhalt {
  betreff: string;
  html: string;
  text: string;
}

export type Baustein =
  | { art: 'absatz'; text: string }
  | { art: 'ueberschrift'; text: string }
  /** Angaben als zweispaltige Tabelle, am Telefon untereinander. */
  | { art: 'felder'; zeilen: Array<[string, string]> }
  | { art: 'knopf'; href: string; label: string }
  | { art: 'hinweis'; titel?: string; text: string }
  /** Nachricht des Teams, abgesetzt dargestellt. */
  | { art: 'nachricht'; titel: string; text: string };

/** Kopf jeder Mail: woher die Anfrage kommt und welcher Vorgang es ist. */
export interface Mailkopf {
  /** Bereich oder Formular, erste Zeile der Mail: „Schlüssel nach Code“. */
  bereich: string;
  /** Art des Vorgangs: „Bestellung“, „Anfrage“ … */
  art: string;
  /** Vorgangsnummer; fehlt nur, wenn es keine gibt. */
  nummer?: string;
}

export interface Mailgeruest {
  kopf: Mailkopf;
  /** Worum es geht, kurz: „Zahlung erhalten“. Bereich und Nummer ergänzt `betreffAus`. */
  anlass: string;
  /** Vorschauzeile im Postfach (nicht sichtbar im Text); ohne Angabe der erste Absatz. */
  vorschau?: string;
  anrede: string;
  bausteine: Baustein[];
  /** Für den Fuß: nur mit echten Firmendaten. */
  firma?: CompanyProfile;
  /** Absolute Adresse der Seite (ohne Schrägstrich am Ende). */
  site: string;
}

/* ---------- Betreff ------------------------------------------------------ */

/** Damit Bereich und Nummer immer ganz im Betreff stehen (Grenze des Versands: 200 Zeichen). */
const ANLASS_HOECHSTENS = 140;

/** „Schlüssel nach Code: Zahlung erhalten (SM24-B-2026-0007)“; was der Anlass schon nennt, steht nicht doppelt. */
export function betreffAus(kopf: Mailkopf, anlass: string): string {
  const voll = anlass.trim();
  const text = voll.length > ANLASS_HOECHSTENS ? `${voll.slice(0, ANLASS_HOECHSTENS - 1).trimEnd()}…` : voll;
  const bereich = text.startsWith(kopf.bereich) ? '' : `${kopf.bereich}: `;
  const nummer = kopf.nummer && !text.includes(kopf.nummer) ? ` (${kopf.nummer})` : '';
  return `${bereich}${text}${nummer}`;
}

/** Vorschauzeile: die eigene oder der Anfang des ersten Absatzes. */
function vorschauVon(geruest: Mailgeruest): string {
  const erster = geruest.bausteine.find((b) => b.art === 'absatz')?.text ?? '';
  const text = (geruest.vorschau ?? erster).replace(/\s+/g, ' ').trim();
  return `${text.charAt(0).toUpperCase()}${text.slice(1, 140)}`;
}

/* ---------- Anrede ------------------------------------------------------- */

/**
 * Nur Buchstaben (auch Umlaute und Akzente), Leerzeichen, Bindestrich und
 * Apostroph. Ziffern, Punkte und Adressen fallen heraus: Der Name kommt aus
 * dem Formular und ginge sonst als beliebiger Text an eine frei wählbare
 * Adresse — unsere Domain würde zum Werbe- oder Phishing-Verteiler.
 */
const NAME = /^\p{L}[\p{L}\p{M} '’-]*$/u;

export function sichererName(vorname: string | undefined, nachname: string | undefined): string | null {
  const name = [vorname, nachname]
    .map((teil) => (teil ?? '').trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .join(' ');
  if (!name || name.length > 60 || name.includes('://')) return null;
  return NAME.test(name) ? name : null;
}

/** „Guten Tag Erika Muster,“ — oder neutral „Guten Tag,“. */
export function anrede(kontakt: { firstName?: string; lastName?: string } | undefined): string {
  const name = kontakt ? sichererName(kontakt.firstName, kontakt.lastName) : null;
  return name ? `Guten Tag ${name},` : 'Guten Tag,';
}

/* ---------- Fuß ---------------------------------------------------------- */

/**
 * Firmendaten nur, wenn sie echt sind — nie mit „[Platzhalter …]“. Nach dem
 * Firmensitz die Werkstatt, falls sie woanders liegt (Erg. Leitfaden §1:
 * Kundinnen und Kunden kommen zur Werkstatt).
 */
function firmenzeilen(firma: CompanyProfile | undefined): string[] {
  if (!firma || firma.isPlaceholder) return [];
  const werkstatt = standort(firma);
  const zeilen = [
    firma.legalName,
    firma.street,
    [firma.postalCode, firma.city].filter(Boolean).join(' '),
    werkstatt ? `${werkstatt.label}: ${werkstatt.street}, ${werkstatt.postalCode} ${werkstatt.city}` : '',
    firma.phone ? `Telefon ${firma.phone}` : '',
    firma.email ? `E-Mail ${firma.email}` : '',
    firma.vatId ? `USt-IdNr. ${firma.vatId}` : '',
  ].filter((zeile) => zeile && !istPlatzhalter(zeile) && !enthaeltPlatzhalter(zeile));
  return zeilen;
}

/* ---------- HTML --------------------------------------------------------- */

function fussHtml(geruest: Mailgeruest): string {
  const zeilen = firmenzeilen(geruest.firma);
  const link = (pfad: string, label: string) =>
    `<a class="leise" href="${sichereUrl(`${geruest.site}${pfad}`)}" style="display:inline-block;padding:10px 16px 10px 0;color:${FARBE.leise};">${label}</a>`;
  return (
    `<tr><td class="rand linie leise" style="padding:20px 20px 14px;border-top:1px solid ${FARBE.haarlinie};font-size:14px;line-height:1.6;color:${FARBE.leise};">`
    + (zeilen.length ? `${zeilen.map(escapeHtml).join('<br>')}<br>` : '')
    + link('/rechtliches/impressum', 'Impressum')
    + link('/rechtliches/datenschutz', 'Datenschutz')
    + '</td></tr>'
  );
}

function html(geruest: Mailgeruest, betreff: string): string {
  return (
    '<!doctype html><html lang="de"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">'
    + `<title>${escapeHtml(betreff)}</title>${REGELN}</head>`
    + `<body class="grund" style="margin:0;padding:0;background-color:${FARBE.grund};">`
    + `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(vorschauVon(geruest))}</div>`
    + `${TABELLE} width="100%" class="grund" bgcolor="${FARBE.grund}" style="background-color:${FARBE.grund};"><tr><td class="aussen" align="center" style="padding:12px 8px;">`
    // Outlook am Rechner kennt keine Höchstbreite: dort hält eine feste Tabelle die 600 px.
    + '<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->'
    + `${TABELLE} width="100%" class="blatt" bgcolor="${FARBE.blatt}" style="max-width:600px;text-align:left;background-color:${FARBE.blatt};border:1px solid ${FARBE.haarlinie};border-radius:16px;font-family:${SCHRIFT};word-break:break-word;overflow-wrap:anywhere;">`
    + kopfHtml(geruest.kopf)
    + '<tr><td class="rand" style="padding:24px 20px 12px;">'
    + `<p class="text" style="margin:0 0 16px;${ABSATZ}">${escapeHtml(geruest.anrede)}</p>`
    + geruest.bausteine.map(bausteinHtml).join('')
    + `<p class="text" style="margin:8px 0 16px;${ABSATZ}">Viele Grüße<br>Ihr Team von ${wortmarke('marke', FARBE.marke)}</p>`
    + '</td></tr>'
    + fussHtml(geruest)
    + '</table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>'
  );
}

/* ---------- Text --------------------------------------------------------- */

function bausteinText(baustein: Baustein): string {
  switch (baustein.art) {
    case 'absatz':
      return baustein.text;
    case 'ueberschrift':
      return `${baustein.text}\n${'-'.repeat(Math.min(baustein.text.length, 60))}`;
    case 'felder':
      return baustein.zeilen.map(([label, wert]) => `${label}: ${wert}`).join('\n');
    case 'knopf':
      return `${baustein.label}:\n${baustein.href}`;
    case 'hinweis':
      return baustein.titel ? `${baustein.titel}\n${baustein.text}` : baustein.text;
    case 'nachricht':
      return `${baustein.titel}:\n${baustein.text}`;
  }
}

function text(geruest: Mailgeruest): string {
  const { bereich, art, nummer } = geruest.kopf;
  return [
    `${bereich} · ${art}`,
    ...(nummer ? [`Vorgangsnummer: ${nummer}`] : []),
    'SCHLÜSSELMACHER24',
    '',
    geruest.anrede,
    '',
    ...geruest.bausteine.map((b) => `${bausteinText(b)}\n`),
    'Viele Grüße',
    'Ihr Team von SCHLÜSSELMACHER24',
    '',
    '--',
    ...firmenzeilen(geruest.firma),
    `Impressum: ${geruest.site}/rechtliches/impressum`,
    `Datenschutz: ${geruest.site}/rechtliches/datenschutz`,
  ].join('\n');
}

/** Baut Betreff, HTML und Text aus denselben Angaben. */
export function baueMail(geruest: Mailgeruest): MailInhalt {
  const betreff = betreffAus(geruest.kopf, geruest.anlass);
  return { betreff, html: html(geruest, betreff), text: text(geruest) };
}
