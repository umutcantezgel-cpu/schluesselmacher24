/*
 * Code anfragen (FA-11-17, A-046): Wer einen Code hat, der zu keinem Produkt passt, oder solange es
 * noch keine Codeprodukte gibt, fragt ihn über die allgemeine Anfrage an (Thema
 * „schluessel-nach-code“). Pflicht sind der Hersteller, der Code wie aufgedruckt, die Stückzahl und
 * die Bestätigung der Berechtigung (R13). Das System und Fotos von Schlüssel und Schloss sind
 * freiwillig (REQ-14, REQ-15). Wer eine Sicherungskarte angibt, lädt beide Seiten hoch (REQ-18).
 *
 * Reine Funktionen ohne Seiteneffekte, im Browser und auf dem Server nutzbar.
 */

import { ANDERER_HERSTELLER, herstellerAusText } from '@/lib/schluessel-hersteller';
import { slugify } from '@/lib/slug';
import type { SummarySection } from '@/lib/types';
import { KARTEN_LABEL, kartenAntwort, type KartenAntwort } from '@/lib/wege/nachweis';

/** Thema der allgemeinen Anfrage für Codes (gleich dem Bereich). */
export const CODE_ANFRAGE_THEMA = 'schluessel-nach-code';

/** Quelle im payload, an der der Server die Code-Anfrage erkennt. */
export const CODE_ANFRAGE_QUELLE = 'code-anfrage';

/** Adresse der Code-Anfrage. */
export const CODE_ANFRAGE_PFAD = `/service-und-termin/anfrage?thema=${CODE_ANFRAGE_THEMA}`;

/** Beschreibung des Themas in der Themenwahl der Anfrage: stimmt mit und ohne Codeprodukte. */
export const CODE_ANFRAGE_THEMENTEXT = 'Code nennen, wir prüfen ihn und melden uns. Ohne Einsendung des Originals.';

/** Höchste Stückzahl je Anfrage (Eingabegrenze wie beim Stückzahlfeld). */
export const CODE_ANFRAGE_HOECHSTENS = 99;

/** Adresse der Code-Anfrage, auf Wunsch mit Code und Schloss vorbelegt (etwa von einer Produktseite). */
export function codeAnfragePfad(vorbelegung: { code?: string; schloss?: string } = {}): string {
  const teile = [`thema=${CODE_ANFRAGE_THEMA}`];
  if (vorbelegung.code?.trim()) teile.push(`code=${encodeURIComponent(vorbelegung.code.trim())}`);
  if (vorbelegung.schloss?.trim()) teile.push(`schloss=${encodeURIComponent(vorbelegung.schloss.trim())}`);
  return `/service-und-termin/anfrage?${teile.join('&')}`;
}

/** Vorbelegung aus der Adresse: nur Buchstaben, Ziffern und wenige Zeichen, gekürzt. */
export function vorbelegungAusAdresse(wert: unknown, laenge: number): string {
  if (typeof wert !== 'string') return '';
  return wert.replace(/[^\p{L}\p{N} .\-/]/gu, '').replace(/\s+/g, ' ').trim().slice(0, laenge);
}

/**
 * Startwerte des Formulars aus `schloss` in der Adresse (Herstellerseite, Produkt, Kategorie): Beginnt der Text mit
 * einem Hersteller der Auswahl, ist er vorgewählt. Was darüber hinausgeht, steht sichtbar in der Beschreibung.
 */
export function vorbelegungSchloss(schloss = ''): { hersteller: string; beschreibung: string } {
  const hersteller = herstellerAusText(schloss) ?? '';
  return { hersteller, beschreibung: slugify(schloss) === slugify(hersteller) ? '' : `Es geht um: ${schloss}.` };
}

export interface CodeAnfrageAngaben {
  /** Eintrag der Auswahl oder selbst getippter Name. */
  hersteller?: string;
  /** Name, wenn „Anderer Hersteller oder unbekannt“ gewählt ist; freiwillig. */
  herstellerAngabe?: string;
  /** Schließsystem des Herstellers, freiwillig. */
  system?: string;
  /** Frühere Vorgänge: ein gemeinsames Feld „Hersteller oder Schloss“ statt Hersteller und System. */
  schloss?: string;
  /** Code wie aufgedruckt. */
  code: string;
  stueckzahl: number;
  /** Antwort auf die Frage nach der Sicherungskarte. Pflicht beim Absenden (E-06, records.ts); frühere Vorgänge kennen sie nicht. */
  sicherungskarte?: KartenAntwort;
}

/** Grenzen der Felder (Zeichen). */
export const CODE_ANFRAGE_LAENGE = { hersteller: 60, system: 80, schloss: 120, code: 40 } as const;

/** Einzeiliger Text ohne doppelte Leerzeichen; alles andere wird leer. */
function einzeilig(wert: unknown): string {
  return typeof wert === 'string' ? wert.replace(/\s+/g, ' ').trim() : '';
}

