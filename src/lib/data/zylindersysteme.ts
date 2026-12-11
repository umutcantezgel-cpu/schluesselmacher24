import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { pflegePruefen, pflegeZuSystem, systemZuPflege, type PflegeFehler, type SystemPflege } from '@/lib/zylindersystem/pflege';

import { abusMagtec } from './defaults/abus-magtec';
import { bksPz88 } from './defaults/bks-pz88';

/* ==========================================================================
   Zylindersysteme im Global „Zylindersysteme (PZ 88, Magtec)“ (Paket B28-PZ88-02).

   Ein Reiter je System; Startbestand ist `content/bks-pz88.json` bzw. `content/abus-magtec.json`. Die
   Datenschicht liest mit Datenbank das Global, im JSON-Modus die Dateien; Seiten, Warenkorb, Kasse und
   Anfrage lesen nur über `getBksPz88`/`getAbusMagtec` und rechnen so mit demselben Stand. Ohne Payload- und
   Serverbezug: Global (Speicherprüfung), Datenschicht und Seed nutzen dieselben Funktionen.
   ========================================================================== */

/** Systeme im Global: Name des Reiters, Titel, Startbestand und Prüfung. */
export const ZYLINDERSYSTEME = {
  bksPz88: { titel: 'BKS PZ 88', start: bksPz88, laden: ladeBksPz88 },
  abusMagtec: { titel: 'ABUS Magtec.1500', start: abusMagtec, laden: ladeAbusMagtec },
} as const;

export type ZylinderSystemName = keyof typeof ZYLINDERSYSTEME;

/** Das Global, soweit die Systeme es lesen (Payload-Dokument oder Teil davon). */
export type ZylindersystemeDoc = Partial<Record<ZylinderSystemName, SystemPflege | null>> | null | undefined;

/** Ist der Block eines Systems gefüllt? Leer (frische Datenbank ohne Seed) gilt der Startbestand. */
export function blockGefuellt(block: SystemPflege | null | undefined): block is SystemPflege {
  return Boolean(block?.ausfuehrungen?.length);
}

/** BKS PZ 88 aus dem Global, geprüft; ohne gefüllten Block der Startbestand. */
export function bksPz88AusGlobal(doc: ZylindersystemeDoc): BksPz88Daten {
  const block = doc?.bksPz88;
  return blockGefuellt(block) ? ladeBksPz88(pflegeZuSystem(bksPz88(), block)) : bksPz88();
}

/** ABUS Magtec.1500 aus dem Global, geprüft; ohne gefüllten Block der Startbestand. */
export function abusMagtecAusGlobal(doc: ZylindersystemeDoc): AbusMagtecDaten {
  const block = doc?.abusMagtec;
  return blockGefuellt(block) ? ladeAbusMagtec(pflegeZuSystem(abusMagtec(), block)) : abusMagtec();
}

/** Startwert des Globals (Seed): beide Systeme aus ihren Daten, Beträge in Euro. */
export function zylindersystemeZuPayload(daten: { bksPz88: BksPz88Daten; abusMagtec: AbusMagtecDaten }): Record<ZylinderSystemName, SystemPflege> {
  return { bksPz88: systemZuPflege(daten.bksPz88), abusMagtec: systemZuPflege(daten.abusMagtec) };
}

/** Speicherprüfung eines Systems im Klartext (siehe `pflegePruefen`). */
export function zylindersystemPruefen(name: ZylinderSystemName, block: SystemPflege): PflegeFehler[] {
  return name === 'bksPz88'
    ? pflegePruefen(bksPz88(), block, ladeBksPz88)
    : pflegePruefen(abusMagtec(), block, ladeAbusMagtec);
}
