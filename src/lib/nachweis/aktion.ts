'use server';

import { z } from 'zod';

import { getRecord, vorgangDateienNachreichen } from '@/lib/data';
import { DateienNichtZugeordnetFehler } from '@/lib/data/dateien-nicht-zugeordnet';
import { storageStatus } from '@/lib/integrations';
import { verifyAccessToken } from '@/lib/server/access-token';
import { benachrichtigeNachweis } from '@/lib/server/benachrichtigungen';
import { fehlerArt } from '@/lib/server/fehler-art';
import { OHNE_SPEICHER } from '@/lib/server/ohne-speicher';
import { LIMITS, RATE_LIMIT_MESSAGE, allowRequest } from '@/lib/server/rate-limit';
import { uploadMetaSchema } from '@/lib/server/record-schema';
import { unterlagenAusAblage } from '@/lib/server/unterlagen-ablage';
import { kundenvorgaengeAnnehmen } from '@/lib/umgebung';

import {
  DATEIEN_JE_VORGANG,
  NACHWEIS_ARTEN,
  NACHWEIS_ART_DATEN,
  NACHWEIS_DATEIEN_JE_VERSAND,
  NACHWEIS_MELDUNG,
  NACHWEIS_NOTIZ,
} from './arten';
import { nachweisAnsicht, summaryNachgereicht } from './stand';

export interface NachweisAntwort {
  ok: boolean;
  meldung: string;
}

export interface NachweisEingabe {
  recordId: string;
  token: string;
  art: string;
  uploads: unknown[];
}

const eingabeSchema = z.object({
  recordId: z.string().min(1).max(40),
  token: z.string().min(1).max(128),
  art: z.enum(NACHWEIS_ARTEN),
  uploads: uploadMetaSchema.max(NACHWEIS_DATEIEN_JE_VERSAND),
});

const abgelehnt = (meldung: string): NachweisAntwort => ({ ok: false, meldung });

/**
 * Der Kunde reicht auf seiner Vorgangsseite einen Nachweis nach (E-07). Die Dateien liegen schon in der Ablage
 * (api/kunden-upload prüft Typ und Größe); hier folgen Zugriffsschlüssel, Zustand des Vorgangs, Art und Anzahl. Der
 * Schlüssel und der Zustand gelten erst unter der Sperre des Vorgangs. Danach steht der Nachweis auf „liegt vor, bitte
 * prüfen“ und das Team bekommt eine Mail. Unbekannter Vorgang und falscher Schlüssel antworten gleich.
 */
export async function nachweisNachreichen(eingabe: NachweisEingabe): Promise<NachweisAntwort> {
  if (!kundenvorgaengeAnnehmen()) return abgelehnt(OHNE_SPEICHER);
  if (!(await allowRequest(LIMITS.status))) return abgelehnt(RATE_LIMIT_MESSAGE);

  const geprueft = eingabeSchema.safeParse(eingabe);
  if (!geprueft.success) return abgelehnt(NACHWEIS_MELDUNG.zugang);
  const { recordId, token, art, uploads } = geprueft.data;

  const vorher = await getRecord(recordId);
  if (!vorher || !verifyAccessToken(token, vorher.accessTokenHash)) return abgelehnt(NACHWEIS_MELDUNG.zugang);
  if (!nachweisAnsicht(vorher)?.arten.includes(art)) return abgelehnt(NACHWEIS_MELDUNG.geschlossen);
  if (!storageStatus().configured) return abgelehnt(NACHWEIS_MELDUNG.ohneAblage);

  // Art und Steckplatz jeder Datei gelten nur, wie sie der Server beim Hochladen gespeichert hat.
  const { name, kategorie, steckplatz, mindestens } = NACHWEIS_ART_DATEN[art];
  const ausAblage = await unterlagenAusAblage(uploads);
  if (!ausAblage.ok) return abgelehnt(ausAblage.error);
  const dateien = ausAblage.uploads.flatMap((datei) =>
    datei.storageKey && datei.uploadToken && datei.category === kategorie && datei.steckplatz === steckplatz
      ? [{ ...datei, storageKey: datei.storageKey, uploadToken: datei.uploadToken }]
      : [],
  );
  if (dateien.length < uploads.length) return abgelehnt(NACHWEIS_MELDUNG.dateien);
  if (dateien.length < mindestens) return abgelehnt(mindestens === 2 ? NACHWEIS_MELDUNG.karte : NACHWEIS_MELDUNG.auswahl);

  const jetzt = new Date().toISOString();
  let grund: string = NACHWEIS_MELDUNG.zugang;
  try {
    const vorgang = await vorgangDateienNachreichen(
      recordId,
      dateien.map(({ storageKey, uploadToken }) => ({ id: storageKey, uploadToken })),
      (v) => {
        if (!verifyAccessToken(token, v.accessTokenHash)) return null;
        if (!nachweisAnsicht(v)?.arten.includes(art)) {
          grund = NACHWEIS_MELDUNG.geschlossen;
          return null;
        }
        if (v.uploads.length + dateien.length > DATEIEN_JE_VORGANG) {
          grund = NACHWEIS_MELDUNG.zuViele;
          return null;
        }
        return {
          nachweis: 'liegt-vor',
          uploads: [
            ...v.uploads,
            ...dateien.map(({ fileName, sizeBytes, mimeType, category, storageKey }) => ({
              id: `${v.id}-nachweis-${storageKey}`,
              fileName,
              sizeBytes,
              mimeType,
              category,
              steckplatz,
              storageKey,
              uploadedAt: jetzt,
            })),
          ],
          ...(art === 'fahrzeugschein' ? { summary: summaryNachgereicht(v.summary, jetzt) } : {}),
          timeline: [...v.timeline, { at: jetzt, actor: 'kunde', message: `Nachweis hochgeladen: ${name}.` }],
          internalNotes: [
            ...v.internalNotes,
            { at: jetzt, actor: 'system', message: `${NACHWEIS_NOTIZ}Der Kunde hat hochgeladen: ${name} (${dateien.length} ${dateien.length === 1 ? 'Datei' : 'Dateien'}). Bitte prüfen.` },
          ],
        };
      },
    );
    if (!vorgang) return abgelehnt(grund);
    await benachrichtigeNachweis({ vorgang, art: name, kennung: dateien[0].storageKey });
    return { ok: true, meldung: NACHWEIS_MELDUNG.gespeichert };
  } catch (fehler) {
    if (fehler instanceof DateienNichtZugeordnetFehler) return abgelehnt(NACHWEIS_MELDUNG.dateien);
    console.error('[nachweis] Nachweis nicht gespeichert:', fehlerArt(fehler));
    return abgelehnt(NACHWEIS_MELDUNG.fehler);
  }
}
