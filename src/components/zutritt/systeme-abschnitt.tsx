import Link from 'next/link';

import { ZUTRITT_ANFRAGE } from '@/lib/projektanfrage/zutritt';
import { Section, SectionHeading } from '@/components/layout/section';
import { ButtonLink } from '@/components/ui/button';

import { AussagenListe } from './aussagen';
import { SYSTEME, type ZutrittSystem } from './systeme';

/*
 * Abschnitt „Systeme“ der Hauptseite (Paket B28-OBJEKT-02): je System ein Unterabschnitt mit Anker, Einordnung,
 * womit geöffnet wird, Bauteilen und den belegten Herstellerangaben samt Herkunft. Klar getrennt von den
 * mechanischen Zylindern (ABUS Magtec, BKS PZ 88). Keine Preise; „Kostenlos anfragen“ führt in die Projektanfrage.
 */

function SystemEintrag({ system }: { system: ZutrittSystem }) {
  return (
    <li id={system.id} className="grid gap-6 border-b border-border py-8 lg:grid-cols-12 lg:gap-gutter">
      <div className="lg:col-span-5">
        <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">{system.art}</p>
        <h3 className="mt-2 text-title font-semibold text-foreground">{system.name}</h3>
        <p className="mt-2 text-small leading-relaxed text-foreground-muted">{system.kurz}</p>
        {(system.geoeffnetMit || system.bauteile) && (
          <dl className="mt-4 border-t border-border text-small">
            {system.geoeffnetMit && (
              <div className="grid gap-1 border-b border-border py-2.5 sm:grid-cols-3 sm:gap-4">
                <dt className="font-semibold text-foreground-muted">Geöffnet mit</dt>
                <dd className="text-foreground sm:col-span-2">{system.geoeffnetMit}</dd>
              </div>
            )}
            {system.bauteile && (
              <div className="grid gap-1 border-b border-border py-2.5 sm:grid-cols-3 sm:gap-4">
                <dt className="font-semibold text-foreground-muted">Bauteile</dt>
                <dd className="text-foreground sm:col-span-2">{system.bauteile}</dd>
              </div>
            )}
          </dl>
        )}
        {system.hinweis && <p className="mt-4 text-small leading-relaxed text-foreground">{system.hinweis}</p>}
      </div>
      {system.aussagen.length > 0 && (
        <div className="lg:col-span-7">
          <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">Was der Hersteller nennt</p>
          <AussagenListe aussagen={system.aussagen} className="mt-3" />
        </div>
      )}
    </li>
  );
}

export function SystemeAbschnitt({ nummer }: { nummer: string }) {
  return (
    <Section id="systeme" labelledBy="systeme-titel">
      <SectionHeading
        id="systeme-titel"
        nummer={nummer}
        eyebrow="Systeme"
        title="Elektronische Systeme im Überblick"
        lead="Systeme von BKS und GEMOS: So organisieren sie den Zutritt über Transponder, Karte, Beschlag oder Wandleser. Welches zu Ihrem Objekt passt, klären wir mit Ihren Angaben."
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:gap-gutter">
        <nav aria-label="Systeme auf dieser Seite" className="lg:col-span-7">
          <ul className="flex flex-wrap gap-2">
            {SYSTEME.map((system) => (
              <li key={system.id}>
                <a
                  href={`#${system.id}`}
                  className="inline-flex min-h-touch items-center rounded-md border border-border bg-surface px-3 text-small font-semibold text-foreground hover:border-primary hover:text-primary"
                >
                  {system.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* Klare Trennung von den mechanischen Zylindern (Briefing Abschnitt 10). */}
        <p className="text-small leading-relaxed text-foreground-muted lg:col-span-5">
          Mechanische Zylinder gehören nicht dazu. Sie haben eigene Seiten:{' '}
          <Link href="/abus-magtec" className="font-semibold text-primary hover:underline">
            ABUS Magtec.1500
          </Link>{' '}
          und{' '}
          <Link href="/bks-pz-88" className="font-semibold text-primary hover:underline">
            BKS PZ 88
          </Link>
          .
        </p>
      </div>

      <ul className="mt-8 border-t border-border">
        {SYSTEME.map((system) => (
          <SystemEintrag key={system.id} system={system} />
        ))}
      </ul>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        <ButtonLink href={ZUTRITT_ANFRAGE} pfeil>
          Kostenlos anfragen
        </ButtonLink>
        <p className="text-small text-foreground-muted">
          Preise nennen wir nicht pauschal. Sie bekommen ein Angebot für Ihre Türen und Ihre Verwaltung.
        </p>
      </div>
    </Section>
  );
}
