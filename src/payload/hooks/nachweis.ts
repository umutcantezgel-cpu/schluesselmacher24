import { APIError, type CollectionBeforeChangeHook } from 'payload';

import { NACHWEIS_NOTIZ, NACHWEIS_STAND_LABEL } from '../../lib/nachweis/arten';
import type { Vorgaenge } from '../../payload-types';
import { SYSTEM_AENDERUNG, benutzerName, veraltet } from './vorgang-benachrichtigen';

export const MELDUNG_NACHWEIS_HOCHGELADEN = veraltet('neuer Nachweis hochgeladen');

type Notizen = NonNullable<Vorgaenge['notizen']>;

/**
 * Hat sich der Nachweis nach dem Öffnen des Formulars geändert (Kunde hat hochgeladen, Team hat per Nachricht
 * angefordert)? Beides schreibt eine Systemnotiz; kennt das Formular die jüngste davon nicht, ist sein Stand älter.
 */
function formularVeraltet(formular: Notizen | null | undefined, gespeichert: Notizen | null | undefined): boolean {
  const letzte = (gespeichert ?? []).filter((notiz) => notiz.von === 'system' && notiz.text.startsWith(NACHWEIS_NOTIZ)).at(-1);
  if (!letzte || !Array.isArray(formular)) return false;
  return !formular.some((notiz) => notiz.text === letzte.text && Date.parse(notiz.am) === Date.parse(letzte.am));
}

/**
 * Feld „Nachweis“ (E-07) beim Speichern im Backend: Jede Änderung durch das Team steht in den Notizen. Ein älteres
 * Formular dreht den Stand nicht zurück; hat der Kunde inzwischen hochgeladen, gilt „geprüft“ erst nach dem Neuladen.
 * Läuft vor `vorgangVorAenderung`, das fehlende Notizen wieder anhängt.
 */
export const nachweisVorAenderung: CollectionBeforeChangeHook<Vorgaenge> = ({ data, originalDoc, operation, req }) => {
  if (operation !== 'update' || !req.user || req.context?.[SYSTEM_AENDERUNG] || !originalDoc || data.nachweis === undefined) return data;
  const alt = originalDoc.nachweis ?? null;
  const neu = data.nachweis ?? null;
  if (neu === alt) return data;
  if (alt && formularVeraltet(data.notizen, originalDoc.notizen)) {
    if (alt === 'liegt-vor' && neu === 'geprueft') throw new APIError(MELDUNG_NACHWEIS_HOCHGELADEN, 409);
    return { ...data, nachweis: alt };
  }
  const name = (stand: typeof neu) => (stand ? NACHWEIS_STAND_LABEL[stand] : 'nicht nötig');
  const text = `Nachweis von „${name(alt)}“ auf „${name(neu)}“ gesetzt (${benutzerName(req.user)}).`;
  return { ...data, notizen: [...(data.notizen ?? originalDoc.notizen ?? []), { am: new Date().toISOString(), von: 'team', text }] };
};
