'use client';

import { useEffect, useId, useRef, type MouseEvent as ReactMouseEvent, type ReactNode, type SyntheticEvent } from 'react';
import { cn } from '@/lib/cn';
import { GlyphKreuz } from '@/components/visual/glyphen/kreuz';

/*
 * Dialog (Dokument 04, Abschnitt 10.15; Fusionslauf F3 Paket B5): natives <dialog> mit showModal().
 * Escape meldet sich über das cancel-Ereignis, Klick außerhalb der Fläche schließt, der Fokus kehrt zum Auslöser zurück.
 * Der Zustand gehört dem Aufrufer (`offen`); der Dialog ruft nur `beiSchliessen` auf.
 */

export interface DialogProps {
  offen: boolean;
  beiSchliessen: () => void;
  titel: string;
  children: ReactNode;
  /** Aktionen unten rechts (mobil über die volle Breite unten). */
  aktionen?: ReactNode;
  className?: string;
}

export function Dialog({ offen, beiSchliessen, titel, children, aktionen, className }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ausloeser = useRef<HTMLElement | null>(null);
  const titelId = useId();

  // Öffnen und Schließen folgen dem Zustand des Aufrufers.
  useEffect(() => {
    const el = dialogRef.current;
    if (!el || typeof el.showModal !== 'function') return;
    if (offen && !el.open) {
      ausloeser.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      el.showModal();
    } else if (!offen && el.open) {
      el.close();
      // Fokus zurück zum auslösenden Element, sofern es noch da ist.
      ausloeser.current?.focus({ preventScroll: true });
      ausloeser.current = null;
    }
  }, [offen]);

  // Escape: das Ereignis abfangen und den Zustand des Aufrufers melden, damit beide Seiten übereinstimmen.
  const beiAbbruch = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    beiSchliessen();
  };

  // Klick auf den Hintergrund (außerhalb der Fläche) schließt.
  const beiKlick = (event: ReactMouseEvent<HTMLDialogElement>) => {
    const rahmen = dialogRef.current?.getBoundingClientRect();
    if (!rahmen) return;
    const ausserhalb =
      event.clientX < rahmen.left || event.clientX > rahmen.right || event.clientY < rahmen.top || event.clientY > rahmen.bottom;
    if (ausserhalb) beiSchliessen();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titelId}
      onCancel={beiAbbruch}
      onClick={beiKlick}
      className={cn(
        'backdrop:bg-surface-ink/70',
        'm-auto w-[calc(100%-32px)] max-w-lg max-h-[calc(100%-32px)] overflow-y-auto rounded-karte bg-surface p-6 text-foreground shadow-overlay',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titelId} className="text-title font-bold text-foreground">
          {titel}
        </h2>
        <button
          type="button"
          aria-label="Schließen"
          onClick={beiSchliessen}
          className="-mt-2 -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-knopf text-foreground hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
        >
          <GlyphKreuz size={20} />
        </button>
      </div>
      <div className="mt-4 text-body text-foreground">{children}</div>
      {aktionen ? (
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end [&>*]:w-full sm:[&>*]:w-auto">{aktionen}</div>
      ) : null}
    </dialog>
  );
}
