/*
 * Qualitätsprüfung der Großstadt-Hubs (Auftrag „Lokal“, R2, R3, R4, R9, R11, AUFTRAG Abschnitt 14). Ein Hub besteht nur,
 * wenn jede Aussage belegt ist, kein Sperrwort vorkommt (Notdienst, Anfahrts- und Reaktionszeiten, Floskeln,
 * Gedankenstriche), die Informationsgewinn-Probe dokumentiert ist und sein Text keinem anderen Hub gleicht.
 *
 * Die Prüfung macht nichts indexierbar: Das entscheidet allein `stadtIndexierbar`. Sie läuft als Test über alle Hubs
 * (pruefung.test.ts), damit kein schwacher Hub ins Repository kommt. Reine Funktionen, nur relative Importe.
 */

import { FAKTEN_TEILE, hubTexte, unbelegteStellen, verwendeteBelege, verwendeteTeilArten } from './inhalt';
import type { StadtHub, TeilArt } from './typen';

export { hubTexte, verwendeteBelege } from './inhalt';

/** Höchste Ähnlichkeit (Jaccard der Wort-Trigramme) zwischen den Texten zweier Hubs. */
export const TEXTGLEICHHEIT_GRENZE = 0.12;

/**
 * Längstes Wort ohne Trennstelle (Leerzeichen, Schrägstrich, Bindestrich). Ein längeres bricht bei 320 px nicht um und
 * schiebt die Seite seitlich (Welle 16: „Landeserschwerniszulagenverordnung“ im Fließtext).
 */
export const WORT_HOECHSTLAENGE = 32;

/** Mindestzahl der Punkte der Informationsgewinn-Probe. */
export const INFORMATIONSGEWINN_MINDESTENS = 3;

/** Teile, ohne die ein Hub nicht ehrlich ist: was es gibt (mit Nachweis, R13), und woher es kommt. */
export const PFLICHT_TEILE: readonly TeilArt[] = ['wege', 'werkstatt'];

/**
 * Leistungsseiten, die Arbeiten vor Ort beschreiben (Gegenprüfungen Welle 1 und 2). Ein Hub ohne Einsatz vor Ort verweist nur
 * mit einer Erklärung dorthin, die sagt, dass es diese Arbeit in der Stadt nicht gibt (R9, UWG).
 */
const LEISTUNGSSEITEN_VOR_ORT = /^\/(tuer-und-schliesstechnik\/|elektronische-zutrittsloesungen(\/|$))/;

/** Anker, die die Seite selbst vergibt; kein Abschnitt darf sie verwenden. */
const BELEGTE_ANKER = /^(quellen|inhalt-titel|beleg-.*|.*-titel)$/;

/** Gestalt eines Hubs: Teile je Abschnitt in Reihenfolge. Zwei Hubs mit gleicher Gestalt sind eine Vorlage, keine eigene Seite. */
export function hubGestalt(hub: StadtHub): string {
  return hub.abschnitte.map((abschnitt) => abschnitt.teile.map((teil) => teil.art).join('+')).join(' | ');
}

