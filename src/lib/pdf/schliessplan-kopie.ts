/*
 * Kopie des Schließplans für den Kunden (REQ-37): Die Eingangsbestätigung einer Projektanfrage „Schließanlage“ trägt
 * den Plan, den der Kunde im Konfigurator eingetragen hat, als PDF. Immer das selbst erzeugte Blatt aus den geprüften
 * Angaben, nie eine hochgeladene Datei. Ohne 'server-only' und nur mit relativen Importen: Der Knopf „Bestätigung
 * erneut senden“ im Backend nutzt dieselbe Funktion.
 */

import type { MailAnhang } from '../mail/transport-resend';
import { projektAusPayload, projektSchnappschuss } from '../projektanfrage/schliessanlage';
import type { BusinessRecord } from '../types';
import type { Blatt } from './blatt';
import { schliessplanBlatt, schliessplanLieferung } from './schliessplan';

type Vorgang = Pick<BusinessRecord, 'kind' | 'payload' | 'reference' | 'createdAt'>;

/** Der größte erlaubte Plan (100 Türen, 50 Schlüssel) bleibt weit darunter; Größeres hängen wir nicht an. */
export const SCHLIESSPLAN_KOPIE_HOECHSTENS = 2_000_000;

/**
 * Web- oder Mailadresse in einem Namen. Die Mail geht an eine frei wählbare Adresse; so ein Name wird durch die Nummer
 * der Zeile ersetzt, damit niemand über das PDF Links verschickt (Schutz vor Missbrauch, kunde-eingang.ts). Kurz- und
 * Messenger-Links („bit.ly/…“, „wa.me/…“) fallen bei jeder Endung auf, wenn ein Buchstabe vor dem Punkt steht und ein
 * Schrägstrich folgt; „1.OG/links“ bleibt.
 */
const ADRESSE =
  /:\/\/|www\.|@|[a-z-]\.[a-z]{2,}\/|\.(?:com|net|org|info|biz|shop|online|site|xyz|top|app|link|club|de|at|ch|eu|io|ru|cn|ly|me|co|tv)\b/i;

const ohneAdresse = (name: string) => (ADRESSE.test(name) ? '' : name);

/** Schließplan-Blatt zu einem Vorgang; `null`, wenn er nicht aus dem Schließanlagen-Konfigurator kommt. */
export function schliessplanKopieBlatt(vorgang: Vorgang): Blatt | null {
  const projekt = vorgang.kind === 'projekt' ? projektAusPayload(vorgang.payload) : null;
  if (!projekt) return null;
  const eingang = new Date(vorgang.createdAt);
  const d = {
    ...projekt.d,
    doors: projekt.d.doors.map((door) => ({ ...door, label: ohneAdresse(door.label) })),
    groups: projekt.d.groups.map((group) => ({ ...group, name: ohneAdresse(group.name) })),
  };
  const bauformen = Object.entries(projekt.bauformen).map(([id, label]) => ({ id, label }));
  const plan = projektSchnappschuss(d, bauformen, eingang);
  return schliessplanBlatt(plan, { nummer: vorgang.reference, jetzt: eingang, lieferung: schliessplanLieferung(plan, projekt.lieferprofil) });
}

/** Dateiname des Anhangs, nur sichere Zeichen. */
export function schliessplanKopieDateiname(referenz: string): string {
  return `Schliessplan-${referenz.replace(/[^A-Za-z0-9-]/g, '')}.pdf`;
}

/**
 * Anhang der Eingangsbestätigung. Bei anderen Vorgängen `undefined`, ebenso wenn das PDF scheitert: Ein Fehler kostet
 * nur den Anhang, nie die Mail. Ins Protokoll geht nur die Art des Fehlers, keine Angabe des Kunden.
 */
export async function schliessplanKopie(vorgang: Vorgang): Promise<MailAnhang | undefined> {
  try {
    const blatt = schliessplanKopieBlatt(vorgang);
    if (!blatt) return undefined;
    const { erzeugePdf } = await import('./erzeuge-pdf');
    const inhalt = await erzeugePdf(blatt);
    if (inhalt.byteLength > SCHLIESSPLAN_KOPIE_HOECHSTENS) {
      console.warn('[benachrichtigung] Schließplan-Kopie zu groß, Mail geht ohne Anhang');
      return undefined;
    }
    return { dateiname: schliessplanKopieDateiname(vorgang.reference), inhalt, typ: 'application/pdf' };
  } catch (error) {
    console.error('[benachrichtigung] Schließplan-Kopie nicht erzeugt', error instanceof Error ? error.name : 'Fehler');
    return undefined;
  }
}
