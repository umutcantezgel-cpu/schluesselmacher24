import type { ReactNode } from 'react';
import Link from 'next/link';
import { bildAusRegister } from '@/bilder/register';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { NAV_AREAS } from '@/lib/navigation';

/**
 * Bild der Fehleransicht: DE-09 aus dem Fusionslauf (T11). Bis es geliefert ist, steht hier B05, das für die
 * Fehlerseite erzeugte Bild (Dokument 09, Abschnitt 3.16: 16:9), statt eines leeren Rahmens (A-099).
 */
export const FEHLER_BILD = bildAusRegister('DE-09')
  ? ({ bildId: 'DE-09', ratio: '4/3' } as const)
  : ({ bildId: 'B05', ratio: '16/9' } as const);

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
 * links Text und Auswege, rechts das Bild DE-09 (bis zur Lieferung B05), darunter alle Bereiche.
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
          <Bildrahmen bildId={FEHLER_BILD.bildId} ratio={FEHLER_BILD.ratio} sizes="(min-width: 1024px) 503px, 100vw" />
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
