import type { ReactNode } from 'react';

import type { Crumb } from '@/components/layout/breadcrumbs';
import { PageHeader, type KopfBild } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { Accordion, type AccordionItem } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { Bildkarte } from '@/components/ui/bildkarte';
import { ButtonLink } from '@/components/ui/button';
import { InfoTip } from '@/components/ui/info-tip';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { SchrittPillen } from '@/components/ui/schritt-pillen';
import { Wischleiste } from '@/components/ui/wischleiste';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphMinus } from '@/components/visual/glyphen/minus';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { SM24_CADENCE } from '@/components/visual/motion/springs';
import { cn } from '@/lib/cn';
import type { RatgeberKarte } from '@/lib/ratgeber/karten';
import type { ImageSlot, InfoHint, PageContent, RubrikSchritt } from '@/lib/types';

/* ==========================================================================
   Vorlage „Leistungsseite“ (Fusionslauf T3; Dokument 09, Abschnitte 2.2 bis 2.7).

   Reihenfolge: Brotkrumen und Kopf mit Kopfbild · Hinweiskasten Berechtigungsnachweis (R13) direkt
   unter dem Kopf · Leistungsumfang · Ablauf als Schrittpillen · Wann sinnvoll · Was wir brauchen ·
   Abgrenzung · Funktion · Zusatz der Seite · Häufige Fragen · Ratgeber · Abschluss mit „Passend dazu“.
   Die Flächen wechseln je gerenderter Sektion zwischen Weiß und Hellgrau; zwei gleiche stehen nie
   nebeneinander. Alle Texte kommen von der Seite (Bestand); die Vorlage schreibt keinen eigenen Inhalt.
   ========================================================================== */

/** Weiterführender interner Link. */
export interface RelatedLink {
  href: string;
  label: string;
  description?: string;
}

export interface ArticlePoint {
  title: string;
  body: string;
  hint?: InfoHint;
}

/** Hinweiskasten zum Berechtigungsnachweis (R13): der vorhandene Nachweistext der Seite, unverändert. */
export interface NachweisText {
  title: string;
  body: string;
}

/** Eckdaten als Begriff und Wert, Werte nur aus vorhandenen Feldern (Dokument 09, Abschnitt 2.6; G9). */
export interface Eckdatum {
  label: string;
  wert: string;
}

export interface LeistungsVorlageProps {
  /** Redaktionell gepflegter Inhalt aus der Datenschicht. */
  content: PageContent | null;
  /** Greift, solange für die Route noch kein Inhalt gepflegt ist. */
  fallback: { headline: string; subline: string; intro: string };
  /** Themenzeile über der H1 (ruhig, normale Schreibung; A-092-27). */
  eyebrow: string;
  crumbs: Crumb[];
  /** Bildstelle der Seite: ein zugeordnetes Foto (`bild`) wird zum Kopfbild. */
  image: ImageSlot;
  /** Bild-ID des Kopfbilds im Bildregister (Dokument 09, Abschnitt 3), z. B. `L08`. Ein Foto der Bildstelle geht vor. */
  kopfbild?: string;
  /** Bis drei Haken im Kopf, nur aus belegten Seitendaten (R4). */
  haken?: string[];
  what: { title: string; paragraphs: string[] };
  when: { title: string; lead?: string; items: ArticlePoint[] };
  need: { title: string; lead?: string; items: ArticlePoint[]; note?: string };
  boundary: { title: string; lead?: string; items: ArticlePoint[] };
  /**
   * Nachweistext der Seite (R13). Fehlt er, nimmt die Vorlage den Eintrag „Ihr Nachweis …“ aus `need.items`
   * und zeigt ihn nur noch im Kasten unter dem Kopf (Dokument 09, Abschnitt 2.4).
   */
  nachweis?: NachweisText;
  /** Ablauf der Rubrik aus `content/rubriken.json`; ohne Ablauf entfallen die Schrittpillen (R4). */
  ablauf?: Pick<RubrikSchritt, 'titel' | 'text'>[];
  /** Überschrift des Ablaufs (Bestand der Rubrikseiten). */
  ablaufTitel?: string;
  eckdaten?: Eckdatum[];
  /** Funktionszeichnung, die als Funktion bleibt (Messhilfe, Schema, Fundstelle; Dokument 09, Abschnitt 4). */
  funktion?: ReactNode;
  faq: AccordionItem[];
  /** Ratgeber-Karten (höchstens drei), nur zu Beiträgen, die es gibt. */
  ratgeber?: RatgeberKarte[];
  next: {
    title: string;
    lead: string;
    primary: { href: string; label: string };
    secondary?: { href: string; label: string };
  };
  /** Weiterführende Seiten, ergänzend zu den internen Links aus der Datenschicht. */
  related?: RelatedLink[];
  /** Zusätzlicher Abschnitt der Seite (Inhalt ohne eigene Sektion), vor den Fragen; die Vorlage gibt ihm seine Fläche. */
  children?: ReactNode;
}