/** Hersteller und System, bei früheren Vorgängen das gemeinsame Feld; `null`, wenn etwas fehlt oder zu lang ist. */
function herstellerPruefen(payload: Record<string, unknown>): Pick<CodeAnfrageAngaben, 'hersteller' | 'herstellerAngabe' | 'system' | 'schloss'> | null {
  if (payload.hersteller === undefined) {
    const schloss = einzeilig(payload.schloss);
    return schloss.length < 2 || schloss.length > CODE_ANFRAGE_LAENGE.schloss ? null : { schloss };
  }
  const hersteller = einzeilig(payload.hersteller);
  const herstellerAngabe = hersteller === ANDERER_HERSTELLER ? einzeilig(payload.herstellerAngabe) : '';
  const system = einzeilig(payload.system);
  if (hersteller.length < 2 || hersteller.length > CODE_ANFRAGE_LAENGE.hersteller) return null;
  if (herstellerAngabe.length > CODE_ANFRAGE_LAENGE.hersteller || system.length > CODE_ANFRAGE_LAENGE.system) return null;
  return { hersteller, herstellerAngabe, system };
}

/**
 * Prüft die Pflichtangaben der Code-Anfrage. Liefert die bereinigten Angaben oder `null`, wenn etwas
 * fehlt oder nicht passt. Ohne bestätigte Berechtigung (`berechtigt: true`) nimmt der Server die
 * Anfrage nicht an (R13).
 */
export function codeAnfragePruefen(payload: Record<string, unknown>): CodeAnfrageAngaben | null {
  const hersteller = herstellerPruefen(payload);
  const code = typeof payload.code === 'string' ? payload.code.trim() : '';
  const roh = typeof payload.stueckzahl === 'string' ? Number(payload.stueckzahl) : payload.stueckzahl;
  if (!hersteller) return null;
  if (code === '' || code.length > CODE_ANFRAGE_LAENGE.code || /[\r\n]/.test(code)) return null;
  if (typeof roh !== 'number' || !Number.isInteger(roh) || roh < 1 || roh > CODE_ANFRAGE_HOECHSTENS) return null;
  if (payload.berechtigt !== true) return null;
  return { ...hersteller, code, stueckzahl: roh, sicherungskarte: kartenAntwort(payload.sicherungskarte) || undefined };
}

/** Titel des Abschnitts „Code“ in der Zusammenfassung. */
export const CODE_ANFRAGE_ABSCHNITT = 'Code';

/**
 * Abschnitt „Code“ der Zusammenfassung. Der Browser zeigt ihn vor dem Absenden, der Server baut ihn
 * nach der Prüfung aus den geprüften Angaben neu, damit Zusammenfassung, Mail und PDF dieselben
 * Werte tragen wie der Vorgang. Frühere Angaben ohne `hersteller` behalten ihre gemeinsame Zeile.
 */
export function codeAnfrageAbschnitt(angaben: CodeAnfrageAngaben & { berechtigt: boolean }): SummarySection {
  const name = angaben.hersteller === ANDERER_HERSTELLER && angaben.herstellerAngabe?.trim();
  return {
    title: CODE_ANFRAGE_ABSCHNITT,
    rows: [
      ...(angaben.hersteller === undefined
        ? [{ label: 'Hersteller oder Schloss', value: angaben.schloss?.trim() || '—' }]
        : [
            { label: 'Hersteller', value: name ? `Anderer Hersteller: ${name}` : angaben.hersteller.trim() || '—' },
            { label: 'System', value: angaben.system?.trim() || 'keine Angabe' },
          ]),
      { label: 'Code wie aufgedruckt', value: angaben.code.trim() || '—' },
      { label: 'Stückzahl', value: String(angaben.stueckzahl) },
      { label: 'Berechtigung', value: angaben.berechtigt ? 'bestätigt' : 'nicht bestätigt' },
      ...(angaben.sicherungskarte ? [{ label: 'Sicherungskarte', value: KARTEN_LABEL[angaben.sicherungskarte] }] : []),
    ],
  };
}

/** Zusammenfassung mit dem geprüften Abschnitt „Code“; ein gleichnamiger Abschnitt aus dem Browser fällt weg. */
export function mitGeprueftemCode(summary: SummarySection[], angaben: CodeAnfrageAngaben): SummarySection[] {
  return [
    codeAnfrageAbschnitt({ ...angaben, berechtigt: true }),
    ...summary.filter((abschnitt) => abschnitt.title !== CODE_ANFRAGE_ABSCHNITT),
  ];
}

/** Felder, die nur die Code-Anfrage abfragt. */
export const CODE_ANFRAGE_FELDER = ['hersteller', 'herstellerAngabe', 'system', 'schloss', 'code', 'stueckzahl', 'berechtigt', 'sicherungskarte'] as const;

/** Angaben ohne die Felder der Code-Anfrage, für alle anderen Themen (dort wurde nicht danach gefragt). */
export function ohneCodeFelder<T extends Record<string, unknown>>(daten: T): Omit<T, (typeof CODE_ANFRAGE_FELDER)[number]> {
  const rest: Record<string, unknown> = { ...daten };
  for (const feld of CODE_ANFRAGE_FELDER) delete rest[feld];
  return rest as Omit<T, (typeof CODE_ANFRAGE_FELDER)[number]>;
}

/**
 * Kategorie der Unterlagen. Bei der Code-Anfrage sind es Fotos von Schlüssel oder Schloss, oft mit
 * lesbarem Code; sie tragen am Feld und im Vorgang dieselbe Kategorie und damit die kürzere Frist.
 */
export function codeAnfrageUploadKategorie(thema: string): 'schluesselfoto' | 'dokument' {
  return thema === CODE_ANFRAGE_THEMA ? 'schluesselfoto' : 'dokument';
}
