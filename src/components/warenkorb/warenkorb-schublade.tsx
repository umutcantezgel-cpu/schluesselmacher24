'use client';

import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useHydrated } from '@/lib/client-state';
import { cn } from '@/lib/cn';
import { formatCents } from '@/lib/format';
import { MAGTEC_PROFIL } from '@/lib/abus-magtec/profil';
import { PZ88_PROFIL } from '@/lib/bks-pz88/profil';
import { cartTotals } from '@/lib/pricing';
import { useCartStore } from '@/lib/store/cart';
import { useWarenkorbSchublade } from '@/lib/store/schublade';
import type { CartItem } from '@/lib/types';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { ButtonLink } from '@/components/ui/button';
import { GlyphKreuz } from '@/components/visual/glyphen/kreuz';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { SM24_CADENCE } from '@/components/visual/motion/springs';

/**
 * Warenkorb-Schublade (Fusionslauf F2): fährt von rechts herein, wie das Menü. Zeigt nur an und führt weiter;
 * Preise kommen aus dem Warenkorb-Store und werden genauso summiert wie auf der Warenkorbseite.
 * Steht einmal im Layout und liest ihren Zustand aus `useWarenkorbSchublade`.
 * Motion-Paket M4: Öffnen gleitet mit langer Auslaufkurve, Schließen bleibt kurz; die Positionen fahren bei
 * jedem Öffnen gestaffelt ein (Takt `SM24_CADENCE.micro`). Beträge stehen still (R9).
 */

/** Knopf als Kontur (Rand 2 px in Akzentfarbe, 48 px hoch, volle Breite). */
const KONTUR =
  'inline-flex h-12 w-full items-center justify-center rounded-knopf border-2 border-accent px-5 text-body font-semibold text-foreground hover:bg-surface-muted';

/**
 * Bezeichnung einer Position aus dem Store. Die Namen der Schlüssel nach Code und der Zylinder stehen im
 * Katalog, den die Schublade nicht hat; dort zeigen wir die Art der Position.
 */
function bezeichnung(item: CartItem): { titel: string; zeile?: string } {
  switch (item.kind) {
    case 'code-schluessel':
      return { titel: 'Schlüssel nach Code', zeile: `Code ${item.code}` };
    case 'zylinder-schliessung':
      return { titel: 'Gleichschließende Zylinder' };
    case 'standard':
      return { titel: item.label };
    case 'bks-pz88':
      return { titel: PZ88_PROFIL.positionArt };
    case 'abus-magtec':
      return { titel: MAGTEC_PROFIL.positionArt };
  }
}

/** Fokussierbare Elemente innerhalb eines Bereichs, in Reihenfolge. */
function fokussierbare(wurzel: HTMLElement | null): HTMLElement[] {
  if (!wurzel) return [];
  return Array.from(
    wurzel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'),
  );
}

