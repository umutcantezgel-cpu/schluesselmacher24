import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { RubrikAblaufAbschnitt } from '@/components/rubrik/rubrik-ablauf';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { PasstDazu } from '@/components/seo/passt-dazu';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { getFahrzeugkatalog, getFahrzeugteile, getPageContent, getRubrik, getSettings, getUmbauBeispiele } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { rubriken as startRubriken } from '@/lib/data/defaults/rubriken';
import { SCHLUESSELTYP_LABEL, filterAuswahl } from '@/lib/data/fahrzeugteile';

import { anfrageAdresse } from '../gehaeuse/anfrage/leistung';
import { GEHAEUSE_PFAD, teileAdresse } from '../gehaeuse/teile/ansicht';
import { MeinFahrzeug } from '../gehaeuse/teile/mein-fahrzeug';
import {
  BEDINGUNGEN,
  CUSTOMIZING_KURZTEXT,
  CUSTOMIZING_PFAD,
  GRUNDSATZ_EINLEITUNG,
  KEINE_FALSCHEN_VERSPRECHEN,
  MOEGLICH,
} from './texte';
import { UmbauBeispiele } from './umbau-beispiele';

const ROUTE = 'autoschluessel/customizing';
/** „Umbau anfragen“ wählt in der Gehäuse-Anfrage die Leistung Umbau vor (FA-SHOP-02C). */
const UMBAU_ANFRAGE = anfrageAdresse('umbau');
const CRUMBS = [
  { href: '/autoschluessel', label: 'Autoschlüssel' },
  { href: CUSTOMIZING_PFAD, label: 'Customizing' },
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Customizing für Autoschlüssel',
    description:
      page?.seo.description
      ?? 'Ältere Autoschlüssel in neuerer Gehäuseform: Wir prüfen an Fotos, Fahrzeug und Schlüsseltyp, ob Elektronik, Transponder, Tasten und Bart mit umziehen können.',
    ...seoAdresse(page?.seo, { canonical: CUSTOMIZING_PFAD }),
  };
}

/**
 * Rubrik Customizing, Modifikation und optische Erneuerung (FA-SHOP-02B, Punkt 3; FA-14-05 bis FA-14-11):
 * was möglich ist, unter welchen Bedingungen, wie die Prüfung läuft, Auswahl nach Fahrzeug oder Schlüsseltyp
 * und echte Umbau-Beispiele, sobald welche freigegeben sind.
 */
