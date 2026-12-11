'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphWarenkorb } from '@/components/visual/glyphen/warenkorb';
import { useHydrated } from '@/lib/client-state';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { unitPriceForCodeLine } from '@/lib/pricing';
import { useCartStore } from '@/lib/store/cart';
import type { CodeLine, ProductClass } from '@/lib/types';

/*
 * Gemeinsamer Warenkorb-Kern für Standardartikel (Shop-Umbau A-110, Plan E1-02).
 * Artikelseite, Kaufkarte und Kaufleiste legen über dieselben zwei Hooks in den Warenkorb, damit es keine
 * zweite Kauflogik gibt: `useStandardImWarenkorb` zählt, was vom Artikel (in dieser Ausführung) schon im
 * Warenkorb liegt, `useStandardHinzufuegen` legt eine Menge ab, mit dem Staffelpreis nach der Gesamtmenge.
 * Höchstmenge, Beispielsperre und Verfügbarkeit prüft der Aufrufer; der Server rechnet beim Absenden neu
 * und lehnt Beispiele und nicht Lieferbares ab.
 */

/** Preisdaten eines Artikels oder einer Ausführung (Staffel nach `unitPriceForCodeLine`). */
export type StandardPreisdaten = Pick<CodeLine, 'priceCents' | 'bulkPrices'>;

/** Was eine Warenkorb-Position eines Standardartikels braucht. */
export interface StandardPosition {
  productId: string;
  /** Gewählte Ausführung, nur bei Artikeln mit Varianten. */
  variantId?: string;
  /** Anzeigename im Warenkorb, bei Varianten mit Ausführung. */
  bezeichnung: string;
  shippingClass: ProductClass;
  preisdaten: StandardPreisdaten;
  /** Zusatzschlüssel je Stück (A-129); ihr Aufpreis steckt schon in `preisdaten`. */
  zusatzschluessel?: number;
  /** Echtes Produktfoto für Schublade und Warenkorb; geht nicht in die Bestellung. */
  bildUrl?: string;
}

/**
 * Stückzahl dieses Artikels (in dieser Ausführung) im Warenkorb. Der Warenkorb liegt im Browser; vor dem
 * Hydrieren zählt er als leer, damit Server- und Browserausgabe übereinstimmen.
 */
export function useStandardImWarenkorb(productId: string, variantId?: string): number {
  const imWarenkorb = useCartStore((state) =>
    state.items.reduce(
      (summe, item) =>
        item.kind === 'standard' && item.productId === productId && item.variantId === variantId
          ? summe + item.qty
          : summe,
      0,
    ),
  );
  const geladen = useHydrated();
  return geladen ? imWarenkorb : 0;
}

/** Legt eine Menge in den Warenkorb; der Stückpreis richtet sich nach der Gesamtmenge (Staffel). */
export function useStandardHinzufuegen(): (position: StandardPosition, menge: number, vorhanden: number) => void {
  const addStandard = useCartStore((state) => state.addStandard);
  return (position, menge, vorhanden) => {
    addStandard({
      productId: position.productId,
      ...(position.variantId ? { variantId: position.variantId } : {}),
      label: position.bezeichnung,
      shippingClass: position.shippingClass,
      qty: menge,
      // Staffel nach der Gesamtmenge im Warenkorb; maßgeblich bleibt die Berechnung beim Absenden.
      unitPriceCents: unitPriceForCodeLine(position.preisdaten, vorhanden + menge),
      ...(position.zusatzschluessel ? { zusatzschluessel: position.zusatzschluessel } : {}),
      ...(position.bildUrl ? { bildUrl: position.bildUrl } : {}),
    });
  };
}

/** Nur Fotos von derselben Adresse merken (Medien des Betriebs); fremde Adressen zeigt der Warenkorb nicht. */
export function eigeneBildUrl(url: string | undefined | null): string | undefined {
  return url && url.startsWith('/') && !url.startsWith('//') ? url : undefined;
}

export interface InDenWarenkorbProps {
  /** Artikel ohne Ausführungswahl; Artikel mit Varianten führen über die Karte zur Artikelseite. */
  artikel: {
    id: string;
    name: string;
    priceCents: number;
    bulkPrices?: StandardPreisdaten['bulkPrices'];
    maxQty: number;
    shippingClass: ProductClass;
    example: boolean;
  };
  /** Echtes Produktfoto (Adresse der Medien), damit Schublade und Warenkorb es zeigen. */
  bildUrl?: string;
  className?: string;
}

/** Wie lange der Knopf nach dem Hinzufügen „Im Warenkorb“ zeigt. */
const BESTAETIGUNG_MS = 2000;

/**
 * Schnellkauf der Kaufkarte (A-110, Plan E1-02): legt ein Stück in den Warenkorb, ohne die Seite zu
 * wechseln. Danach steht zwei Sekunden „Im Warenkorb“ mit Haken, eine Ansage nennt Artikel und Menge, und
 * der Zähler im Kopf springt. Beispielartikel und erreichte Höchstmenge sperren den Knopf mit sichtbarem
 * Grund. Der Knopf liegt über dem Kartenlink (`relative z-10`), damit der Klick nicht zur Artikelseite geht.
 */
export function InDenWarenkorb({ artikel, bildUrl, className }: InDenWarenkorbProps) {
  const vorhanden = useStandardImWarenkorb(artikel.id);
  const hinzufuegen = useStandardHinzufuegen();
  const [bestaetigt, setBestaetigt] = useState(false);
  const [ansage, setAnsage] = useState('');
  const uhr = useRef<number | undefined>(undefined);
  const hinweisId = useId();

  useEffect(() => () => window.clearTimeout(uhr.current), []);

  const frei = Math.max(0, artikel.maxQty - vorhanden);
  const bestellbar = !artikel.example && frei > 0 && artikel.priceCents > 0;
  const sperrgrund = artikel.example
    ? 'Beispielartikel, nicht bestellbar'
    : frei === 0
      ? `Höchstmenge von ${formatNumber(artikel.maxQty)} Stück liegt im Warenkorb`
      : null;

  function klick() {
    if (!bestellbar) return;
    hinzufuegen(
      {
        productId: artikel.id,
        bezeichnung: artikel.name,
        shippingClass: artikel.shippingClass,
        preisdaten: artikel,
        bildUrl: eigeneBildUrl(bildUrl),
      },
      1,
      vorhanden,
    );
    setBestaetigt(true);
    setAnsage(`1 × ${artikel.name} wurde in den Warenkorb gelegt.`);
    window.clearTimeout(uhr.current);
    uhr.current = window.setTimeout(() => setBestaetigt(false), BESTAETIGUNG_MS);
  }

  return (
    <div className={cn('relative z-10', className)}>
      <Button
        type="button"
        size="lg"
        fullWidth
        onClick={klick}
        disabled={!bestellbar}
        aria-label={`${bestaetigt ? 'Im Warenkorb' : 'In den Warenkorb'}: ${artikel.name}`}
        aria-describedby={sperrgrund ? hinweisId : undefined}
      >
        {bestaetigt ? <GlyphHaken size={18} aria-hidden="true" /> : <GlyphWarenkorb size={18} aria-hidden="true" />}
        {bestaetigt ? 'Im Warenkorb' : 'In den Warenkorb'}
      </Button>
      {sperrgrund && (
        <p id={hinweisId} className="mt-2 text-small text-foreground-muted">
          {sperrgrund}
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {ansage}
      </p>
    </div>
  );
}
