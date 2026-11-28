'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

/*
 * Gewählte Variante eines Artikels (Paket B28-SHOP-01), geteilt zwischen Galerie und Kaufbereich. Beide stehen
 * im Raster der Seite an verschiedenen Stellen; der Rest der Seite bleibt eine Server-Komponente.
 */

export interface ArtikelWahlWert {
  /** Kennung der gewählten Variante; ohne Varianten `undefined`. */
  variantId: string | undefined;
  waehlen: (variantId: string) => void;
}

const WahlKontext = createContext<ArtikelWahlWert | null>(null);

/** Hält die Wahl; `start` ist die Variante, die Server und Browser zuerst zeigen. */
export function ArtikelWahl({ start, children }: { start?: string; children: ReactNode }) {
  const [variantId, waehlen] = useState<string | undefined>(start);
  const wert = useMemo(() => ({ variantId, waehlen }), [variantId]);
  return <WahlKontext.Provider value={wert}>{children}</WahlKontext.Provider>;
}

/** Wahl der Seite; außerhalb von `ArtikelWahl` (Artikel ohne Varianten, Tests) `null`. */
export function useArtikelWahl(): ArtikelWahlWert | null {
  return useContext(WahlKontext);
}
