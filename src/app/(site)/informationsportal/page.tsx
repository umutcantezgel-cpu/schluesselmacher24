import type { Metadata } from 'next';
import Link from 'next/link';

import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { FachIcon } from '@/components/visual/fach-icon';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { WerkstattRaetsel } from '@/components/werkstatt/werkstatt-raetsel';
import { getGuides, getSettings, getTutorials } from '@/lib/data';
import { LEXIKON_BEREICHE, lexikon, lexikonAnker } from '@/lib/portal/lexikon';
import { normAnker, normen } from '@/lib/portal/normen';
import { PORTAL_BEREICHE, PORTAL_BESCHREIBUNG, PORTAL_PFAD } from '@/lib/portal/seiten';

export const metadata: Metadata = {
  title: 'Informationsportal',
  description: PORTAL_BESCHREIBUNG,
  alternates: { canonical: '/informationsportal' },
};

/*
 * Informationsportal (Mission „Portal und Sortiment“, M1-T03): Einstieg in Ratgeber, Anleitungen, Lexikon, Normen und
 * „Selbst gemacht“. Ratgeber und Anleitungen bleiben unter ihren Adressen; die Übersicht zeigt sie mit Titel und
 * Kurzantwort aus denselben Daten wie ihre eigenen Seiten. Strukturdaten nur WebPage und Brotkrume (R8).
 */
