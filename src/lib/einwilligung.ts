'use client';

import { useCallback, useSyncExternalStore } from 'react';

import { removeStoredValue, writeStoredValue } from '@/lib/client-state';

/* ==========================================================================
   Einwilligung im Browser (Seite „Cookie-Einstellungen“ und Hinweis)
   Gespeichert im lokalen Speicher. Änderungen melden sich im selben Tab
   über ein eigenes Ereignis, aus anderen Tabs über `storage`.
   ========================================================================== */

export const EINWILLIGUNG_SCHLUESSEL = 'sm24-cookie-einwilligung';
const GEAENDERT = 'sm24:einwilligung';

/**
 * Fassung der Abfrage (A-168). Kommt ein neuer Zweck oder eine neue Art von Messdaten hinzu, steigt sie, und jede
 * ältere Auswahl gilt als nicht getroffen: der Hinweis fragt erneut. Fassung 2 (REQ-57): Zur Statistik gehören
 * jetzt auch Schritte und Abbrüche in Formularen und Konfiguratoren; dafür gilt keine ältere Zustimmung.
 */
export const EINWILLIGUNG_FASSUNG = 2;
/** Nach zwölf Monaten fragt der Hinweis erneut (A-168); bis dahin gilt die Auswahl, auch eine Ablehnung. */
export const EINWILLIGUNG_GUELTIG_MS = 365 * 24 * 60 * 60 * 1000;

export interface Einwilligung {
  notwendig: true;
  statistik: boolean;
  komfort: boolean;
  updatedAt: string;
}

/**
 * Gespeicherte Auswahl aus dem Rohwert; `null`, solange nichts gültig entschieden ist: ohne Eintrag, bei
 * fremder Fassung, ohne lesbares Datum oder wenn die Auswahl älter als zwölf Monate ist.
 */
export function einwilligungLesen(raw: string | null, jetzt: number = Date.now()): Einwilligung | null {
  if (!raw) return null;
  try {
    const wert = JSON.parse(raw) as Partial<Einwilligung> & { fassung?: unknown };
    if (wert.fassung !== EINWILLIGUNG_FASSUNG) return null;
    const zeit = typeof wert.updatedAt === 'string' ? Date.parse(wert.updatedAt) : Number.NaN;
    if (!Number.isFinite(zeit) || jetzt - zeit > EINWILLIGUNG_GUELTIG_MS) return null;
    return {
      notwendig: true,
      statistik: wert.statistik === true,
      komfort: wert.komfort === true,
      updatedAt: wert.updatedAt as string,
    };
  } catch {
    return null;
  }
}

function melden() {
  window.dispatchEvent(new Event(GEAENDERT));
}

/** Speichert die Auswahl und meldet sie im selben Tab. Gibt zurück, ob es geklappt hat. */
export function einwilligungSpeichern(auswahl: Omit<Einwilligung, 'notwendig' | 'updatedAt'>): Einwilligung | null {
  const wert: Einwilligung = { notwendig: true, ...auswahl, updatedAt: new Date().toISOString() };
  if (!writeStoredValue(EINWILLIGUNG_SCHLUESSEL, JSON.stringify({ ...wert, fassung: EINWILLIGUNG_FASSUNG }))) return null;
  melden();
  return wert;
}

/** Entfernt die Auswahl (etwa beim Löschen aller gespeicherten Daten) — gilt als Widerruf. */
export function einwilligungEntfernen(): void {
  removeStoredValue(EINWILLIGUNG_SCHLUESSEL);
  melden();
}

/** Rohwert der Einwilligung, aktuell auch nach Änderungen im selben Tab. Auf dem Server `null`. */
export function useEinwilligungRoh(): string | null {
  const subscribe = useCallback((onChange: () => void) => {
    function beiSpeicher(event: StorageEvent) {
      if (event.key === EINWILLIGUNG_SCHLUESSEL || event.key === null) onChange();
    }
    window.addEventListener('storage', beiSpeicher);
    window.addEventListener(GEAENDERT, onChange);
    return () => {
      window.removeEventListener('storage', beiSpeicher);
      window.removeEventListener(GEAENDERT, onChange);
    };
  }, []);
  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(EINWILLIGUNG_SCHLUESSEL);
    } catch {
      return null;
    }
  }, []);
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
