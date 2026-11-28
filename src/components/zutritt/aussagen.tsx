import { cn } from '@/lib/cn';
import { GlyphHaken } from '@/components/visual/glyphen/haken';

import { ABRUF, ABRUF_TEXT, quellenDomains, type Aussage } from './systeme';

/*
 * Herstellerangaben als Liste mit sichtbarer Herkunft (Paket B28-OBJEKT-02, R4): Jede Aussage trägt ihre Quelle
 * in den Daten (`systeme.ts`); unter der Liste stehen die Domain des Herstellers und das Abrufdatum.
 */

export function Herkunft({ aussagen, className }: { aussagen: readonly Aussage[]; className?: string }) {
  const domains = quellenDomains(aussagen);
  if (domains.length === 0) return null;
  return (
    <p className={cn('text-small text-foreground-muted', className)}>
      Angaben laut Hersteller ({domains.join(', ')}), abgerufen am <time dateTime={ABRUF}>{ABRUF_TEXT}</time>.
    </p>
  );
}

export function AussagenListe({
  aussagen,
  className,
  herkunft = true,
}: {
  aussagen: readonly Aussage[];
  className?: string;
  /** Herkunft unter der Liste; aus, wenn sie an anderer Stelle für mehrere Listen steht. */
  herkunft?: boolean;
}) {
  if (aussagen.length === 0) return null;
  return (
    <div className={className}>
      <ul className="space-y-2.5">
        {aussagen.map((aussage) => (
          <li key={`${aussage.quelle}-${aussage.id}`} className="flex gap-2.5 text-small leading-relaxed text-foreground">
            <GlyphHaken size={16} className="mt-1 shrink-0 text-primary" />
            <span>{aussage.text}</span>
          </li>
        ))}
      </ul>
      {herkunft && <Herkunft aussagen={aussagen} className="mt-3" />}
    </div>
  );
}