/** Überschrift in Vergleichsform: klein, Ortsnamen durch einen Platzhalter ersetzt. */
function titelForm(titel: string, ortsnamen: readonly string[]): string {
  let form = titel.normalize('NFKC').toLowerCase();
  for (const name of [...ortsnamen].map((n) => n.toLowerCase()).sort((a, b) => b.length - a.length)) form = form.split(name).join('ortsname');
  return form.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

/**
 * Sperrmuster für Hub-Texte. Verboten sind Versprechen, die eine Werkstatt in Wetzlar für eine andere Stadt nicht halten
 * kann (Notdienst, Anfahrt, Reaktionszeit, Einsatz vor Ort), Telefonnummern (Ortsvorwahlen), Floskeln nach Abschnitt 14
 * und Satzzeichen, die der Stil verbietet.
 */
export const SPERRMUSTER: ReadonlyArray<{ muster: RegExp; grund: string }> = [
  { muster: /notdienst/i, grund: 'Notdienst wird für die Stadt nicht angeboten.' },
  { muster: /notöffnung|türöffnung|aussperr/i, grund: 'Türöffnungen vor Ort werden für die Stadt nicht angeboten.' },
  { muster: /reaktionszeit|anfahrtszeit|in \d+ minuten|minuten vor ort|sofort vor ort/i, grund: 'Anfahrts- oder Reaktionszeit.' },
  { muster: /schlüsseldienst\s+[\p{Lu}][\p{L}-]*\s+vor\s+ort/iu, grund: '„Schlüsseldienst … vor Ort“.' },
  { muster: /rund um die uhr|24\s*\/\s*7|24 stunden/i, grund: 'Zeitangabe rund um die Uhr gehört nur in die Komponente Erreichbarkeit.' },
  { muster: /\b0\d{2,4}[\s/-]?\d{3,}/, grund: 'Telefonnummer oder Ortsvorwahl.' },
  { muster: /[–—]/, grund: 'Gedankenstrich.' },
  { muster: /!/, grund: 'Ausrufezeichen.' },
  {
    muster:
      /willkommen|entdecken sie|erleben sie|lassen sie sich|maßgeschneidert|ganzheitlich|innovativ|nahtlos|mehrwert|herzstück|ihr partner für|ihr experte für|ihr zuverlässiger|professionell und kompetent|mit leidenschaft|qualität, die überzeugt|auf höchstem niveau|im herzen von/i,
    grund: 'Floskel (AUFTRAG Abschnitt 14).',
  },
  { muster: /kunde[n]? (von uns|unser)|zu unseren kunden|unsere kunden in/i, grund: 'Andeutung einer Kundenbeziehung.' },
];

/** Wort-Trigramme eines Textes, klein, Ortsnamen durch einen Platzhalter ersetzt. */
export function hubTrigramme(texte: readonly string[], ortsnamen: readonly string[]): Set<string> {
  let text = texte.join(' ').normalize('NFKC').toLowerCase();
  for (const name of [...ortsnamen].map((n) => n.toLowerCase()).sort((a, b) => b.length - a.length)) {
    text = text.split(name).join(' ortsname ');
  }
  const woerter = text.match(/[\p{L}\p{N}]+/gu) ?? [];
  const menge = new Set<string>();
  for (let i = 0; i + 2 < woerter.length; i += 1) menge.add(`${woerter[i]} ${woerter[i + 1]} ${woerter[i + 2]}`);
  return menge;
}

/** Jaccard-Ähnlichkeit zweier Mengen (0 bis 1). */
export function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let gemeinsam = 0;
  for (const t of a) if (b.has(t)) gemeinsam += 1;
  return gemeinsam / (a.size + b.size - gemeinsam);
}

/** Anzahl der Sätze eines kurzen Textes (Punkt, Fragezeichen oder Doppelpunkt am Satzende nicht mitgezählt). */
function saetze(text: string): number {
  return text.split(/(?<=[.?])\s+/).filter((s) => s.trim().length > 0).length;
}

/**
 * Gründe, warum ein Hub die Qualitätsprüfung nicht besteht; leer heißt bestanden. `alle` sind alle Hubs (für die
 * Textgleichheit), `ortsnamen` liefert je Hub die Namen, die beim Vergleich als Platzhalter gelten.
 */
