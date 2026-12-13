import Link from 'next/link';

import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { Accordion } from '@/components/ui/accordion';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { SchrittPillen } from '@/components/ui/schritt-pillen';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { BRANCHEN_PFAD, anfrageHref, branchePfad, branchen, prueflistePfad, type Branche } from '@/lib/branchen';
import { normAnker, normen } from '@/lib/portal/normen';

import { PflichtenListe } from './pflichten';

/*
 * Branchenseite (M4, Z-06): typische Türen, Pflichten mit Fundstelle, Normen aus dem Verzeichnis, passende Lösungen
 * aus dem Bestand, Ablauf, Unterlagen, Prüfliste (auch als PDF) und Fragen. Die Anfrage führt in den Konfigurator
 * mit vorbelegter Objektart. Strukturdaten nur für Sichtbares (R8): Seite, Leistung mit dem Kurztext, Brotkrumen
 * und die sichtbaren Fragen.
 */

export const BRANCHEN_CRUMB = { href: BRANCHEN_PFAD, label: 'Branchen' };

function LinkListe({ links }: { links: Array<{ href: string; titel: string; text?: string }> }) {
  return (
    <ul className="mt-8 border-t border-border">
      {links.map((link) => (
        <li key={link.href} className="border-b border-border">
          <Link href={link.href} className="group flex min-h-touch-lg items-center justify-between gap-4 py-5">
            <span>
              <span className="block text-title-sm font-semibold text-foreground group-hover:text-accent">{link.titel}</span>
              {link.text && <span className="mt-1 block text-small leading-relaxed text-foreground-muted">{link.text}</span>}
            </span>
            <GlyphPfeilRechts
              size={18}
              className="shrink-0 text-foreground-muted transition-transform duration-quick zeiger:group-hover:translate-x-1"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BrancheSeite({ branche }: { branche: Branche }) {
  const pfad = branchePfad(branche.slug);
  const crumbs = [BRANCHEN_CRUMB, { href: pfad, label: branche.name }];
  const anfrage = anfrageHref(branche);
  const pdf = prueflistePfad(branche.slug);
  const verzeichnis = new Map(normen().map((norm) => [norm.id, norm]));
  const regeln = branche.normen.flatMap((id) => verzeichnis.get(id) ?? []);
  const andere = branchen().filter((b) => b.slug !== branche.slug);

  return (
    <>
      <SeitenDaten
        pfad={pfad}
        name={branche.titel}
        beschreibung={branche.meta.description}
        crumbs={crumbs}
        leistung={{ name: branche.titel, description: branche.lead }}
        faq={branche.fragen}
      />

      <PageHeader
        art="arbeit"
        eyebrow="Branchen"
        title={branche.titel}
        lead={branche.lead}
        crumbs={crumbs}
        actions={
          <>
            <ButtonLink href={anfrage} size="lg" pfeil prefetch={false} className="w-full sm:w-auto">
              Kostenlos anfragen
            </ButtonLink>
            <PfeilLink href="#pruefliste" variante="sektion">
              Zur Prüfliste
            </PfeilLink>
          </>
        }
      />

      <Section id="tueren" labelledBy="tueren-titel" tight>
        <SectionHeading id="tueren-titel" title="Typische Türen und Bereiche" />
        <ul className="mt-8 grid border-t border-border md:grid-cols-2 md:gap-x-gutter">
          {branche.tueren.map((tuer) => (
            <li key={tuer.titel} className="border-b border-border py-5">
              <h3 className="text-title-sm font-semibold text-foreground">{tuer.titel}</h3>
              <p className="mt-1 text-small leading-relaxed text-foreground-muted">{tuer.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="pflichten" labelledBy="pflichten-titel" tone="muted">
        <SectionHeading
          id="pflichten-titel"
          title="Was Vorschriften verlangen"
          lead="Die Punkte, die Türen und Schlüssel in dieser Branche betreffen, jeweils mit Fundstelle und Herausgeber."
        />
        <PflichtenListe pflichten={branche.pflichten} />
      </Section>

      {regeln.length > 0 && (
        <Section id="normen" labelledBy="normen-titel" tight>
          <SectionHeading
            id="normen-titel"
            title="Normen und Regeln dazu"
            lead="Was die Normen regeln und worauf Sie achten sollten, steht in unserem Normenverzeichnis."
          />
          <LinkListe
            links={regeln.map((norm) => ({
              href: `/informationsportal/normen#${normAnker(norm.id)}`,
              titel: `${norm.kennung} · ${norm.kurz}`,
            }))}
          />
        </Section>
      )}

      <Section id="loesungen" labelledBy="loesungen-titel" tone="muted">
        <SectionHeading id="loesungen-titel" title="Was oft passt" />
        <LinkListe links={branche.loesungen} />
      </Section>

      <Section id="ablauf" labelledBy="ablauf-titel">
        <SectionHeading id="ablauf-titel" title="So läuft Ihr Projekt ab" />
        <SchrittPillen schritte={branche.ablauf.map((schritt) => schritt.titel)} />
        <ul className="mt-8 grid max-w-measure gap-4">
          {branche.ablauf.map((schritt) => (
            <li key={schritt.titel} className="text-body text-foreground-muted">
              <span className="font-semibold text-foreground">{schritt.titel}: </span>
              {schritt.text}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="pruefliste" labelledBy="pruefliste-titel" tone="muted">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading
              id="pruefliste-titel"
              title={`Prüfliste für ${branche.name}`}
              lead="Zum Durchgehen vor der Planung oder beim Rundgang. Als PDF zum Ausdrucken und Abhaken."
            />
            <ul className="mt-6 space-y-2.5">
              {branche.pruefliste.map((punkt) => (
                <li key={punkt} className="flex gap-2.5 text-small leading-relaxed text-foreground">
                  <GlyphHaken size={16} className="mt-1 shrink-0 text-accent" />
                  <span>{punkt}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href={pdf} variant="secondary" className="mt-6" prefetch={false}>
              Prüfliste als PDF
            </ButtonLink>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-karte border border-border bg-surface p-5 sm:p-6">
              <h3 className="text-title-sm font-semibold text-foreground">Das hilft uns bei der Anfrage</h3>
              <ul className="mt-4 space-y-2.5">
                {branche.unterlagen.map((unterlage) => (
                  <li key={unterlage} className="flex gap-2.5 text-small leading-relaxed text-foreground">
                    <GlyphHaken size={16} className="mt-1 shrink-0 text-accent" />
                    <span>{unterlage}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-small leading-relaxed text-foreground-muted">
                Unterlagen laden Sie in der Anfrage hoch, die Objektart ist dort schon gewählt. Für eine ganze Anlage gibt
                es keinen Festpreis, Sie bekommen ein Angebot.
              </p>
              <ButtonLink href={anfrage} className="mt-5" pfeil prefetch={false}>
                Kostenlos anfragen
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <Section tight labelledBy="fragen-titel">
        <SectionHeading id="fragen-titel" title={`Fragen zu ${branche.name}`} />
        <Accordion items={branche.fragen} className="mt-8" />
      </Section>

      <Section tone="muted" tight labelledBy="weitere-titel">
        <SectionHeading id="weitere-titel" title="Weitere Branchen" />
        <LinkListe links={andere.map((b) => ({ href: branchePfad(b.slug), titel: b.name }))} />
      </Section>
    </>
  );
}