export default async function CustomizingPage() {
  const [rubrik, page, teile, beispiele, katalog, settings] = await Promise.all([
    getRubrik('customizing'),
    getPageContent(ROUTE),
    getFahrzeugteile(),
    getUmbauBeispiele('customizing'),
    getFahrzeugkatalog(),
    getSettings(),
  ]);
  // Die Prüfung ist Kern der Seite: Fehlt die Rubrik in einer Datenbank noch (vor dem Seed), gilt der Startinhalt.
  const ablaufRubrik = rubrik ?? startRubriken().find((r) => r.id === 'customizing') ?? null;
  const titel = page?.headline ?? 'Customizing für Autoschlüssel';
  const kurztext = page?.subline ?? CUSTOMIZING_KURZTEXT;
  // Auswahl nur mit Gehäusen, die es gibt: kein Filter führt in eine leere Liste.
  const gehaeuse = teile.filter((a) => a.fahrzeugteil.teileart === 'gehaeuse');
  const auswahl = filterAuswahl(gehaeuse);
  const alleGehaeuse = teileAdresse({ teileart: 'gehaeuse' });

  return (
    <>
      <SeitenDaten pfad={CUSTOMIZING_PFAD} name={titel} crumbs={CRUMBS} leistung={{ name: titel, description: kurztext }} />
      <PageHeader
        rubrik={rubrik}
        bereich="autoschluessel"
        eyebrow="Autoschlüssel"
        title={titel}
        lead={kurztext}
        crumbs={CRUMBS}
        bild={{ bildId: 'L53', ratio: '16/9' }}
        actions={
          <ButtonLink href={UMBAU_ANFRAGE} size="lg" pfeil className="w-full sm:w-auto">
            Umbau anfragen
          </ButtonLink>
        }
      />

      <Section labelledBy="cust-moeglich">
        <SectionHeading id="cust-moeglich" title="Was wir umbauen" />
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {MOEGLICH.map((m) => (
            <li key={m.titel} className="border-t border-border pt-4">
              <h3 className="text-title-sm font-semibold text-foreground">{m.titel}</h3>
              <p className="mt-2 max-w-measure text-body leading-relaxed text-foreground-muted">{m.satz}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="muted" labelledBy="cust-bedingungen">
        <SectionHeading
          id="cust-bedingungen"
          title="Was übernommen werden muss"
          lead="Ein neues Gehäuse ist nur eine Hülle. Die Technik Ihres Schlüssels zieht mit um."
        />
        <dl className="mt-8 grid gap-6 sm:grid-cols-2">
          {BEDINGUNGEN.map((b) => (
            <div key={b.titel} className="border-t border-border pt-4">
              <dt className="text-title-sm font-semibold text-foreground">{b.titel}</dt>
              <dd className="mt-2 text-body leading-relaxed text-foreground-muted">{b.satz}</dd>
            </div>
          ))}
        </dl>
        {/* Satz gegen falsche Erwartungen im Wortlaut des Inhabers (FA-14-11), für Kunden als Grundsatz eingeleitet. */}
        <figure className="mt-8 max-w-measure border-l-4 border-accent pl-4">
          <figcaption className="text-small font-semibold text-foreground-muted">{GRUNDSATZ_EINLEITUNG}</figcaption>
          <blockquote className="mt-1 text-body font-semibold leading-relaxed text-foreground">
            <p>{KEINE_FALSCHEN_VERSPRECHEN}</p>
          </blockquote>
        </figure>
      </Section>

      {/* Ablauf der Prüfung aus den Rubrikdaten (G-10, G-11): im Admin pflegbar, ohne zweite Liste im Code. */}
      <RubrikAblaufAbschnitt
        rubrik={ablaufRubrik}
        titel="So prüfen wir, ob es geht"
        aktion={
          <PfeilLink href={UMBAU_ANFRAGE} variante="sektion">
            Umbau anfragen
          </PfeilLink>
        }
      />

      <Section tone="muted" labelledBy="cust-auswahl">
        <SectionHeading
          id="cust-auswahl"
          title="Nach Fahrzeug oder Schlüsseltyp"
          lead={
            gehaeuse.length
              ? 'Wählen Sie Ihr Fahrzeug oder Ihren Schlüsseltyp. Sie sehen die Gehäuse, die wir dafür führen, mit Hinweis, was übernommen wird.'
              : 'Gehäuse zum Auswählen führen wir hier noch nicht. Nennen Sie uns Fahrzeug und Schlüsseltyp in der Anfrage, wir prüfen, welche Gehäuseform passt.'
          }
        />
        {gehaeuse.length > 0 ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {/* Immer (A-119): Fahrzeuge einer Marke mit Gehäusen führen in die Liste, alle anderen in die Anfrage. */}
            <MeinFahrzeug
              filter={{ teileart: 'gehaeuse' }}
              markenMitTeilen={auswahl.marken}
              anfrageLeistung="umbau"
              rueckfall={{ art: 'verweis', href: alleGehaeuse, label: 'Zur Liste der Gehäuse' }}
            />
            {auswahl.schluesselarten.length > 0 && (
              <div>
                <h3 className="text-small font-semibold text-foreground">Schlüsseltyp</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {auswahl.schluesselarten.map((typ) => (
                    <li key={typ}>
                      <Link
                        href={teileAdresse({ teileart: 'gehaeuse', schluesselart: typ })}
                        className="inline-flex min-h-touch items-center rounded-knopf border border-border px-4 text-small font-semibold hover:border-foreground-subtle"
                      >
                        {SCHLUESSELTYP_LABEL[typ]}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {/* Gewöhnlicher Verweis: Der Weg in die Liste geht auch ohne JavaScript. */}
            <p className="lg:col-span-2">
              <Link href={alleGehaeuse} className="font-semibold text-accent underline-offset-2 hover:underline">
                Alle Gehäuse ansehen
              </Link>
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {/* Ohne Gehäuse in der Liste (A-119): das Fahrzeug geht mit in die Umbau-Anfrage. */}
            <MeinFahrzeug markenMitTeilen={[]} anfrageLeistung="umbau" rueckfall={{ art: 'verweis', href: UMBAU_ANFRAGE, label: 'Umbau ohne Fahrzeugwahl anfragen' }} />
            <div className="flex flex-wrap content-start gap-3">
              <ButtonLink href={UMBAU_ANFRAGE} pfeil>
                Umbau anfragen
              </ButtonLink>
              <PfeilLink href={GEHAEUSE_PFAD} variante="sektion">
                Gehäusetausch und Reparatur
              </PfeilLink>
            </div>
          </div>
        )}
      </Section>

      {beispiele.length > 0 && (
        <Section labelledBy="cust-beispiele">
          <SectionHeading id="cust-beispiele" title="Vorher und nachher" />
          <UmbauBeispiele beispiele={beispiele} katalog={katalog} />
        </Section>
      )}

      <PasstDazu pfad={CUSTOMIZING_PFAD} eigene={page?.seo.internalLinks} />

      <AbschlussBand settings={settings} anfrage={{ href: UMBAU_ANFRAGE, label: 'Umbau anfragen' }} />
    </>
  );
}
