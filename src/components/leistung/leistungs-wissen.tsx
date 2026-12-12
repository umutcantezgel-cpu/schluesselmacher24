import Link from 'next/link';

import { Section, SectionHeading } from '@/components/layout/section';
import { PfeilLink } from '@/components/ui/pfeil-link';
import type { leistungsWissen } from '@/lib/leistungen/wissen';

type Wissen = NonNullable<ReturnType<typeof leistungsWissen>>;

export interface LeistungsWissenProps {
  wissen: Wissen | null;
  tone?: 'default' | 'muted';
}

/** Ob der Abschnitt erscheint; die Seite braucht das für den Flächenwechsel. */
export function zeigtWissen(wissen: Wissen | null): wissen is Wissen {
  return !!wissen && wissen.normen.length + wissen.begriffe.length > 0;
}

/**
 * „Normen und Fachbegriffe“ auf Leistungsseiten und in Anleitungen (M2-T05, M2-T04): was die passenden Normen für
 * Kundinnen und Kunden bedeuten und was die Begriffe heißen, mit denselben Sätzen wie im Informationsportal (R1) und
 * einem Link zum vollständigen Eintrag.
 */
export function LeistungsWissen({ wissen, tone }: LeistungsWissenProps) {
  if (!zeigtWissen(wissen)) return null;
  const mitNormen = wissen.normen.length > 0;
  const beide = mitNormen && wissen.begriffe.length > 0;
  const titel = beide ? 'Normen und Fachbegriffe' : mitNormen ? 'Normen zu dieser Leistung' : 'Fachbegriffe kurz erklärt';
  const was = beide
    ? 'Was die Normen regeln und was die Begriffe bedeuten'
    : mitNormen
      ? 'Was die Normen regeln'
      : 'Was die Begriffe bedeuten';

  return (
    <Section tone={tone} tight labelledBy="wissen-titel">
      <SectionHeading
        id="wissen-titel"
        title={titel}
        lead={`${was}, in wenigen Sätzen. Den vollständigen Eintrag finden Sie im Informationsportal.`}
      />
      <div className={beide ? 'grid gap-12 lg:grid-cols-2 lg:gap-gutter' : 'max-w-3xl'}>
        {mitNormen && (
          <div className="min-w-0">
            {beide && <h3 className="text-body font-semibold text-foreground">Normen und Regeln</h3>}
            <dl className={beide ? 'mt-4 divide-y divide-border border-y border-border' : 'divide-y divide-border border-y border-border'}>
              {wissen.normen.map((norm) => (
                <div key={norm.id} className="py-4">
                  <dt>
                    <Link href={norm.href} className="font-semibold text-foreground underline underline-offset-[3px] hover:text-accent">
                      {norm.kennung}
                    </Link>
                    <span className="text-small text-foreground-muted"> · {norm.kurz}</span>
                  </dt>
                  <dd className="mt-1 max-w-measure text-small leading-relaxed text-foreground-muted">{norm.fuerSie}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5">
              <PfeilLink href="/informationsportal/normen" variante="sektion">
                Alle Normen und Regeln
              </PfeilLink>
            </div>
          </div>
        )}
        {wissen.begriffe.length > 0 && (
          <div className="min-w-0">
            {beide && <h3 className="text-body font-semibold text-foreground">Fachbegriffe</h3>}
            <dl className={beide ? 'mt-4 divide-y divide-border border-y border-border' : 'divide-y divide-border border-y border-border'}>
              {wissen.begriffe.map((begriff) => (
                <div key={begriff.id} className="py-4">
                  <dt>
                    <Link href={begriff.href} className="font-semibold text-foreground underline underline-offset-[3px] hover:text-accent">
                      {begriff.begriff}
                    </Link>
                  </dt>
                  <dd className="mt-1 max-w-measure text-small leading-relaxed text-foreground-muted">{begriff.text}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5">
              <PfeilLink href="/informationsportal/lexikon" variante="sektion">
                Zum Lexikon
              </PfeilLink>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
