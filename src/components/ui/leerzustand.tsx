import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/*
 * Leerzustand (Dokument 04, Abschnitt 10.17; Fusionslauf F3 Paket B5): zentriert, eine Aktion, ohne Karte.
 * Ein Bild steht nur, wenn der Aufrufer eines übergibt (etwa einen Moment, `MomentBild`); sonst nur Titel, Satz
 * und Aktion. Bewusst ohne Bildregister: Die Warenkorb-Schublade steht auf jeder Seite, und das Register trüge
 * sonst alle Bilddaten in das Skript jeder Seite (A-160).
 */

export interface LeerzustandProps {
  /** Bild über dem Titel, etwa ein Moment (`MomentBild`). Ohne Bild keine Illustration. */
  bild?: ReactNode;
  titel: string;
  /** Erklärender Satz in Sie-Form. */
  satz: string;
  /** Genau eine Aktion, z. B. ein Knopf oder ein Link. */
  aktion?: ReactNode;
  className?: string;
}

export function Leerzustand({ bild, titel, satz, aktion, className }: LeerzustandProps) {
  return (
    <div className={cn('mx-auto flex flex-col items-center py-12 text-center', className)}>
      {bild}
      <h2 className="mt-6 text-title font-bold text-foreground">{titel}</h2>
      <p className="mt-3 max-w-measure text-body text-foreground-muted">{satz}</p>
      {aktion ? <div className="mt-6">{aktion}</div> : null}
    </div>
  );
}
