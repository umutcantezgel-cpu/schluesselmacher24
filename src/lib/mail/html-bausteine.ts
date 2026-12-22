/* ==========================================================================
   Bausteine einer Mail als HTML: Tabellen mit Inline-Stilen, die Klassen
   greifen nur in Programmen, die die Regeln im Kopf lesen (gestaltung.ts).
   Jeder Wert geht durch `escapeHtml`. Nur relative Importe (Backend-Hooks).
   ========================================================================== */

import { FARBE, MONO } from './gestaltung';
import type { Baustein, Mailkopf } from './html';

const ERSATZ: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Text für HTML unschädlich machen — für jeden Wert, der in eine Mail kommt. */
export function escapeHtml(wert: string): string {
  return wert.replace(/[&<>"']/g, (zeichen) => ERSATZ[zeichen]);
}

/** Zeilenumbrüche bleiben sichtbar. */
function mehrzeilig(text: string): string {
  return escapeHtml(text).replace(/\r?\n/g, '<br>');
}

/** Nur http(s)-Links in Knöpfen. */
export function sichereUrl(href: string): string {
  return /^https?:\/\//i.test(href) ? escapeHtml(href) : '#';
}

export const TABELLE = '<table role="presentation" cellpadding="0" cellspacing="0" border="0"';
export const ABSATZ = `font-size:16px;line-height:1.6;color:${FARBE.text};`;

export function wortmarke(klasse: 'marke' | 'marke-band', farbe: string): string {
  return `<strong>SCHLÜSSELMACHER<span class="${klasse}" style="color:${farbe};">24</span></strong>`;
}

/** Absatz; eine Aufzählung („• …“, „– …“ je Zeile) bekommt einen hängenden Einzug. */
function absatzHtml(text: string): string {
  const zeilen = text.split(/\r?\n/);
  if (zeilen.length < 2 || !zeilen.every((zeile) => /^[•–] /.test(zeile))) {
    return `<p class="text" style="margin:0 0 16px;${ABSATZ}">${mehrzeilig(text)}</p>`;
  }
  const punkt = `<p class="text" style="margin:0 0 6px;padding-left:14px;text-indent:-14px;${ABSATZ}">`;
  return `<div style="margin:0 0 16px;">${zeilen.map((zeile) => `${punkt}${escapeHtml(zeile)}</p>`).join('')}</div>`;
}

const BETRAG = /^[\d.]+,\d{2}\s€$/;

/** Angaben Zeile für Zeile. Lauter Beträge stehen rechts in derselben Zeile; sonst rutscht der Wert am Telefon unter seinen Namen. */
function felderHtml(zeilen: Array<[string, string]>): string {
  const betraege = zeilen.every(([, wert]) => BETRAG.test(wert));
  const linie = `border-bottom:1px solid ${FARBE.haarlinie};`;
  const name = `<td class="${betraege ? '' : 'name '}leise linie" valign="top"${betraege ? '' : ' width="40%"'} style="padding:10px 16px 10px 0;${linie}font-size:15px;line-height:1.5;color:${FARBE.leise};">`;
  const wert = `<td class="${betraege ? '' : 'wert '}text linie" valign="top"${betraege ? ' align="right"' : ''} style="padding:10px 0;${linie}font-size:16px;line-height:1.45;color:${FARBE.text};${betraege ? 'white-space:nowrap;' : ''}">`;
  return (
    `${TABELLE} width="100%" class="linie" style="margin:4px 0 24px;border-top:1px solid ${FARBE.haarlinie};">`
    + zeilen.map(([label, text]) => `<tr>${name}${escapeHtml(label)}</td>${wert}${mehrzeilig(text)}</td></tr>`).join('')
    + '</table>'
  );
}

export function bausteinHtml(baustein: Baustein): string {
  switch (baustein.art) {
    case 'absatz':
      return absatzHtml(baustein.text);
    case 'ueberschrift':
      return `<h2 class="text" style="margin:28px 0 12px;font-size:19px;line-height:1.35;font-weight:700;color:${FARBE.text};">${escapeHtml(baustein.text)}</h2>`;
    case 'felder':
      return felderHtml(baustein.zeilen);
    case 'knopf':
      return (
        `${TABELLE} style="margin:8px 0 24px;"><tr>`
        + `<td class="knopf" bgcolor="${FARBE.knopf}" style="background-color:${FARBE.knopf};border-radius:10px;">`
        + `<a class="auf-knopf" href="${sichereUrl(baustein.href)}" style="display:inline-block;padding:13px 24px;font-size:16px;line-height:1.4;font-weight:600;color:${FARBE.aufKnopf};text-decoration:none;">${escapeHtml(baustein.label)}</a>`
        + '</td></tr></table>'
      );
    case 'hinweis':
      return (
        `${TABELLE} width="100%" style="margin:4px 0 24px;"><tr>`
        + `<td class="hinweis kante text" bgcolor="${FARBE.hinweis}" style="padding:14px 16px;background-color:${FARBE.hinweis};border-left:4px solid ${FARBE.band};${ABSATZ}">`
        + (baustein.titel ? `<strong>${escapeHtml(baustein.titel)}</strong><br>` : '')
        + `${mehrzeilig(baustein.text)}</td></tr></table>`
      );
    case 'nachricht':
      return (
        `${TABELLE} width="100%" style="margin:4px 0 24px;"><tr>`
        + `<td class="linie text" style="padding:14px 16px;border:1px solid ${FARBE.haarlinie};border-radius:10px;${ABSATZ}">`
        + `<strong>${escapeHtml(baustein.titel)}</strong><br>`
        + `${mehrzeilig(baustein.text)}</td></tr></table>`
      );
  }
}

/** Bereich groß auf dem blauen Band, darunter Art und Wortmarke, dann die Nummer zum Kopieren (ein Tipp markiert sie ganz). */
export function kopfHtml({ bereich, art, nummer }: Mailkopf): string {
  return (
    `<tr><td class="band rand" bgcolor="${FARBE.band}" style="padding:22px 20px 20px;background-color:${FARBE.band};border-radius:15px 15px 0 0;">`
    + `<h1 style="margin:0;font-size:26px;line-height:1.2;font-weight:700;letter-spacing:-0.01em;color:${FARBE.aufBand};">${escapeHtml(bereich)}</h1>`
    + `<p class="leise-band" style="margin:6px 0 0;font-size:15px;line-height:1.5;color:${FARBE.leiseAufBand};">`
    + `<span style="display:inline-block;margin-right:12px;">${escapeHtml(art)}</span> ${wortmarke('marke-band', FARBE.markeAufBand)}</p>`
    + '</td></tr>'
    + (nummer
      ? `<tr><td class="rand linie" style="padding:16px 20px;border-bottom:1px solid ${FARBE.haarlinie};">`
        + `<p class="leise" style="margin:0;font-size:15px;line-height:1.5;color:${FARBE.leise};">Vorgangsnummer</p>`
        + `<p class="text" style="margin:2px 0 0;font-family:${MONO};font-size:24px;line-height:1.3;font-weight:700;color:${FARBE.text};-webkit-user-select:all;user-select:all;">${escapeHtml(nummer)}</p>`
        + '</td></tr>'
      : '')
  );
}
