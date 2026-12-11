/*
 * Projektangaben in Kundenmail und Betriebsmail (Paket B28-OBJEKT-01): alle technischen Wünsche als Auswahlwerte
 * und Zahlen, die Anhänge nach Art und Anzahl. Freitext und Dateinamen wiederholt keine Mail an eine frei wählbare
 * Adresse (Schutz vor Missbrauch als Verteiler, kunde-eingang.ts); sie stehen im Vorgang, im Vorgangsblatt (PDF
 * an der Betriebsmail) und auf der privaten Vorgangsseite. Reine Funktion, nur relative Importe.
 */

import type { BusinessRecord } from '../types';
import { schliessanlageMailZeilen } from './schliessanlage';
import { zutrittMailZeilen } from './zutritt';

export const PROJEKT_ANGABEN_TITEL = 'Ihre Projektangaben';

export const PROJEKT_FREITEXT_HINWEIS =
  'Bezeichnungen, Hinweise und Dateinamen wiederholen wir in dieser E-Mail nicht. Sie stehen vollständig auf Ihrer '
  + 'Vorgangsseite.';

/** Zeilen der Projektangaben; `null` bei allen anderen Vorgängen (dann bleibt jede Mail wie bisher). */
export function projektMailZeilen(vorgang: Pick<BusinessRecord, 'kind' | 'payload' | 'uploads'>): Array<[string, string]> | null {
  if (vorgang.kind !== 'projekt') return null;
  const uploads = vorgang.uploads ?? [];
  return schliessanlageMailZeilen(vorgang.payload, uploads) ?? zutrittMailZeilen(vorgang.payload, uploads);
}