export function hubGruende(hub: StadtHub, alle: readonly StadtHub[], ortsnamen: (hub: StadtHub) => string[] = () => []): string[] {
  const gruende: string[] = [];

  // Gliederung: eigene Abschnitte mit gültigen, eindeutigen Ankern, Pflichtteile genau einmal (R13, ehrliche Herkunft).
  const ids = hub.abschnitte.map((abschnitt) => abschnitt.id);
  if (new Set(ids).size !== ids.length) gruende.push('Ein Abschnittsanker steht doppelt.');
  for (const id of ids) {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || BELEGTE_ANKER.test(id)) gruende.push(`Abschnittsanker „${id}“ ist ungültig oder von der Seite belegt.`);
  }
  const arten = hub.abschnitte.flatMap((abschnitt) => abschnitt.teile.map((teil) => teil.art));
  const vorhanden = verwendeteTeilArten(hub);
  for (const pflicht of PFLICHT_TEILE) {
    if (!vorhanden.has(pflicht)) gruende.push(`Pflichtteil „${pflicht}“ fehlt.`);
  }
  for (const fakt of FAKTEN_TEILE) {
    if (arten.filter((art) => art === fakt).length > 1) gruende.push(`Teil „${fakt}“ steht mehr als einmal auf der Seite.`);
  }
  for (const abschnitt of hub.abschnitte) {
    if (abschnitt.teile.length === 0) gruende.push(`Abschnitt „${abschnitt.titel}“ ist leer.`);
    for (const teil of abschnitt.teile) {
      if (teil.art === 'tabelle' && teil.zeilen.some((zeile) => zeile.zellen.length !== teil.spalten.length)) {
        gruende.push(`Tabelle „${teil.titel}“: Zeile mit falscher Spaltenzahl.`);
      }
      if (teil.art === 'regeln' && new Set(teil.regeln.map((regel) => `${regel.fundstelle}|${regel.geltung}`)).size !== teil.regeln.length) {
        gruende.push(`Abschnitt „${abschnitt.titel}“: zwei Regeln mit gleicher Fundstelle und Geltung.`);
      }
      if (teil.art === 'verweis' && LEISTUNGSSEITEN_VOR_ORT.test(teil.href) && !(teil.erklaerung && /vor Ort/.test(teil.erklaerung) && /\bnicht\b/.test(teil.erklaerung))) {
        gruende.push(`Verweis „${teil.text}“ führt auf eine Seite mit Arbeiten vor Ort, ohne zu sagen, dass es sie hier nicht gibt (R9).`);
      }
    }
  }
  const belegteAbschnitte = hub.abschnitte.filter((abschnitt) => abschnitt.teile.some((teil) => !FAKTEN_TEILE.includes(teil.art) && teil.art !== 'zwischentitel' && teil.art !== 'einschaetzung' && teil.art !== 'verweis'));
  if (belegteAbschnitte.length < 2) gruende.push('Weniger als zwei Abschnitte mit eigenem, belegtem Inhalt (R3).');

  if (hub.informationsgewinn.length < INFORMATIONSGEWINN_MINDESTENS) {
    gruende.push(`Informationsgewinn-Probe: ${hub.informationsgewinn.length} von mindestens ${INFORMATIONSGEWINN_MINDESTENS} Punkten.`);
  }
  // Drei Sätze unter der H1 (AUFTRAG Abschnitt 13); den dritten setzt die Seite aus den Vor-Ort-Wegen.
  if (saetze(hub.kurzantwort) > 2) gruende.push('Kurzantwort länger als zwei Sätze (der dritte kommt aus den Vor-Ort-Wegen).');

  for (const stelle of unbelegteStellen(hub)) gruende.push(`Ohne Beleg: ${stelle}.`);
  const bekannt = new Set(hub.belege.map((b) => b.id));
  const verwendet = verwendeteBelege(hub);
  for (const id of verwendet) if (!bekannt.has(id)) gruende.push(`Beleg „${id}“ fehlt in der Belegliste.`);
  for (const beleg of hub.belege) {
    if (!verwendet.includes(beleg.id)) gruende.push(`Beleg „${beleg.id}“ wird nirgends verwendet.`);
    if (!/^https:\/\/[^\s]+$/.test(beleg.url)) gruende.push(`Beleg „${beleg.id}“: Adresse ist keine https-Adresse.`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(beleg.abgerufen) || beleg.abgerufen > hub.stand) {
      gruende.push(`Beleg „${beleg.id}“: Abrufdatum fehlt oder liegt nach dem Redaktionsstand.`);
    }
    if (['gesetz', 'verordnung', 'satzung', 'richtlinie'].includes(beleg.art) && !beleg.gebiet) gruende.push(`Beleg „${beleg.id}“: Rechtsquelle ohne Geltungsgebiet.`);
  }

  const texte = hubTexte(hub);
  for (const { muster, grund } of SPERRMUSTER) {
    const treffer = texte.find((t) => muster.test(t));
    if (treffer) gruende.push(`Sperrwort: ${grund} („${treffer.slice(0, 60)}“)`);
  }

  const langesWort = texte.flatMap((t) => t.split(/[\s/-]+/)).find((wort) => wort.replace(/[.,;:()„“"]/g, '').length > WORT_HOECHSTLAENGE);
  if (langesWort) gruende.push(`Wort mit mehr als ${WORT_HOECHSTLAENGE} Zeichen bricht am Telefon nicht um („${langesWort}“).`);

  const eigene = hubTrigramme(texte, ortsnamen(hub));
  for (const andere of alle) {
    if (andere.slug === hub.slug) continue;
    const aehnlich = jaccard(eigene, hubTrigramme(hubTexte(andere), ortsnamen(andere)));
    if (aehnlich > TEXTGLEICHHEIT_GRENZE) {
      gruende.push(`Text gleicht dem Hub „${andere.slug}“ zu ${Math.round(aehnlich * 100)} % (Grenze ${Math.round(TEXTGLEICHHEIT_GRENZE * 100)} %).`);
    }
    // Eigene Struktur je Stadt: keine gleiche Gliederung, keine gleiche Abschnittsüberschrift (bis auf den Ortsnamen).
    if (hubGestalt(andere) === hubGestalt(hub)) gruende.push(`Gliederung gleicht dem Hub „${andere.slug}“.`);
    const fremdeTitel = new Set(andere.abschnitte.map((abschnitt) => titelForm(abschnitt.titel, ortsnamen(andere))));
    for (const abschnitt of hub.abschnitte) {
      if (fremdeTitel.has(titelForm(abschnitt.titel, ortsnamen(hub)))) gruende.push(`Überschrift „${abschnitt.titel}“ gleicht einer Überschrift im Hub „${andere.slug}“.`);
    }
  }
  return gruende;
}
