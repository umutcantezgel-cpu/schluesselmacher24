'use client';

import { useEffect, useState } from 'react';

import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { Button } from '@/components/ui/button';

export interface KaufLeisteProps {
  /** Kennung des Kaufknopfs in der Optionsbox; die Leiste erscheint, solange er nicht zu sehen ist. */
  knopfId: string;
  /** Kennung der Optionsbox, zu der der Leistenknopf springt. */
  zielId: string;
  /** Fertig formatierter Preis wie in der Kaufbox; ohne Preis „Preis auf Anfrage“. */
  preis: string | null;
}

/**
 * Feste Kaufleiste am Smartphone (Dokument 10, Abschnitt 5.4): Preis mit Pflichtzusatz und ein Knopf, der
 * nur zur Optionsbox springt und dort den Kaufknopf in den Fokus setzt. Sie legt nichts in den Warenkorb,
 * damit es keine zweite Kauflogik gibt. Sichtbar nur, solange der Kaufknopf aus dem Bild ist; dann
 * blendet `.sm24-eigene-leiste` die globale Aktionsleiste aus. Ab 1024 px steht die Kaufbox fest daneben.
 */
export function KaufLeiste({ knopfId, zielId, preis }: KaufLeisteProps) {
  const [sichtbar, setSichtbar] = useState(false);

  useEffect(() => {
    const knopf = document.getElementById(knopfId);
    if (!knopf || typeof IntersectionObserver === 'undefined') return;
    const beobachter = new IntersectionObserver(([eintrag]) => setSichtbar(!eintrag.isIntersecting));
    beobachter.observe(knopf);
    return () => beobachter.disconnect();
  }, [knopfId]);

  if (!sichtbar) return null;

  function zurAuswahl() {
    const ziel = document.getElementById(zielId);
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ziel?.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' });
    const knopf = document.getElementById(knopfId);
    if (knopf instanceof HTMLButtonElement && !knopf.disabled) knopf.focus({ preventScroll: true });
    else ziel?.focus({ preventScroll: true });
  }

  return (
    <div className="sm24-eigene-leiste pb-safe-area fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-background lg:hidden">
      <div className="shell flex min-h-16 items-center justify-between gap-4 py-2">
        <div className="min-w-0">
          {preis ? (
            <p className="text-[1.25rem] font-bold leading-7 tabular-nums text-foreground">{preis}</p>
          ) : (
            <p className="text-body font-bold text-foreground">Preis auf Anfrage</p>
          )}
          {preis && <PreisHinweis className="text-caption leading-5" />}
        </div>
        <Button type="button" size="lg" className="shrink-0" onClick={zurAuswahl}>
          Zur Auswahl
        </Button>
      </div>
    </div>
  );
}
