import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { uploadOhneAblage } from './photo-upload';
import {
  HINWEIS_UPLOAD_GESCHEITERT,
  aktuelleFelder,
  aktuellerStand,
  dateiZaehlt,
  hatNutzbareDatei,
  mitUploadHinweis,
  nutzbareDateien,
  uploadGescheitert,
  type DateiStand,
  type UploadErgebnis,
} from './upload-stand';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const lies = (datei: string) => fs.readFileSync(path.join(HIER, datei), 'utf8');

const FERTIG: DateiStand = { status: 'fertig' };
const LAEDT: DateiStand = { status: 'laedt' };
const OHNE_STAND: DateiStand = {};
const FEHLER: DateiStand = { status: 'fehler' };
const OHNE_ABLAGE: DateiStand = { status: 'fehler', ohneAblage: true };

/** FA-QA-01-UPLOAD: eine Regel, welche gewählte Datei als vorhanden zählt. */
describe('Upload-Stand: welche Datei als vorhanden zählt', () => {
  it('zählt fertige, noch ladende und Dateien ohne Stand, aber keinen gescheiterten Upload', () => {
    expect(dateiZaehlt(FERTIG)).toBe(true);
    expect(dateiZaehlt(LAEDT)).toBe(true);
    expect(dateiZaehlt(OHNE_STAND)).toBe(true);
    expect(dateiZaehlt(FEHLER)).toBe(false);
  });

  it('zählt einen Upload, den der Server ohne Ablage ablehnte (503): Dort entscheidet der Server beim Absenden', () => {
    expect(dateiZaehlt(OHNE_ABLAGE)).toBe(true);
    expect(uploadOhneAblage(503)).toBe(true);
    // Ratenbegrenzung, zu groß, abgelehnte Datei, Serverfehler: echte Fehler.
    for (const status of [400, 403, 413, 415, 422, 429, 500]) expect(uploadOhneAblage(status)).toBe(false);
  });

  it('filtert die nutzbaren Dateien und erkennt ein belegtes Feld', () => {
    expect(nutzbareDateien([FERTIG, FEHLER, LAEDT, OHNE_STAND])).toEqual([FERTIG, LAEDT, OHNE_STAND]);
    expect(hatNutzbareDatei([])).toBe(false);
    expect(hatNutzbareDatei([FEHLER])).toBe(false);
    expect(hatNutzbareDatei([FEHLER, FEHLER])).toBe(false);
    expect(hatNutzbareDatei([FEHLER, FERTIG])).toBe(true);
    expect(hatNutzbareDatei([LAEDT])).toBe(true);
    expect(hatNutzbareDatei([OHNE_STAND])).toBe(true);
  });

  it('nennt einen gescheiterten Upload nur, wenn er das Feld leer lässt', () => {
    expect(uploadGescheitert([FEHLER])).toBe(true);
    expect(uploadGescheitert([], [FEHLER])).toBe(true);
    // Leeres Feld: Es fehlt etwas, aber nicht wegen eines Uploads.
    expect(uploadGescheitert([])).toBe(false);
    // Daneben eine gelungene Datei: Das Feld ist belegt.
    expect(uploadGescheitert([FEHLER, FERTIG])).toBe(false);
    expect(uploadGescheitert([OHNE_ABLAGE])).toBe(false);
    expect(uploadGescheitert()).toBe(false);
  });

  it('ergänzt den Hinweis am gesperrten Schritt nur bei einem gescheiterten Upload', () => {
    expect(mitUploadHinweis('Bitte fügen Sie ein Foto hinzu.', false)).toBe('Bitte fügen Sie ein Foto hinzu.');
    expect(mitUploadHinweis('Bitte fügen Sie ein Foto hinzu.', true)).toBe(`Bitte fügen Sie ein Foto hinzu. ${HINWEIS_UPLOAD_GESCHEITERT}`);
    expect(mitUploadHinweis('', true)).toBe(HINWEIS_UPLOAD_GESCHEITERT);
    expect(HINWEIS_UPLOAD_GESCHEITERT).toBe(
      'Eine Datei konnte nicht hochgeladen werden. Bitte versuchen Sie es erneut oder entfernen Sie die Datei und laden Sie sie noch einmal hoch.',
    );
  });

  it('liest nach dem Warten den festgehaltenen Stand: gescheitert, fertig, ohne Ablage, sonst unverändert', () => {
    const ergebnisse: Record<string, UploadErgebnis> = {
      a: { ok: false, fehler: 'Zu viele Anfragen.' },
      b: { ok: true, storageKey: '7', uploadToken: 't' },
      c: { ok: false, fehler: 'Ohne Ablage.', ohneAblage: true },
    };
    const von = (id: string) => ergebnisse[id];
    const d = { id: 'd', status: 'laedt' as const };
    const [a, b, c, unveraendert] = aktuellerStand([{ id: 'a', status: 'laedt' as const }, { id: 'b', status: 'laedt' as const }, { id: 'c', status: 'laedt' as const }, d], von);
    expect(a).toEqual({ id: 'a', status: 'fehler', fehler: 'Zu viele Anfragen.', ohneAblage: undefined });
    expect(b).toEqual({ id: 'b', status: 'fertig', storageKey: '7', uploadToken: 't', fehler: undefined, ohneAblage: undefined });
    expect(c).toMatchObject({ status: 'fehler', ohneAblage: true });
    expect(unveraendert).toBe(d);
    expect(hatNutzbareDatei([a])).toBe(false);
    expect(hatNutzbareDatei([c])).toBe(true);
    const felder = aktuelleFelder({ vorne: [{ id: 'a', status: 'laedt' as const }], hinten: [d] }, von);
    expect(felder.vorne[0].status).toBe('fehler');
    expect(felder.hinten[0]).toBe(d);
  });

  // A-071: Die Regel lesen Kern-Dateien, die auch Serverbausteine laden; sie bindet keinen Client-Baustein ein.
  it('liegt in einer Datei ohne „use client“ und ohne Importe', () => {
    const quelle = lies('upload-stand.ts');
    expect(quelle).not.toMatch(/['"]use client['"]/);
    expect(quelle).not.toMatch(/^import /m);
  });

  it('Das Upload-Feld setzt den Stand: gescheitert mit Grund, 503 als „ohne Ablage“, zurückgesetzt beim erneuten Versuch', () => {
    const quelle = lies('photo-upload.tsx');
    expect(quelle).toContain("...(uploadOhneAblage(response.status) ? { ohneAblage: true as const } : {})");
    expect(quelle).toContain("aktualisieren(fileId, { status: 'fehler', fehler: ergebnis.fehler, ohneAblage: ergebnis.ohneAblage });");
    expect(quelle).toContain("aktualisieren(fileId, { status: 'laedt', fehler: undefined, ohneAblage: undefined });");
  });
});