export function WarenkorbSchublade() {
  const offen = useWarenkorbSchublade((state) => state.offen);
  const schliessen = useWarenkorbSchublade((state) => state.schliessen);
  const items = useCartStore((state) => state.items);
  // Der Warenkorb liegt im Browser; vor dem Hydrieren zeigen wir keine Positionen.
  const geladen = useHydrated();
  const pathname = usePathname();

  const panelRef = useRef<HTMLDivElement>(null);
  const schliessenKnopfRef = useRef<HTMLButtonElement>(null);
  const ausloeser = useRef<HTMLElement | null>(null);
  const warOffen = useRef(false);

  // Seitenwechsel schließt die Schublade.
  useEffect(() => {
    schliessen();
  }, [pathname, schliessen]);

  // Beim Öffnen: auslösendes Element merken, Seite nicht mitscrollen lassen, Fokus auf „Schließen“.
  useEffect(() => {
    if (!offen) return;
    ausloeser.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    const bild = requestAnimationFrame(() => schliessenKnopfRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(bild);
      document.body.style.overflow = '';
    };
  }, [offen]);

  // Beim Schließen: Fokus zurück zum auslösenden Element, sofern er noch im Panel oder verloren ist.
  useEffect(() => {
    if (offen) {
      warOffen.current = true;
      return;
    }
    if (!warOffen.current) return;
    warOffen.current = false;
    const aktiv = document.activeElement;
    const fokusVerloren = !aktiv || aktiv === document.body;
    if (fokusVerloren || (aktiv instanceof Node && panelRef.current?.contains(aktiv))) {
      ausloeser.current?.focus({ preventScroll: true });
    }
    ausloeser.current = null;
  }, [offen]);

  // Escape schließt.
  useEffect(() => {
    if (!offen) return;
    const taste = (event: KeyboardEvent) => {
      if (event.key === 'Escape') schliessen();
    };
    document.addEventListener('keydown', taste);
    return () => document.removeEventListener('keydown', taste);
  }, [offen, schliessen]);

  // Fokusfalle: Tab und Shift+Tab bleiben im Panel.
  const fokusFalle = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const elemente = fokussierbare(panelRef.current);
    if (elemente.length === 0) return;
    const erstes = elemente[0];
    const letztes = elemente[elemente.length - 1];
    if (event.shiftKey && document.activeElement === erstes) {
      event.preventDefault();
      letztes.focus();
    } else if (!event.shiftKey && document.activeElement === letztes) {
      event.preventDefault();
      erstes.focus();
    }
  };

  const zeigen = geladen ? items : [];
  // Dieselbe Summe wie auf der Warenkorbseite: Stückpreis mal Menge, ohne Versand.
  const zwischensumme = cartTotals({ items: zeigen, updatedAt: '' }, []).itemsCents;

  return (
    <>
      {offen && (
        <div
          aria-hidden="true"
          onClick={schliessen}
          className="fixed inset-0 z-overlay animate-schleier-ein bg-surface-ink/70"
        />
      )}

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Warenkorb"
        aria-hidden={offen ? undefined : true}
        inert={!offen}
        onKeyDown={fokusFalle}
        className={cn(
          'fixed inset-y-0 right-0 z-drawer flex w-[min(440px,100vw)] flex-col bg-surface',
          'transition-transform ruhig:transition-none',
          offen ? 'translate-x-0 shadow-overlay duration-slow ease-enter' : 'translate-x-full duration-base ease-standard',
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
          <h2 className="text-title font-bold text-foreground">Warenkorb</h2>
          <button
            ref={schliessenKnopfRef}
            type="button"
            onClick={schliessen}
            aria-label="Warenkorb schließen"
            className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-feld hover:bg-surface-muted"
          >
            <GlyphKreuz size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6">
          {geladen && zeigen.length === 0 && (
            <div className="flex flex-col gap-6">
              <p className="text-body text-foreground">Ihr Warenkorb ist leer.</p>
              <Link href="/shop" onClick={schliessen} className={KONTUR}>
                Zum Shop
              </Link>
            </div>
          )}

          {zeigen.length > 0 && (
            <ul
              key={offen ? 'offen' : 'zu'}
              aria-label="Positionen"
              className="divide-y divide-border border-y border-border"
            >
              {zeigen.map((item, index) => {
                const { titel, zeile } = bezeichnung(item);
                return (
                  <li
                    key={item.uid}
                    className="sm24-ein-teil flex items-start justify-between gap-4 py-4"
                    style={motionStyle(0.14 + Math.min(index, 8) * SM24_CADENCE.micro, 0.5)}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{titel}</p>
                      {zeile && <p className="text-small text-foreground-muted">{zeile}</p>}
                      <p className="text-small text-foreground-muted">Menge {item.qty}</p>
                    </div>
                    <p className="shrink-0 text-body font-semibold tabular-nums text-foreground">
                      {formatCents(item.unitPriceCents * item.qty)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {zeigen.length > 0 && (
          <div className="border-t border-border p-6">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-body text-foreground-muted">Zwischensumme</p>
              <p className="text-body font-semibold tabular-nums text-foreground">{formatCents(zwischensumme)}</p>
            </div>
            <PreisHinweis variante="mit-versand" className="mt-3" />

            <div className="mt-5 flex flex-col gap-3">
              <Link href="/warenkorb" onClick={schliessen} className={KONTUR}>
                Zum Warenkorb
              </Link>
              <ButtonLink href="/kasse" size="md" fullWidth className="h-12" onClick={schliessen}>
                Zur Kasse
              </ButtonLink>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
