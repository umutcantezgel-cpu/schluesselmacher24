import type { ReactNode } from 'react';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { cn } from '@/lib/cn';

/*
 * Leerzustand (Dokument 04, Abschnitt 10.17; Fusionslauf F3 Paket B5): zentriert, eine Aktion, ohne Karte.
 * Die Illustration steht nur, wenn ein Bild im Register ist (`bildId`); sonst nur Titel, Satz und Aktion.
 */

export interface LeerzustandProps {
  /** ID im Bildregister (`src/bilder/register.ts`). Ohne ID keine Illustration. */
  bildId?: string;
  /** Eigenes Bild statt eines Registerbildes, etwa ein Moment (`MomentBild`). */
  bild?: ReactNode;
  titel: string;
  /** Erklärender Satz in Sie-Form. */
  satz: string;
  /** Genau eine Aktion, z. B. ein Knopf oder ein Link. */
  aktion?: ReactNode;
  className?: string;
}

export function Leerzustand({ bildId, bild, titel, satz, aktion, className }: LeerzustandProps) {
  return (
    <div className={cn('mx-auto flex flex-col items-center py-12 text-center', className)}>
      {bild ?? (bildId ? (
        <div className="w-40">
          <Bildrahmen bildId={bildId} ratio="1/1" einpassen="contain" sizes="160px" radius="keiner" />
        </div>
      ) : null)}
      <h2 className="mt-6 text-title font-bold text-foreground">{titel}</h2>
      <p className="mt-3 max-w-measure text-body text-foreground-muted">{satz}</p>
      {aktion ? <div className="mt-6">{aktion}</div> : null}
    </div>
  );
}
