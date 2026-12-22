/*
 * Projektangaben in Kundenmail und Betriebsmail (Paket B28-OBJEKT-01): alle technischen Wünsche als Auswahlwerte
 * und Zahlen, die Anhänge nach Art und Anzahl. Freitext und Dateinamen wiederholt keine Mail an eine frei wählbare
 * Adresse (Schutz vor Missbrauch als Verteiler, kunde-eingang.ts); sie stehen im Vorgang, im Vorgangsblatt (PDF
 * an der Betriebsmail) und auf der privaten Vorgangsseite. Einzige Ausnahme: Der Schließplan (PDF) an der
 * Eingangsbestätigung nennt Türen und Schlüssel beim Namen (REQ-37, `pdf/schliessplan-kopie.ts`). Reine Funktion,
 * nur relative Importe.
 */

import type { BusinessRecord } from '../types';
import { schliessanlageMailZeilen } from './schliessanlage';
import { zutrittMailZeilen } from './zutritt';

export const PROJEKT_ANGABEN_TITEL = 'Ihre Projektangaben';

export const PROJEKT_FREITEXT_HINWEIS =
  'Bezeichnungen, Hinweise und Dateinamen wiederholen wir in dieser E-Mail nicht. Sie stehen vollständig auf Ihrer '
  + 'Vorgangsseite.';

/** Hängt der Schließplan an der Mail (REQ-37), stehen die Bezeichnungen dort; der Hinweis nennt dann nur den Rest. */
export const SCHLIESSPLAN_ANHANG_HINWEIS =
  'Ihr Schließplan hängt als PDF an dieser E-Mail, so wie Sie ihn im Konfigurator eingetragen haben.';
export const PROJEKT_FREITEXT_HINWEIS_MIT_PLAN =
  'Hinweise und Dateinamen wiederholen wir in dieser E-Mail nicht. Sie stehen vollständig auf Ihrer Vorgangsseite.';

/** Zeilen der Projektangaben; `null` bei allen anderen Vorgängen (dann bleibt jede Mail wie bisher). */
export function projektMailZeilen(vorgang: Pick<BusinessRecord, 'kind' | 'payload' | 'uploads'>): Array<[string, string]> | null {
  if (vorgang.kind !== 'projekt') return null;
  const uploads = vorgang.uploads ?? [];
  return schliessanlageMailZeilen(vorgang.payload, uploads) ?? zutrittMailZeilen(vorgang.payload, uploads);
}
