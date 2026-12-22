/* ==========================================================================
   Nachweis am Vorgang (E-07): fehlt, liegt vor, geprüft

   Welche Nachweise (Fahrzeugschein, Berechtigungsnachweis, Sicherungskarte) einem Vorgang noch fehlen, wann der
   Kunde sie auf seiner Vorgangsseite nachreichen kann und welche Datei wohin gehört. Die Pflichtregeln stehen in
   server/unterlagen-pflicht.ts und wege/nachweis.ts; hier steht nur, was daraus für den Stand folgt.

   Reine Funktionen, nur relative Importe: Das Backend (Sammlung Vorgänge) nutzt sie auch. Arten,
   Bezeichnungen und Meldungen stehen in arten.ts.
   ========================================================================== */

import { EINSENDE_QUELLE, einsendeNachweisPruefen } from '../einsenden/vorgang';
import { formatDateTime } from '../format';
import { fehlendePflichtunterlagen, funktionierendeSchluessel, mitKennung, nachweisNachzureichen, unterlagenWeg } from '../server/unterlagen-pflicht';
import type { BusinessRecord, NachweisStand, RecordStatus, SummarySection, UploadRef } from '../types';
import { brauchtFahrzeugschein } from '../versand/varianten';
import { kartenAntwort } from '../wege/nachweis';
import type { NachweisArt } from './arten';

type Vorgang = Pick<BusinessRecord, 'kind' | 'area' | 'payload' | 'uploads' | 'createdAt'>;

/** Antworten zur Sicherungskarte, aus Anfrage oder Bestellpositionen: nur „ja“ und offene („weiß ich nicht“, unbeantwortet). */
function kartenAntworten(payload: Record<string, unknown>): Array<'ja' | 'offen'> {
  const positionen = Array.isArray(payload.items) ? (payload.items as Array<Record<string, unknown> | null>) : [];
  return [payload, ...positionen].flatMap((angaben) => {
    const wert = angaben?.sicherungskarte;
    if (wert === undefined || wert === null || wert === 'nein') return [];
    return [kartenAntwort(wert) === 'ja' ? 'ja' : 'offen'];
  });
}

const istFahrzeugEinsendung = (payload: Record<string, unknown>) =>
  payload.quelle === EINSENDE_QUELLE && brauchtFahrzeugschein(payload.schluesselart);

/** Weiß der Kunde nicht, ob es eine Sicherungskarte gibt, und hat er seither keine nachgereicht (E-06)? */
export function karteUnklar(vorgang: Vorgang): boolean {
  const payload = vorgang.payload ?? {};
  if (istFahrzeugEinsendung(payload) || !kartenAntworten(payload).includes('offen')) return false;
  const angelegt = Date.parse(vorgang.createdAt);
  return !vorgang.uploads.some((datei) => datei.category === 'sicherungskarte' && datei.storageKey && Date.parse(datei.uploadedAt) > angelegt);
}

/**
 * Nachweise, die dem Vorgang noch fehlen; gezählt werden nur gespeicherte Dateien. „Weiß ich nicht“ zur
 * Sicherungskarte zählt als fehlend, damit das Team es sieht und vor der Fertigung prüft (E-06, R13).
 */
export function fehlendeNachweise(vorgang: Vorgang): NachweisArt[] {
  const payload = vorgang.payload ?? {};
  // Telefonisch vereinbarter Termin: Der Kunde bringt die Papiere mit.
  if (payload.telefonisch === true) return [];
  const uploads = mitKennung(vorgang.uploads);
  if (istFahrzeugEinsendung(payload)) return einsendeNachweisPruefen(payload, uploads, true) ? ['fahrzeugschein'] : [];

  const pflicht = fehlendePflichtunterlagen({ kind: vorgang.kind, area: vorgang.area, payload, workingKeys: funktionierendeSchluessel(payload) }, uploads, true);
  const fehlt = Array.isArray(pflicht) ? pflicht : [];
  const karteFehlt =
    karteUnklar(vorgang) || (kartenAntworten(payload).includes('ja') && !uploads.some((datei) => datei.category === 'sicherungskarte'));
  return [
    ...(fehlt.includes('fahrzeugschein') || nachweisNachzureichen(vorgang) ? ['fahrzeugschein' as const] : []),
    ...(fehlt.includes('ersatznachweis') ? ['berechtigung' as const] : []),
    ...(karteFehlt ? ['sicherungskarte' as const] : []),
  ];
}

