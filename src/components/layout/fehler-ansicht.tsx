import type { ReactNode } from 'react';
import Link from 'next/link';
import { MomentBild } from '@/components/visual/moment-bild';
import { NAV_AREAS } from '@/lib/navigation';

export interface FehlerAnsichtProps {
  /** Themenzeile, z. B. „Fehler 404“. */
  eyebrow: string;
  title: string;
  lead: string;
  /** Aktionen: ein Hauptknopf, daneben höchstens ein Textlink (T11). */
  aktionen: ReactNode;
  /** Zusatz unter dem Text, z. B. eine Fehlerkennung. */
  children?: ReactNode;
}

/**
 * Gemeinsame Ansicht für „Seite nicht gefunden“ und technische Fehler:
 * links Text und Auswege, rechts der Moment „verlorener Schlüssel“ (GE097, A-158), darunter alle Bereiche.
 * Ohne Hooks, daher auch in der Client-Fehlergrenze nutzbar.
 */
export function FehlerAnsicht({ eyebrow, title, lead, aktionen, children }: FehlerAnsichtProps) {
  return (
    <div className="shell py-section-tight">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-gutter">
        <div className="lg:col-span-6">
          <p className="text-small font-semibold text-foreground-muted">{eyebrow}</p>
          <h1 className="mt-3 text-seitentitel font-bold text-foreground">{title}</h1>
          <p className="mt-4 max-w-measure text-lead text-foreground-muted">{lead}</p>
          {children}
          <div className="mt-7 flex flex-wrap items-center gap-3">{aktionen}</div>
        </div>

        <div className="lg:col-span-6">
          {/* Unter 1024 px steht das Bild an der Textkante statt mittig (A-177): eine Kante für Text und Bild. */}
          <MomentBild
            moment="nicht-gefunden"
            sizes="(min-width: 1024px) 420px, 280px"
            className="w-full max-w-[280px] lg:mx-auto lg:max-w-[420px]"
          />
        </div>
      </div>

      <section aria-labelledby="fehler-bereiche" className="mt-16">
        <h2 id="fehler-bereiche" className="text-title-sm font-semibold text-foreground">
          Alle Bereiche
        </h2>
        <ul className="mt-4 grid border-t border-border sm:grid-cols-2 sm:gap-x-gutter lg:grid-cols-3">
          {NAV_AREAS.map((area) => (
            <li key={area.key} className="border-b border-border">
              <Link href={area.href} className="group flex min-h-touch flex-col justify-center py-4">
                <span className="block font-semibold text-foreground group-hover:underline">{area.label}</span>
                <span className="mt-1 block text-small text-foreground-muted">{area.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
