import { APIError, type CollectionBeforeOperationHook } from 'payload';

import { dateiablage, dateisystemSchreibbar } from '../../lib/umgebung';

/*
 * Hochladen im Backend ohne Dateiablage (FA-VORSCHAU-ADMIN). Ohne STORAGE_* legt Payload Dateien im Ordner
 * der Sammlung auf der eigenen Festplatte ab (`staticDir`). Auf Vercel ist die Festplatte schreibgeschützt:
 * Payload scheiterte dort erst beim Anlegen des Ordners und meldete nur einen allgemeinen Fehler. Diese
 * Prüfung sagt es vorher und verständlich. Lokal und mit Dateiablage ändert sie nichts.
 */

/**
 * Ohne Doppelpunkt: Das Backend liest einen Doppelpunkt als Beginn einer Feldliste und zerlegt den Rest an den
 * Kommas in Aufzählungspunkte (@payloadcms/ui, elements/Toasts/fieldErrors.js).
 */
export const MELDUNG_OHNE_DATEIABLAGE =
  'Hochladen ist hier noch nicht möglich. Für Dateien ist noch keine Dateiablage eingerichtet (Variablen STORAGE_* '
  + 'in Vercel, siehe docs/LIVEGANG.md, Schritt 2). Alles andere im Backend lässt sich ohne sie ansehen und bearbeiten.';

/** Kann das Backend Dateien ablegen? Mit externer Ablage immer, sonst nur auf beschreibbarer Festplatte (nicht auf Vercel). */
export function hochladenMoeglich(): boolean {
  return dateiablage() !== null || dateisystemSchreibbar();
}

/**
 * Für Upload-Sammlungen: Ohne Ablage scheitert jedes Anlegen (neue Datei oder Kopie einer Datei) und jede
 * Änderung mit neuer Datei mit einer klaren Meldung. Änderungen ohne Datei (Alternativtext, Haken) bleiben möglich.
 */
export const dateiablagePruefen: CollectionBeforeOperationHook = ({ operation, req }) => {
  if (hochladenMoeglich()) return;
  if (operation === 'create' || (operation === 'update' && req.file)) {
    throw new APIError(MELDUNG_OHNE_DATEIABLAGE, 503);
  }
};