export default async function InformationsportalPage() {
  const [settings, ratgeber, anleitungen] = await Promise.all([getSettings(), getGuides(), getTutorials()]);
  const begriffe = lexikon();
  const regeln = normen();
  const crumbs = [{ href: PORTAL_PFAD, label: 'Informationsportal' }];
  const anzahl: Record<string, number> = {
    ratgeber: ratgeber.length,
    anleitungen: anleitungen.length,
    lexikon: begriffe.length,
    normen: regeln.length,
  };

  return (
    <>
      <SeitenDaten pfad={PORTAL_PFAD} name="Informationsportal" beschreibung={PORTAL_BESCHREIBUNG} crumbs={crumbs} />
      <PageHeader
        raetsel={<WerkstattRaetsel id="informationsportal" />}
        art="arbeit"
        eyebrow="Wissen und Hilfe"
        title="Informationsportal"
        lead="Fachwissen rund um Schlüssel, Zylinder, Schlösser, Fluchttüren und Zutrittstechnik: Ratgeber zum Nachlesen, Anleitungen Schritt für Schritt, ein Lexikon der Fachbegriffe, die wichtigsten Normen und Hilfe zum Selbermachen."
        crumbs={crumbs}
      >
        <dl className="grid max-w-xl grid-cols-2 border-y border-border sm:grid-cols-4">
          {[
            { label: 'Ratgeber', wert: ratgeber.length },
            { label: 'Anleitungen', wert: anleitungen.length },
            { label: 'Begriffe', wert: begriffe.length },
            { label: 'Normen und Regeln', wert: regeln.length },
          ].map((zahl, index) => (
            <div key={zahl.label} className={index % 2 === 1 ? 'border-l border-border py-4 pl-3 sm:pl-4' : index === 2 ? 'py-4 sm:border-l sm:border-border sm:pl-4' : 'py-4'}>
              <dt className="text-caption font-semibold text-foreground-muted">{zahl.label}</dt>
              <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{zahl.wert}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <Section labelledBy="bereiche-titel">
        <SectionHeading id="bereiche-titel" title="Bereiche" lead="Wählen Sie, wie Sie sich informieren möchten." />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-karte border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {PORTAL_BEREICHE.map((bereich) => {
            const zahl = anzahl[bereich.id];
            const linkKlasse =
              'after:absolute after:inset-0 focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring group-hover:text-accent';
            return (
              <li key={bereich.id} className="group relative flex flex-col gap-3 bg-background p-5 transition-colors duration-quick hover:bg-surface sm:p-6">
                <FachIcon name={bereich.icon} size={28} className="text-accent" aria-hidden="true" />
                <h3 className="text-title-sm font-semibold text-foreground">
                  {/* Der Link deckt die ganze Kachel ab; sein Name ist der Titel. */}
                  {bereich.eigen ? (
                    <Link href={`/informationsportal/${bereich.id}`} className={linkKlasse}>
                      {bereich.titel}
                    </Link>
                  ) : (
                    <Link href={bereich.href} className={linkKlasse}>
                      {bereich.titel}
                    </Link>
                  )}
                </h3>
                <p className="text-small text-foreground-muted">{bereich.kurz}</p>
                {typeof zahl === 'number' && zahl > 0 && (
                  <p className="mt-auto text-caption font-semibold tabular-nums text-foreground-muted">
                    {zahl} {bereich.id === 'lexikon' ? 'Begriffe' : bereich.id === 'normen' ? 'Einträge' : 'Beiträge'}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </Section>

      {ratgeber.length > 0 && (
        <Section tone="muted" labelledBy="ratgeber-titel">
          <SectionHeading id="ratgeber-titel" title="Ratgeber" lead="Hintergrund und Entscheidungshilfen zum Nachlesen." />
          <ul className="mt-12 grid gap-x-gutter gap-y-8 border-t border-border pt-8 md:grid-cols-2">
            {ratgeber.map((guide) => (
              <li key={guide.slug} className="min-w-0">
                <h3 className="text-body font-semibold text-foreground">
                  <Link href={`/ratgeber/${guide.slug}`} className="underline underline-offset-[3px] hover:text-accent">
                    {guide.title}
                  </Link>
                </h3>
                {guide.excerpt && <p className="mt-2 max-w-measure text-small text-foreground-muted">{guide.excerpt}</p>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {anleitungen.length > 0 && (
        <Section labelledBy="anleitungen-titel">
          <SectionHeading id="anleitungen-titel" title="Anleitungen" lead="Kurze Antworten mit Schritten, die Sie direkt umsetzen können." />
          <ul className="mt-12 grid gap-x-gutter gap-y-8 border-t border-border pt-8 md:grid-cols-2">
            {anleitungen.map((anleitung) => (
              <li key={anleitung.slug} className="min-w-0">
                <h3 className="text-body font-semibold text-foreground">
                  <Link href={`/tutorials/${anleitung.slug}`} className="underline underline-offset-[3px] hover:text-accent">
                    {anleitung.title}
                  </Link>
                </h3>
                <p className="mt-2 max-w-measure text-small text-foreground-muted">{anleitung.answer}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10">
            <Link
              href="/tutorials"
              className="inline-flex min-h-touch items-center gap-2 font-semibold text-foreground underline underline-offset-[3px] hover:text-accent"
            >
              Alle Anleitungen
              <GlyphPfeilRechts size={16} className="shrink-0" />
            </Link>
          </p>
        </Section>
      )}

      {begriffe.length > 0 && (
        <Section tone="muted" labelledBy="lexikon-titel">
          <SectionHeading id="lexikon-titel" title="Lexikon nach Themen" lead="Alle Begriffe des Lexikons, nach Themen geordnet." />
          <div className="mt-12 grid gap-x-gutter gap-y-10 border-t border-border pt-8 md:grid-cols-2 lg:grid-cols-3">
            {LEXIKON_BEREICHE.map((thema) => {
              const liste = begriffe.filter((eintrag) => eintrag.bereich === thema.id);
              if (liste.length === 0) return null;
              return (
                <div key={thema.id} className="min-w-0">
                  <h3 className="text-body font-semibold text-foreground">{thema.label}</h3>
                  <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                    {liste.map((eintrag) => (
                      <li key={eintrag.id}>
                        <Link
                          href={`/informationsportal/lexikon#${lexikonAnker(eintrag.id)}`}
                          className="inline-flex min-h-touch items-center text-small text-foreground underline underline-offset-[3px] hover:text-accent"
                        >
                          {eintrag.begriff}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {regeln.length > 0 && (
        <Section labelledBy="normen-titel">
          <SectionHeading
            id="normen-titel"
            title="Normen und Regeln"
            lead="Was die wichtigsten Normen für Zylinder, Schlösser, Fluchttüren und Beschläge festlegen."
          />
          <ul className="mt-12 border-t border-border">
            {regeln.map((eintrag) => (
              <li key={eintrag.id} className="border-b border-border">
                <Link
                  href={`/informationsportal/normen#${normAnker(eintrag.id)}`}
                  className="group flex min-h-touch flex-wrap items-baseline gap-x-4 gap-y-1 py-4 hover:text-accent"
                >
                  <span className="font-semibold text-foreground group-hover:text-accent">{eintrag.kennung}</span>
                  <span className="text-small text-foreground-muted">{eintrag.kurz}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section tone="muted" labelledBy="service-titel">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading id="service-titel" title="Fragen zu Auftrag und Bestellung" />
          </div>
          <div className="prose-sm24 max-w-measure lg:col-span-7">
            <p>
              Alles zu Bestellung, Lieferung, Zahlung, Widerruf, Nachweisen und Reklamation steht im{' '}
              <Link href="/kundenservice">Kundenservice</Link>. Dort finden Sie auch die{' '}
              <Link href="/kundenservice/haeufige-fragen">häufigen Fragen</Link> und alle Anfragewege.
            </p>
            {/* A-141: Der Berater sucht in allen Bereichen des Portals und im Kundenservice zugleich. */}
            <p>
              Eine Frage, die mehrere Bereiche berührt, beantwortet der <Link href="/ki-berater">KI-Berater</Link>. Er sucht in Ratgebern,
              Anleitungen, Lexikon, Normen und Kundenservice und nennt die Seite, auf der die Antwort steht. Ihre Frage verlässt
              Ihr Gerät nicht.
            </p>
          </div>
        </div>
      </Section>

      <AbschlussBand
        settings={settings}
        anfrage={{ href: '/service-und-termin/kontakt', label: 'Kontakt aufnehmen' }}
        titel="Fachfrage offen geblieben?"
        lead="Schreiben Sie uns über das Kontaktformular oder rufen Sie an."
      />
    </>
  );
}
