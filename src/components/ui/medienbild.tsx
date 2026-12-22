import type { ReactNode } from 'react';

import { MEDIENSTELLEN, gelieferteBildId, type MedienId } from '@/bilder/medienstellen';
import { bildAusRegister } from '@/bilder/register';
import { JsonLd } from '@/components/seo/json-ld';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { motivSchema } from '@/lib/seo/motiv-schema';

/*
 * Platz des Medien-Pakets (REQ-64): zeigt das gelieferte Bild, sobald es im Bildregister steht, sonst was die Stelle
 * heute zeigt, also ein vorhandenes Registerbild (`statt`) oder eine Zeichnung (`children`). Ohne beides entfällt der
 * Platz ganz, nie ein leerer Rahmen (DESIGN.md, Bildsprache). Das Bild steht fest im HTML und wechselt nie im Browser,
 * daher kein Layout-Sprung. Nur auf dem Server verwenden (Bildregister).
 */
export interface MedienbildProps {
  id: MedienId;
  /** Vorhandenes Registerbild bis zur Lieferung. */
  statt?: string;
  /** Vorhandene Zeichnung bis zur Lieferung. */
  children?: ReactNode;
  sizes: string;
  /** Text vor „· Symbolbild“; er gilt auch für `statt`. */
  unterschrift?: string;
  /** Ohne Bildzeile, wenn die Umgebung das Bild beschriftet. */
  ohneZeile?: boolean;
  className?: string;
}

export function Medienbild({ id, statt, children, sizes, unterschrift, ohneZeile = false, className }: MedienbildProps) {
  const geliefert = gelieferteBildId(id);
  const bildId = geliefert ?? statt;
  const eintrag = bildId ? bildAusRegister(bildId) : undefined;
  if (!eintrag) return children;
  const { ratio, einpassen, ring, seite, herkunft } = MEDIENSTELLEN[id];
  return (
    <figure className={className} data-medienplatz={id}>
      <div className="relative">
        <Bildrahmen bildId={eintrag.id} ratio={ratio} sizes={sizes} einpassen={geliefert ? einpassen : undefined} />
        {geliefert && ring && (
          // Ring um die gezeigte Stelle; der Satz unter dem Bild nennt sie.
          <span
            aria-hidden
            className="absolute aspect-square w-1/5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent ring-2 ring-white"
            style={{ left: `${ring.x}%`, top: `${ring.y}%` }}
          />
        )}
      </div>
      {!ohneZeile && (
        <figcaption className="mt-2 text-caption text-foreground-muted">
          {unterschrift ? `${unterschrift} ·\u00a0Symbolbild` : 'Symbolbild'}
        </figcaption>
      )}
      {geliefert && <JsonLd data={motivSchema({ ...eintrag, herkunft: id, seite, unterschrift: unterschrift ?? eintrag.alt }, herkunft)} />}
    </figure>
  );
}
