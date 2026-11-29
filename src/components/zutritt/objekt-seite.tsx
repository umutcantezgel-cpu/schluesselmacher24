import Link from 'next/link';

import { PROCESS_LABELS } from '@/lib/navigation';
import { OBJEKT, labelOf, zutrittAnfrageHref } from '@/lib/projektanfrage/zutritt';
import type { PageContent } from '@/lib/types';
import { mitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { cn } from '@/lib/cn';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { Accordion } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { ZutrittSignalGrafik } from '@/components/visual/generators/zutritt-signal';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { AussagenListe, Herkunft } from './aussagen';
import { BerechtigungsTabelle } from './berechtigungen';
import { ZUTRITT_OBJEKTE, type ZutrittObjekt } from './objekte';
import { TOR_HINWEIS, WANDLESER_AUSSAGEN, systemHref, systemVon } from './systeme';

/*
 * Objektseite der elektronischen Zutrittslösungen (Paket B28-OBJEKT-02): Bereiche des Objekts, ein Beispiel „Wer
 * darf wohin?“, die passenden Systeme mit belegten Herstellerangaben, die Punkte der Planung und Fragen. Überall
 * „Kostenlos anfragen“ mit vorbelegter Objektart. Strukturdaten nur für Sichtbares (R8): Seite, Leistung mit dem
 * sichtbaren Kurztext, Brotkrumen und die sichtbaren Fragen.
 */

const HAUPTSEITE = { href: '/elektronische-zutrittsloesungen', label: 'Elektronische Zutrittslösungen' };

/**
 * `fotos`: eigene Fotos aus dem Global „Bildstellen“ (FA-INHALT-04); ohne Foto zeigt die Seite die Zeichnung.
 */
export function ObjektSeite({
  objekt,
  page,
  fotos,
}: {
  objekt: ZutrittObjekt;
  page?: PageContent | null;
  fotos?: Bildstellenfotos;
}) {
  const titel = page?.headline || objekt.titel;
  const lead = page?.subline || objekt.lead;
  const faq = page?.faq.length ? page.faq : objekt.fragen.map(({ question, answer }) => ({ question, answer }));
  const crumbs = [HAUPTSEITE, { href: objekt.href, label: objekt.name }];
  const anfrage = zutrittAnfrageHref(objekt.objekt);
  const objektart = labelOf(OBJEKT, objekt.objekt);
  const alleAussagen = objekt.systeme.flatMap((s) => s.aussagen);
  const andere = ZUTRITT_OBJEKTE.filter((o) => o.slug !== objekt.slug);

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: objekt.href,
          name: titel,
          service: { name: titel, description: lead },
          description: page?.seo.description,
          crumbs,
          faq,
        })}
      />

      <PageHeader
        eyebrow={PROCESS_LABELS.projektkonfigurator.label}
        title={titel}
        lead={lead}
        crumbs={crumbs}
        bereich="elektronische-zutrittsloesungen"
        visual={<ZutrittSignalGrafik params={{ medium: objekt.medium }} title={`Zeichnung: ${objekt.medium === 'karte' ? 'Karte' : 'Transponder'} öffnet eine Tür mit Leser`} />}
        actions={
          <>
            <ButtonLink href={anfrage} size="lg" pfeil prefetch={false}>
              Kostenlos anfragen
            </ButtonLink>
            <ButtonLink href={`${HAUPTSEITE.href}#systeme`} size="lg" variant="outline">
              Alle Systeme
            </ButtonLink>
          </>
        }
      />

      {/* 01 Bereiche des Objekts */}
      <Section id="bereiche" tight>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading nummer="01" eyebrow="Bereiche" title="Welche Bereiche wir betrachten" />
            <ul className="mt-6 border-t border-border">
              {objekt.bereiche.map((bereich) => (
                <li key={bereich.titel} className="border-b border-border py-4">
                  <h3 className="text-title-sm font-semibold text-foreground">{bereich.titel}</h3>
                  <p className="mt-1 text-small leading-relaxed text-foreground-muted">{bereich.text}</p>
                </li>
              ))}
            </ul>
            {objekt.tore && (
              <Alert tone="info" title="Tore mit Wandleser" className="mt-6">
                <AussagenListe aussagen={WANDLESER_AUSSAGEN.filter((a) => a.id !== 'programmierung')} herkunft={false} />
                <p className="mt-3 font-semibold text-foreground">{TOR_HINWEIS}</p>
                <Herkunft aussagen={WANDLESER_AUSSAGEN} className="mt-2" />
              </Alert>
            )}
          </div>
          <div className="lg:col-span-5">
            <ImagePlaceholder slot={mitFoto(objekt.bild, fotos)} />
          </div>
        </div>
      </Section>

      {/* 02 Beispiel: wer darf wohin */}
      <Section id="beispiel" tone="muted">
        <SectionHeading
          nummer="02"
          eyebrow="Beispiel"
          title="Wer darf wohin?"
          lead="Ein vereinfachtes Beispiel zum Verstehen. Ihre Gruppen und Türen legen wir mit Ihnen fest."
        />
        <BerechtigungsTabelle schema={objekt.schema} beschriftung={`Beispiel ${objekt.name}: welche Gruppe welche Tür öffnet`} className="mt-8" />
        <p className="mt-4 max-w-measure text-small leading-relaxed text-foreground-muted">{objekt.schemaHinweis}</p>
      </Section>

      {/* 03 Passende Systeme mit belegten Herstellerangaben */}
      <Section id="systeme">
        <SectionHeading
          nummer="03"
          eyebrow="Systeme"
          title="Diese Systeme kommen oft in Frage"
          lead="Was der Hersteller zu den Systemen nennt, die hier häufig passen. Welches es bei Ihnen wird, klären wir nach Ihrer Anfrage."
        />
        <ul className="mt-8 border-t border-border">
          {objekt.systeme.map((eintrag) => {
            const system = systemVon(eintrag.id);
            return (
              <li key={eintrag.id} className="grid gap-4 border-b border-border py-6 lg:grid-cols-12 lg:gap-gutter">
                <div className="lg:col-span-5">
                  <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">{system.art}</p>
                  <h3 className="mt-1 text-title-sm font-semibold text-foreground">
                    <Link href={systemHref(system.id)} className="hover:text-primary hover:underline">
                      {system.name}
                    </Link>
                  </h3>
                  <p className="mt-2 text-small leading-relaxed text-foreground">{eintrag.warum}</p>
                  {system.hinweis && <p className="mt-2 text-small leading-relaxed text-foreground-muted">{system.hinweis}</p>}
                </div>
                <div className="lg:col-span-7">
                  {eintrag.aussagen.length > 0 ? (
                    <AussagenListe aussagen={eintrag.aussagen} herkunft={false} />
                  ) : (
                    <p className="text-small text-foreground-muted">{system.kurz}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <Herkunft aussagen={alleAussagen} className="mt-4" />
      </Section>

      {/* 04 Planung und Anfrage */}
      <Section id="planung" tone="muted">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading nummer="04" eyebrow="Planung" title="Was wir mit Ihnen klären" />
            <ul className="mt-6 space-y-2.5">
              {objekt.planung.map((punkt) => (
                <li key={punkt} className="flex gap-2.5 text-small leading-relaxed text-foreground">
                  <GlyphHaken size={16} className="mt-1 shrink-0 text-primary" />
                  <span>{punkt}</span>
                </li>
              ))}
            </ul>
            {objekt.planungBild && <ImagePlaceholder slot={mitFoto(objekt.planungBild, fotos)} className="mt-8" />}
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
              <h3 className="text-title-sm font-semibold text-foreground">Projektanfrage</h3>
              <p className="mt-2 text-small leading-relaxed text-foreground-muted">
                In der Anfrage ist die Objektart „{objektart}“ schon ausgewählt. Grundriss, Fotos der Türen und weitere
                Unterlagen wie eine Türliste können Sie hochladen. Einen Festpreis für eine ganze Anlage gibt es nicht, Sie
                bekommen ein Angebot.
              </p>
              <ButtonLink href={anfrage} className="mt-5" pfeil prefetch={false}>
                Kostenlos anfragen
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      {/* 05 Fragen */}
      <Section tight>
        <SectionHeading nummer="05" eyebrow="Häufige Fragen" title={`Fragen zu Zutrittslösungen für ${objekt.name}`} />
        <Accordion items={faq} className="mt-8" />
      </Section>

      {/* 06 Weiterlesen */}
      <Section tone="muted" tight>
        <SectionHeading nummer="06" eyebrow="Weiterlesen" title="Passende Seiten" />
        <ul className="mt-8 border-t border-border">
          {[
            HAUPTSEITE,
            { href: '/elektronische-zutrittsloesungen#beispiel-buero', label: 'Beispiel: Büro mit Garage und Transponderverlust' },
            ...andere.map((o) => ({ href: o.href, label: `Zutrittslösungen für ${o.name}` })),
          ].map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link href={link.href} className="group flex min-h-touch-lg items-center justify-between gap-4 py-5">
                <span className="text-title-sm font-semibold text-foreground group-hover:text-primary">{link.label}</span>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition-transform duration-quick zeiger:group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

/** Karten der Objektseiten für die Hauptseite: Seite ansehen oder direkt mit vorbelegter Objektart anfragen. */
export function ObjektKarten({ className }: { className?: string }) {
  return (
    <ul className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-4', className)}>
      {ZUTRITT_OBJEKTE.map((objekt) => (
        <li key={objekt.slug} className="flex flex-col rounded-lg border border-border bg-surface p-5 sm:p-6">
          <h3 className="text-title-sm font-semibold text-foreground">
            <Link href={objekt.href} className="hover:text-primary hover:underline">
              {objekt.name}
            </Link>
          </h3>
          <p className="mt-2 flex-1 text-small leading-relaxed text-foreground-muted">{objekt.karte}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={objekt.href} className="inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-primary hover:underline">
              Zur Seite
              <GlyphPfeilRechts size={16} className="shrink-0" />
            </Link>
            <Link
              href={zutrittAnfrageHref(objekt.objekt)}
              prefetch={false}
              className="inline-flex min-h-touch items-center text-small font-semibold text-foreground hover:text-primary hover:underline"
            >
              Kostenlos anfragen
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