const istNachweisDatei = (datei: Pick<UploadRef, 'category' | 'steckplatz' | 'storageKey'>) =>
  Boolean(datei.storageKey)
  && (datei.category === 'fahrzeugschein' || datei.category === 'sicherungskarte' || datei.category === 'vollmacht' || datei.steckplatz === 'ersatznachweis');

/** Stand beim Anlegen des Vorgangs. `undefined`: Dieser Vorgang braucht keinen Nachweis. */
export function nachweisBeimAnlegen(vorgang: Vorgang): NachweisStand | undefined {
  if (fehlendeNachweise(vorgang).length > 0) return 'fehlt';
  return vorgang.uploads.some(istNachweisDatei) ? 'liegt-vor' : undefined;
}

/* ---------- Nachreichen durch den Kunden ---------------------------------- */

/** In diesen Status nimmt der Vorgang keine Nachweise mehr an: erledigt oder schon unterwegs. */
const GESCHLOSSEN: readonly RecordStatus[] = ['nicht-moeglich', 'versendet', 'abgeschlossen', 'storniert'];

export interface NachweisAnsicht {
  stand: 'fehlt' | 'liegt-vor';
  /** Was noch fehlt; leer, wenn das Team etwas anfordert, das die Regeln nicht kennen (etwa eine Vollmacht). */
  fehlt: NachweisArt[];
  /** Was der Kunde hochladen kann, Fehlendes zuerst. */
  arten: NachweisArt[];
}

/**
 * Bereich „Nachweis“ auf der Vorgangsseite, zugleich die Zustandsprüfung des Servers beim Nachreichen. `null`: nichts
 * nachzureichen, weil der Vorgang zu Ende, der Nachweis geprüft oder keiner nötig ist. Vorgänge aus der Zeit vor dem
 * Feld `nachweis` zeigen den Bereich nur, wenn nach den Regeln etwas fehlt.
 */
export function nachweisAnsicht(vorgang: Vorgang & Pick<BusinessRecord, 'status' | 'nachweis'>): NachweisAnsicht | null {
  if (GESCHLOSSEN.includes(vorgang.status)) return null;
  const fehlt = fehlendeNachweise(vorgang);
  const stand = vorgang.nachweis ?? (fehlt.length > 0 ? 'fehlt' : undefined);
  if (!stand || stand === 'geprueft') return null;
  const weg = unterlagenWeg({ ...vorgang, payload: vorgang.payload ?? {} });
  const fahrzeug = (weg !== null && weg !== 'vorlage') || istFahrzeugEinsendung(vorgang.payload ?? {});
  const passend: NachweisArt[] = fahrzeug ? ['fahrzeugschein', 'berechtigung'] : ['sicherungskarte', 'berechtigung'];
  return { stand, fehlt, arten: [...new Set([...fehlt, ...passend])] };
}

/** Zeilen der Zusammenfassung, die den fehlenden Fahrzeugschein nennen (Anfrage-Assistent und autoschluessel-buchung.ts). */
const FEHLT_NOCH = /^fehlt noch\b/;

/** Nach dem Hochladen des Fahrzeugscheins sagt die Zusammenfassung nicht mehr „fehlt noch“. */
export function summaryNachgereicht(summary: SummarySection[], am: string): SummarySection[] {
  return summary.map((abschnitt) => ({
    ...abschnitt,
    rows: abschnitt.rows.map((zeile) =>
      zeile.label.startsWith('Zulassungsbescheinigung') && FEHLT_NOCH.test(zeile.value)
        ? { ...zeile, value: `nachgereicht am ${formatDateTime(am)}` }
        : zeile,
    ),
  }));
}
