import type { Metadata } from 'next';
import Link from 'next/link';

import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { FachIcon } from '@/components/visual/fach-icon';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { WerkstattRaetsel } from '@/components/werkstatt/werkstatt-raetsel';
import { getRubriken, getSettings } from '@/lib/data';
import { KUNDENSERVICE_BESCHREIBUNG, KUNDENSERVICE_PFAD, KUNDENSERVICE_SEITEN } from '@/lib/kundenservice/seiten';
import { kundenserviceFragen } from '@/lib/kundenservice/fragen';
import { WIDERRUF_ERKLAEREN_HREF } from '@/lib/navigation';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';

export const metadata: Metadata = {
  title: 'Kundenservice',
  description: KUNDENSERVICE_BESCHREIBUNG,
  alternates: { canonical: '/kundenservice' },
};

/*
 * Kundenservice (Mission „Portal und Sortiment“, M1-T02): Übersicht über die acht Themen, die schnellen Wege
 * (Widerruf, Auftragsstand, Einsenden, Kontakt) und je Thema eine Frage aus „Häufige Fragen“. Strukturdaten nur
 * WebPage und Brotkrume, kein FAQ-Markup (R8). Was hier steht, kommt aus denselben Quellen wie die Unterseiten.
 */
export default async function KundenservicePage() {
  const [settings, rubriken] = await Promise.all([getSettings(), getRubriken()]);
  const gruppen = kundenserviceFragen(settings, { zahlarten: onlineZahlarten() });
  const anzahlFragen = gruppen.reduce((summe, gruppe) => summe + gruppe.fragen.length, 0);
  const einschicken = rubriken.find((rubrik) => rubrik.id === 'schluessel-einschicken' && rubrik.status === 'live');

  const schnell: Array<{ href: string; titel: string; satz: string }> = [
    {
      href: WIDERRUF_ERKLAEREN_HREF,
      titel: 'Vertrag widerrufen',
      satz: 'Den Widerruf direkt online erklären, ohne Brief und ohne Formular zum Ausdrucken.',
    },
    {
      href: '/service-und-termin/terminstatus',
      titel: 'Stand Ihres Auftrags',
      satz: 'Mit Vorgangsnummer und E-Mail-Adresse sehen Sie, wie weit Ihr Auftrag oder Ihre Anfrage ist.',
    },
    ...(einschicken ? [{ href: einschicken.ziel, titel: einschicken.name, satz: einschicken.erklaerung }] : []),
    {
      href: '/service-und-termin/kontakt',
      titel: 'Kontakt',
      satz: 'Anschrift, Telefon, E-Mail und Erreichbarkeit.',
    },
    {
      // A-141: Der Berater kennt alle Antworten dieser Seiten und verweist auf die Stelle, an der sie stehen.
      href: '/ki-berater',
      titel: 'KI-Berater fragen',
      satz: 'Der Berater sucht die passenden Angaben aus unseren Seiten heraus, auch aus allen häufigen Fragen. Ihre Frage verlässt Ihr Gerät nicht.',
    },
  ];

  const crumbs = [{ href: KUNDENSERVICE_PFAD, label: 'Kundenservice' }];

  return (
    <>
      <SeitenDaten pfad={KUNDENSERVICE_PFAD} name="Kundenservice" beschreibung={KUNDENSERVICE_BESCHREIBUNG} crumbs={crumbs} />
      <PageHeader
        raetsel={<WerkstattRaetsel id="kundenservice" />}
        art="arbeit"
        eyebrow="Hilfe und Service"
        title="Kundenservice"
        lead="Hier steht, wie Bestellung, Lieferung, Zahlung, Widerruf und Reklamation bei uns ablaufen und welche Nachweise wir wann brauchen. Wo es um Regeln geht, verweisen die Seiten auf den vollständigen Text in AGB, Widerrufsbelehrung und Datenschutzerklärung."
        crumbs={crumbs}
      >
        <dl className="grid max-w-md grid-cols-2 border-y border-border">
          <div className="py-4">
            <dt className="text-caption font-semibold text-foreground-muted">Themen</dt>
            <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{KUNDENSERVICE_SEITEN.length}</dd>
          </div>
          <div className="border-l border-border py-4 pl-3 sm:pl-4">
            <dt className="text-caption font-semibold text-foreground-muted">Antworten</dt>
            <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{anzahlFragen}</dd>
          </div>
        </dl>
      </PageHeader>

      <Section labelledBy="themen-titel">
        <SectionHeading
          id="themen-titel"
          title="Themen"
          lead="Wählen Sie ein Thema. Jede Seite erklärt den Ablauf Schritt für Schritt."
        />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-karte border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {KUNDENSERVICE_SEITEN.map((seite) => (
            <li key={seite.slug} className="group relative flex flex-col gap-3 bg-background p-5 transition-colors duration-quick hover:bg-surface sm:p-6">
              <FachIcon name={seite.icon} size={28} className="text-accent" aria-hidden="true" />
              <h3 className="text-title-sm font-semibold text-foreground">
                {/* Der Link deckt die ganze Kachel ab; sein Name ist der Titel. */}
                <Link
                  href={`/kundenservice/${seite.slug}`}
                  className="after:absolute after:inset-0 after:rounded-none focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring group-hover:text-accent"
                >
                  {seite.titel}
                </Link>
              </h3>
              <p className="text-small text-foreground-muted">{seite.kurz}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="muted" labelledBy="schnell-titel">
        <SectionHeading
          id="schnell-titel"
          title="Schnell erledigt"
          lead="Direkt zum Formular oder zur Auskunft, ohne Umweg über ein Thema."
        />
        <ul className="mt-12 border-t border-border">
          {schnell.map((weg) => (
            <li key={weg.href} className="group relative border-b border-border">
              <Link href={weg.href} className="absolute inset-0 rounded-feld focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">
                <span className="sr-only">{weg.titel}</span>
              </Link>
              <div className="pointer-events-none flex items-center gap-5 py-6 sm:gap-8">
                <div className="min-w-0 flex-1">
                  <p className="text-title-sm font-semibold text-foreground transition-colors duration-quick group-hover:text-accent">
                    {weg.titel}
                  </p>
                  <p className="mt-2 max-w-measure text-small text-foreground-muted">{weg.satz}</p>
                </div>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition-transform duration-quick zeiger:group-hover:translate-x-1"
                />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="fragen-titel">
        <SectionHeading
          id="fragen-titel"
          title="Häufige Fragen"
          lead={`Je Thema eine Frage. Alle ${anzahlFragen} Antworten stehen auf der Seite „Häufige Fragen“.`}
        />
        <ul className="mt-12 grid gap-x-gutter gap-y-8 border-t border-border pt-8 md:grid-cols-2">
          {gruppen.map((gruppe) => {
            const frage = gruppe.fragen[0];
            return (
              <li key={gruppe.id} className="min-w-0">
                <p className="text-caption font-semibold text-foreground-muted">{gruppe.titel}</p>
                <h3 className="mt-2 text-body font-semibold text-foreground">
                  <Link
                    href={`/kundenservice/haeufige-fragen#frage-${frage.id}`}
                    className="underline underline-offset-[3px] hover:text-accent"
                  >
                    {frage.frage}
                  </Link>
                </h3>
                <p className="mt-2 max-w-measure text-small text-foreground-muted">{frage.antwort[0]}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-10">
          <Link
            href="/kundenservice/haeufige-fragen"
            className="inline-flex min-h-touch items-center gap-2 font-semibold text-foreground underline underline-offset-[3px] hover:text-accent"
          >
            Alle Fragen und Antworten
            <GlyphPfeilRechts size={16} className="shrink-0" />
          </Link>
        </p>
      </Section>

      <Section tone="muted" labelledBy="verbindlich-titel">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-5">
            <SectionHeading id="verbindlich-titel" title="Was verbindlich gilt" />
          </div>
          <div className="prose-sm24 max-w-measure lg:col-span-7">
            <p>
              Die Seiten im Kundenservice erklären die Abläufe in einfacher Sprache. Verbindlich sind die{' '}
              <Link href="/rechtliches/agb">Allgemeinen Geschäftsbedingungen</Link>, die{' '}
              <Link href="/rechtliches/widerruf">Widerrufsbelehrung</Link>, die{' '}
              <Link href="/rechtliches/datenschutz">Datenschutzerklärung</Link> und die Angaben zu{' '}
              <Link href="/rechtliches/versand-und-zahlung">Versand und Zahlung</Link>.
            </p>
            <p>
              Wo eine Seite eine Regel aus diesen Texten wiedergibt, steht auf derselben Seite der Wortlaut zum Aufklappen
              oder ein Verweis auf den vollständigen Text. So finden Sie Erklärung und Regel an einer Stelle.
            </p>
          </div>
        </div>
      </Section>

      <AbschlussBand
        settings={settings}
        anfrage={{ href: '/service-und-termin/kontakt', label: 'Kontakt aufnehmen' }}
        titel="Ihre Frage war nicht dabei?"
        lead="Schreiben Sie uns über das Kontaktformular oder rufen Sie an."
      />
    </>
  );
}