/** Titel der Einträge in „Was wir brauchen“, die den Nachweis beim Termin beschreiben (Dokument 09, Abschnitt 3.2). */
const NACHWEIS_EINTRAG = /^Ihr Nachweis\b/;

/** Kopfbild-Formate des Seitenkopfs (Dokument 09, Abschnitt 2.3). */
function kopfFormat(ratio: ImageSlot['ratio']): KopfBild['ratio'] {
  return ratio === '3/2' || ratio === '16/9' ? ratio : '4/3';
}

type Ton = 'default' | 'muted';

/** Flächen im Wechsel: Jede gerenderte Sektion bekommt die andere Fläche als ihre Vorgängerin. */
function flaechenFolge(start: Ton) {
  let letzte: Ton = start;
  return (): Ton => {
    letzte = letzte === 'default' ? 'muted' : 'default';
    return letzte;
  };
}

export function LeistungsVorlage({
  content,
  fallback,
  eyebrow,
  crumbs,
  image,
  kopfbild,
  haken,
  what,
  when,
  need,
  boundary,
  nachweis,
  ablauf,
  ablaufTitel = 'So läuft Ihr Auftrag ab',
  eckdaten,
  funktion,
  faq,
  ratgeber,
  next,
  related = [],
  children,
}: LeistungsVorlageProps) {
  const headline = content?.headline ?? fallback.headline;
  const subline = content?.subline ?? fallback.subline;
  const intro = content?.intro ?? fallback.intro;

  // Gepflegte Textabschnitte gehen den fest hinterlegten Absätzen voraus.
  const editorialSections = content?.sections ?? [];
  const editorialFaq = content?.faq ?? [];
  const faqItems = editorialFaq.length > 0 ? editorialFaq : faq;
  const links = dedupeLinks([...(content?.seo.internalLinks ?? []), ...related]);

  // Der Nachweis steht genau einmal: im Kasten unter dem Kopf, nicht noch einmal in „Was wir brauchen“.
  const nachweisEintrag = nachweis ? undefined : need.items.find((item) => NACHWEIS_EINTRAG.test(item.title));
  const nachweisKasten = nachweis ?? (nachweisEintrag ? { title: nachweisEintrag.title, body: nachweisEintrag.body } : undefined);
  const brauchen = nachweisEintrag ? need.items.filter((item) => item !== nachweisEintrag) : need.items;

  const foto = image.bild?.url ? image.bild : undefined;
  const bild: KopfBild | undefined =
    foto || kopfbild ? { foto, bildId: kopfbild, ratio: kopfFormat(image.ratio) } : undefined;

  const schritte = ablauf ?? [];
  const karten = (ratgeber ?? []).slice(0, 3);
  const ton = flaechenFolge('default');

  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={headline}
        lead={subline}
        crumbs={crumbs}
        bild={bild}
        bildAuftritt="iris"
        haken={haken}
        actions={
          <>
            <ButtonLink href={next.primary.href} size="lg" pfeil className="w-full sm:w-auto">
              {next.primary.label}
            </ButtonLink>
            {next.secondary && (
              <PfeilLink href={next.secondary.href} variante="sektion">
                {next.secondary.label}
              </PfeilLink>
            )}
          </>
        }
      />

      {/* Berechtigungsnachweis direkt unter dem Kopf (R13; Dokument 09, Abschnitt 2.4) */}
      {nachweisKasten && (
        <div className="bg-surface">
          <div className="shell pb-6 lg:pb-8">
            <div data-nachweis="" className="max-w-[797px]">
              <Alert tone="nachweis" title={nachweisKasten.title}>
                {nachweisKasten.body}
              </Alert>
            </div>
          </div>
        </div>
      )}

      {/* Leistungsumfang: einspaltig, das Bild steht im Kopf */}
      <Section tone={ton()}>
        <div className="max-w-[797px]">
          <SectionHeading title={what.title} />
          <div className="prose-sm24">
            <p>{intro}</p>
            {what.paragraphs.map((text) => (
              <p key={text.slice(0, 40)}>{text}</p>
            ))}
            {editorialSections.map((section) => (
              <p key={section.heading}>
                <strong className="text-foreground">{section.heading}: </strong>
                {section.body}
              </p>
            ))}
          </div>
        </div>
      </Section>

      {/* Ablauf als Schrittpillen, nur aus der Rubrik (Dokument 09, Abschnitt 2.5) */}
      {schritte.length > 0 && (
        <Section tone={ton()} id="ablauf" labelledBy="ablauf-titel">
          <SectionHeading id="ablauf-titel" title={ablaufTitel} />
          <SchrittPillen schritte={schritte.map((schritt) => schritt.titel)} />
          <ul className="mt-8 grid max-w-[797px] gap-4">
            {schritte.map((schritt, index) => (
              <li
                key={schritt.titel}
                className="text-body text-foreground-muted"
                data-ein="wait"
                style={motionStyle(0.1 + Math.min(index, 8) * SM24_CADENCE.card)}
              >
                <span className="font-semibold text-foreground">{schritt.titel}: </span>
                {schritt.text}
              </li>
            ))}
          </ul>
          {eckdaten && eckdaten.length > 0 && <Eckdaten daten={eckdaten} className="mt-10" />}
        </Section>
      )}
      {schritte.length === 0 && eckdaten && eckdaten.length > 0 && (
        <Section tone={ton()} tight>
          <Eckdaten daten={eckdaten} />
        </Section>
      )}

      {/* Wann sinnvoll: eine Liste mit Haken, kein Ablauf (Dokument 09, Abschnitt 2.5) */}
      <Section tone={ton()}>
        <SectionHeading title={when.title} lead={when.lead} />
        <ul className="grid gap-x-gutter gap-y-6 lg:grid-cols-2">
          {when.items.map((item) => (
            <li key={item.title} className="flex gap-3">
              <GlyphHaken size={20} aria-hidden="true" className="mt-[3px] shrink-0 text-accent" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-body font-semibold text-foreground">{item.title}</h3>
                  {item.hint && <InfoTip hint={item.hint} className="shrink-0" />}
                </div>
                <p className="mt-1 text-body text-foreground-muted">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* Was wir von Ihnen brauchen */}
      <Section tone={ton()}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,797px)] lg:gap-gutter">
          <SectionHeading title={need.title} lead={need.lead} className="lg:mb-0" />
          <div>
            <ul className="space-y-5">
              {brauchen.map((item) => (
                <li key={item.title} className="flex gap-3">
                  <GlyphHaken size={20} aria-hidden="true" className="mt-[3px] shrink-0 text-accent" />
                  <div className="min-w-0">
                    <div className="flex items-start gap-2">
                      <h3 className="text-body font-semibold text-foreground">{item.title}</h3>
                      {item.hint && <InfoTip hint={item.hint} className="shrink-0" />}
                    </div>
                    <p className="mt-1 text-body text-foreground-muted">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            {need.note && (
              <Alert tone="info" title="Hinweis zu Ihren Unterlagen" className="mt-6">
                {need.note}
              </Alert>
            )}
          </div>
        </div>
      </Section>

      {/* Abgrenzung */}
      <Section tone={ton()}>
        <SectionHeading title={boundary.title} lead={boundary.lead} />
        <ul className="grid gap-x-gutter gap-y-6 sm:grid-cols-2">
          {boundary.items.map((item) => (
            <li key={item.title} className="flex gap-3">
              <GlyphMinus size={20} aria-hidden="true" className="mt-[3px] shrink-0 text-foreground-subtle" />
              <div className="min-w-0">
                <h3 className="text-body font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1 text-body text-foreground-muted">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {funktion && <Section tone={ton()}>{funktion}</Section>}

      {children && <Section tone={ton()}>{children}</Section>}

      {/* Häufige Fragen: H2 aus dem Bestand, ohne Augenbraue (Dokument 09, Abschnitt 2.7) */}
      {faqItems.length > 0 && (
        <Section tone={ton()}>
          <SectionHeading title="Was Kundinnen und Kunden uns dazu fragen" />
          <Accordion items={faqItems} className="max-w-[797px]" />
        </Section>
      )}

      {/* Ratgeber: bis drei Karten, mobil als Wischleiste */}
      {karten.length > 0 && (
        <Section tone={ton()} labelledBy="ratgeber-titel" link={{ href: '/ratgeber', label: 'Alle Ratgeber' }}>
          <SectionHeading id="ratgeber-titel" title="Ratgeber" link={{ href: '/ratgeber', label: 'Alle Ratgeber' }} />
          <Wischleiste labelledBy="ratgeber-titel" spalten={3}>
            {karten.map((karte) => (
              <Bildkarte
                key={karte.href}
                variante="ratgeber"
                bildId={karte.bildId}
                kicker={karte.kicker}
                titel={karte.titel}
                href={karte.href}
                text={karte.text}
              />
            ))}
          </Wischleiste>
        </Section>
      )}

      <Abschluss next={next} links={links} ton={ton()} />
    </>
  );
}

function Eckdaten({ daten, className }: { daten: Eckdatum[]; className?: string }) {
  return (
    <dl className={cn('grid max-w-[797px] gap-x-8 gap-y-5 sm:grid-cols-2', className)}>
      {daten.map((datum) => (
        <div key={datum.label}>
          <dt className="text-small font-semibold text-foreground-muted">{datum.label}</dt>
          <dd className="mt-1 text-body font-semibold tabular-nums text-foreground">{datum.wert}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Abschluss (Dokument 09, Abschnitt 2.7): Kasten mit nächstem Schritt, darunter „Passend dazu“. Der Kasten
 * hebt sich immer von seiner Sektion ab: auf Weiß hellgrau, nach einer weißen Vorgängerin umgekehrt.
 */
function Abschluss({
  next,
  links,
  ton,
}: {
  next: LeistungsVorlageProps['next'];
  links: RelatedLink[];
  ton: Ton;
}) {
  return (
    <Section tone={ton}>
      <div
        data-abschluss=""
        className={cn(
          'rounded-karte px-5 py-8 sm:px-8 lg:px-12 lg:py-11',
          ton === 'muted' ? 'bg-surface' : 'bg-surface-muted',
        )}
      >
        <div className="max-w-[797px]">
          <h2 className="text-headline font-bold text-foreground">{next.title}</h2>
          <p className="mt-3 text-lead text-foreground-muted">{next.lead}</p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <ButtonLink href={next.primary.href} size="lg" pfeil className="w-full sm:w-auto">
              {next.primary.label}
            </ButtonLink>
            {next.secondary && (
              <PfeilLink href={next.secondary.href} variante="sektion">
                {next.secondary.label}
              </PfeilLink>
            )}
          </div>
        </div>
      </div>

      {links.length > 0 && (
        <nav aria-labelledby="passend-titel" className="mt-12">
          <h2 id="passend-titel" className="text-title font-bold text-foreground">
            Passend dazu
          </h2>
          <ul className="mt-4 grid gap-x-gutter gap-y-4 sm:grid-cols-2">
            {links.map((link) => (
              <li key={link.href}>
                <PfeilLink href={link.href} variante="sektion">
                  {link.label}
                </PfeilLink>
                {link.description && <p className="text-small text-foreground-muted">{link.description}</p>}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Section>
  );
}

function dedupeLinks(links: RelatedLink[]): RelatedLink[] {
  const seen = new Set<string>();
  return links.filter((link) => {
    if (seen.has(link.href)) return false;
    seen.add(link.href);
    return true;
  });
}
