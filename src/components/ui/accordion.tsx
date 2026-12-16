'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/cn';
import { GlyphMinus } from '@/components/visual/glyphen/minus';
import { GlyphPlus } from '@/components/visual/glyphen/plus';

/*
 * FAQ-Akkordeon (Dokument 07, Abschnitt 16; Fusionslauf F3 Paket B5): ruhig, ohne Kästen und ohne Trennlinien.
 * Die Frage ist eine Überschrift der Ebene 3 mit einem Schalter über die ganze Zeile, der Plus-Kreis sitzt rechts.
 * Motion-Paket M5: Nach dem ersten Klick klappen Antworten in der Höhe auf und zu (`.sm24-klappe`, reines CSS,
 * `hidden` bleibt die Wahrheit für Vorleser und Suchmaschinen), das Plus/Minus dreht herein.
 */

export interface AccordionItem {
  question: string;
  answer: string;
}

export function Accordion({ items, className }: { items: AccordionItem[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  // Überblenden nur nach einem Klick: Die beim Laden offene erste Antwort steht sofort da und hängt
  // nicht an der Einblendung des Abschnitts (kein Auftritt beim Scrollen, Dokument 09, Abschnitt 0).
  const [geklickt, setGeklickt] = useState(false);
  const baseId = useId();

  if (items.length === 0) return null;

  return (
    <div className={className}>
      {items.map((item, index) => {
        const isOpen = open === index;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                onClick={() => {
                  setGeklickt(true);
                  setOpen(isOpen ? null : index);
                }}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className={cn(
                  'group relative flex min-h-12 w-full items-center text-left text-foreground',
                  'rounded-feld py-[18px] pr-[52px] lg:py-[22px] lg:pr-14',
                  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden',
                )}
              >
                <span className="text-body leading-6 font-bold text-foreground zeiger:group-hover:underline">
                  {item.question}
                </span>
                {/* Plus-Kreis rechts mittig; Glyphe in Akzentfarbe, die Zeile selbst ist die Trefferfläche. */}
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 right-[10px] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-accent-soft text-accent lg:right-3"
                >
                  {isOpen ? (
                    <GlyphMinus size={20} className={geklickt ? 'sm24-dreh-ein' : undefined} />
                  ) : (
                    <GlyphPlus size={20} className={geklickt ? 'sm24-dreh-ein' : undefined} />
                  )}
                </span>
              </button>
            </h3>
            {/* Der Inhalt bleibt im Dokument, damit `aria-controls` immer auf ein Element zeigt. */}
            <div
              id={panelId}
              hidden={!isOpen}
              className={cn(
                'max-w-[68ch] pb-[22px] text-body leading-[27px] text-foreground',
                geklickt && 'sm24-klappe',
                isOpen && geklickt && 'sm24-fade [--sm24-duration:var(--dauer-quick)]',
              )}
            >
              {/* Antworttext: `hyphens-auto` wie im Bestand, Zeilenmaß über die Breite der Fläche. */}
              <p className="hyphens-auto">{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
