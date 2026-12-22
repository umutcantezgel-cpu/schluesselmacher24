import 'server-only';

import { storageStatus } from '@/lib/integrations';
import type { UploadRef } from '@/lib/types';

import type { GepruefteKundendatei } from './kundendateien';

const STECKPLATZ_GEFAELSCHT =
  'Die Zuordnung Ihrer Fotos und Unterlagen stimmt nicht. Bitte laden Sie sie in den einzelnen Feldern erneut hoch.';

const UNTERLAGEN_NICHT_PRUEFBAR =
  'Ihre Unterlagen konnten gerade nicht geprüft werden. Bitte versuchen Sie es in einigen Minuten erneut.';

/**
 * Steckplatz und Kategorie aus der gespeicherten Kundendatei (FA-KERN-02, A-048): nie aus dem Browser.
 * Mit Dateiablage liest der Server jede Datei mit Kennung und Einmal-Schlüssel nach. Passt die Angabe des
 * Browsers nicht zum gespeicherten Steckplatz oder nennt er dieselbe Datei zweimal, lehnt er ab. Eine
 * Datei, die sich nicht bestätigen lässt, zählt nicht als hochgeladen. Ohne Ablage bleibt die Angabe des
 * Browsers, geprüft nur auf Steckplatz und Kategorie (record-schema.ts). Anfragen und Kasse nutzen dieselbe Prüfung.
 */
export async function unterlagenAusAblage<U extends Pick<UploadRef, 'category' | 'steckplatz' | 'storageKey' | 'uploadToken'>>(
  uploads: U[],
): Promise<{ ok: true; uploads: U[] } | { ok: false; error: string }> {
  if (!storageStatus().configured) return { ok: true, uploads };
  const verweise = uploads.flatMap((upload, index) =>
    upload.storageKey && upload.uploadToken ? [{ index, id: upload.storageKey, uploadToken: upload.uploadToken }] : [],
  );
  if (verweise.length === 0) return { ok: true, uploads };
  if (new Set(verweise.map((v) => v.id)).size !== verweise.length) return { ok: false, error: STECKPLATZ_GEFAELSCHT };
  let geprueft: Array<GepruefteKundendatei | null>;
  try {
    const { kundendateienPruefen } = await import('./kundendateien');
    geprueft = await kundendateienPruefen({ uploads: verweise.map(({ id, uploadToken }) => ({ id, uploadToken })) });
  } catch (fehler) {
    console.error('[vorgang] Unterlagen nicht prüfbar', fehler);
    return { ok: false, error: UNTERLAGEN_NICHT_PRUEFBAR };
  }
  const neu = uploads.map((upload) => ({ ...upload }));
  for (const [stelle, verweis] of verweise.entries()) {
    const datei = geprueft[stelle];
    const upload = neu[verweis.index];
    if (!datei) {
      delete upload.storageKey;
      delete upload.uploadToken;
      continue;
    }
    if (datei.kategorie !== upload.category || (datei.steckplatz ?? undefined) !== (upload.steckplatz ?? undefined)) {
      return { ok: false, error: STECKPLATZ_GEFAELSCHT };
    }
  }
  return { ok: true, uploads: neu };
}
