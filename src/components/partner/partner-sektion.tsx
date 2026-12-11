import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { cn } from '@/lib/cn';
import { PARTNER_SEKTION } from '@/lib/partner/gewinnung';

/**
 * Partnerleiste der Startseite „Autoschlüssel-Profi? Partner werden“ (FA-08-02; Dokument 08,
 * Abschnitt 13). Server-Komponente ohne Daten-Abruf; Texte unverändert aus
 * `src/lib/partner/gewinnung.ts`. Gerahmte Leiste in der Hausverwaltungs-Sektion: links Überschrift
 * und Sätze, rechts Hakenliste, darunter Kontur-Knopf und Textlink (der Hauptknopf gehört dem
 * Kasten darüber). Ohne Kicker und ohne Fach-Icon; mobil gestapelt.
 */
export function PartnerSektion({ className }: { className?: string }) {
  const s = PARTNER_SEKTION;
  return (
    <section
      aria-labelledby="partner-sektion-titel"
      className={cn('rounded-karte border border-border px-5 py-6 sm:px-8 lg:px-10 lg:py-8', className)}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-12">
        <div>
          <h2
            id="partner-sektion-titel"
            className="text-balance text-[1.75rem] font-bold leading-[2.125rem] tracking-[-0.02em] text-foreground"
          >
            {s.ueberschrift}
          </h2>
          <div className="mt-3 space-y-2">
            {s.saetze.map((satz) => (
              <p key={satz} className="max-w-[60ch] text-pretty text-body text-foreground-muted">
                {satz}
              </p>
            ))}
          </div>
        </div>
        <div>
          <ul className="space-y-3">
            {s.punkte.map((punkt) => (
              <li key={punkt} className="flex items-start gap-3">
                <GlyphHakenKreis size={22} aria-hidden className="mt-0.5 shrink-0 text-accent" />
                <span className="text-body font-semibold text-foreground">{punkt}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <ButtonLink href={s.knopf.href} variant="secondary" size="lg" className="w-full sm:w-auto">
              {s.knopf.label}
            </ButtonLink>
            <PfeilLink href={s.verweis.href}>{s.verweis.label}</PfeilLink>
          </div>
        </div>
      </div>
    </section>
  );
}
