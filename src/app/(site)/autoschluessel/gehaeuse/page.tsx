import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { RubrikAblaufAbschnitt } from '@/components/rubrik/rubrik-ablauf';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { getFahrzeugkatalog, getPageContent, getRubrik, getSettings, getUmbauBeispiele } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { TutorialHinweisSeite } from '@/components/tutorial/tutorial-hinweis-seite';
import { tutorialVerweiseFuer } from '@/lib/tutorials/hinweise';
import { PasstDazu } from '@/components/seo/passt-dazu';
import { HAFTUNG_HINWEIS, VERPACKUNG_HINWEIS, haftungSatz } from '@/lib/versand/varianten';

import { UmbauBeispiele } from '../customizing/umbau-beispiele';
import { anfrageAdresse } from './anfrage/leistung';
import { GEHAEUSE_LEISTUNGEN, LEISTUNGEN_ABLAUF_VERWEIS, versandFuerElektronik } from './leistungen';

const ROUTE = 'autoschluessel/gehaeuse';
// Allgemeiner Knopf „Anfrage stellen“, ohne Vorbelegung. Als Text ausgeschrieben, weil die Prüfung auf Waisen
// (`waisen.test.ts`) Verweise im Quelltext liest; `leistungen.test.ts` hält ihn gleich `ANFRAGE_PFAD`.
const ANFRAGE = '/autoschluessel/gehaeuse/anfrage';
const CRUMBS = [
  { href: '/autoschluessel', label: 'Autoschlüssel' },
  { href: `/${ROUTE}`, label: 'Gehäuse' },
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Autoschlüssel-Gehäuse erneuern',
    description:
      page?.seo.description
      ?? 'Neues Gehäuse für Ihren Funkschlüssel, die Elektronik bleibt, wenn sie hineinpasst. Senden Sie Fahrzeug, drei Fotos und Fahrzeugschein, wir nennen den Preis.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/** Rubrikseite Autoschlüssel-Gehäuse (G-20, E6-BAUMEISTER-02): Ablauf, Gehäuse-Frage, Weg in die Anfrage. */
export default async function AutoschluesselGehaeusePage() {
  const [rubrik, page, settings, gehaeuseBeispiele, reparaturBeispiele, katalog, tutorials] = await Promise.all([
    getRubrik('autoschluessel-gehaeuse'),
    getPageContent(ROUTE),
    getSettings(),
    getUmbauBeispiele('gehaeuse'),
    getUmbauBeispiele('reparatur'),
    getFahrzeugkatalog(),
    tutorialVerweiseFuer('autoschluessel-gehaeuse'),
  ]);
  // Beispiele für Gehäuse und Reparatur, jedes nur einmal (FA-14-08).
  const beispiele = [...gehaeuseBeispiele, ...reparaturBeispiele.filter((b) => !gehaeuseBeispiele.some((g) => g.id === b.id))];
  // Versand für Schlüssel mit Elektronik aus den Einstellungen des Betriebs (FA-SHOP-03, Empfehlung DHL Paket).
  const versand = versandFuerElektronik(settings.sendIn);

  // Sichtbarer Kurztext im Seitenkopf, zugleich Beschreibung der Leistung in den Strukturdaten (FA-25-10).
  const kurztext =
    page?.subline
    ?? 'Anfrage mit Fahrzeug, drei Fotos Ihres Schlüssels und Fahrzeugschein. Wir prüfen Ihre Angaben und melden uns mit Preis und Ablauf.';

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: page?.headline ?? 'Autoschlüssel-Gehäuse erneuern',
          service: { name: page?.headline ?? 'Autoschlüssel-Gehäuse erneuern', description: kurztext },
          description: page?.seo.description,
          crumbs: CRUMBS,
        })}
      />

      <PageHeader
        rubrik={rubrik}
        eyebrow="Autoschlüssel"
        title={page?.headline ?? 'Autoschlüssel-Gehäuse erneuern'}
        lead={kurztext}
        crumbs={CRUMBS}
        bereich="autoschluessel"
        bild={{ bildId: 'L52', ratio: '16/9' }}
        actions={
          <ButtonLink href={ANFRAGE} size="lg" pfeil className="w-full sm:w-auto">
            Anfrage stellen
          </ButtonLink>
        }
      />

      {/* Ablauf aus den Rubrikdaten (G-10) */}
      <RubrikAblaufAbschnitt
        rubrik={rubrik}
        titel="Vom Fahrzeug bis zum Preis"
        aktion={
          <PfeilLink href={ANFRAGE} variante="sektion">
            Anfrage stellen
          </PfeilLink>
        }
      />

      {/* Wann ein neues Gehäuse hilft (G-20, R9) */}
      <Section tone="muted" labelledBy="gehaeuse-titel">
        <SectionHeading id="gehaeuse-titel" title="Wann ein neues Gehäuse hilft" />
        <p className="mt-6 max-w-measure text-body leading-relaxed text-foreground-muted">
          Ist das Gehäuse gebrochen oder klemmen die Tasten, tauschen wir die Hülle; die vorhandene Elektronik bleibt
          erhalten. Ob das bei Ihrem Schlüssel geht, sehen wir an Ihren Fotos.
        </p>
        <p className="mt-6">
          <Link href="/autoschluessel/funkschluessel" className="font-semibold text-accent underline-offset-2 hover:underline">
            Funkschlüssel und Gehäuse im Überblick
          </Link>
        </p>
        <SeitenMotiv seite={`/${ROUTE}`} className="mt-8" />
        {/* Tutorial-Hinweis (FA-INHALT-01B): erscheint erst mit veröffentlichtem Tutorial zum Gehäuseumbau. */}
        <TutorialHinweisSeite verweise={tutorials} ort="autoschluessel-gehaeuse" className="mt-8 max-w-3xl" />
      </Section>
      {/* Leistungen mit Einsendung (FA-SHOP-02B, Punkt 2): ohne Preis des Inhabers als Anfrage (A-036). */}
      <Section labelledBy="leistungen-titel">
        <SectionHeading
          id="leistungen-titel"
          title="Tausch, Reparatur und Umbau"
          lead="Alle drei Leistungen beginnen mit der Gehäuse-Anfrage. Den Preis nennen wir Ihnen, wenn wir die Fotos Ihres Schlüssels gesehen haben."
        />
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {GEHAEUSE_LEISTUNGEN.map((leistung) => (
            <li key={leistung.kennung} className="flex flex-col gap-2 border-t border-border pt-4">
              <h3 className="text-title-sm font-semibold text-foreground">{leistung.titel}</h3>
              <p className="text-body leading-relaxed text-foreground-muted">{leistung.satz}</p>
              <p className="text-small leading-relaxed text-foreground">{leistung.bedingung}</p>
              {/* Eigener Verweis mit Vorbelegung (FA-SHOP-02C): Die Anfrage nimmt die Leistung als Angabe mit. */}
              <p className="mt-auto pt-2">
                <PfeilLink href={anfrageAdresse(leistung.kennung)} variante="karte">
                  {leistung.verweis}
                </PfeilLink>
              </p>
            </li>
          ))}
        </ul>
        {/* Ein Ablauf auf der Seite: Er steht im Ablauf am Anfang (Rubrikdaten), hier nur der Verweis. */}
        <p className="mt-8 max-w-measure text-body leading-relaxed text-foreground-muted">{LEISTUNGEN_ABLAUF_VERWEIS}</p>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
          <PfeilLink href={ANFRAGE} variante="sektion">
            Anfrage stellen
          </PfeilLink>
          <PfeilLink href="/autoschluessel/customizing" variante="sektion">
            Mehr zum Customizing
          </PfeilLink>
        </div>
      </Section>

      {/* Einsenden: Versandart und Verpackung aus dem vorhandenen Einsendeweg (FA-SHOP-03), kein zweiter Weg. */}
      <Section tone="muted" id="einsenden" labelledBy="einsenden-titel">
        <SectionHeading id="einsenden-titel" title="Den Schlüssel sicher schicken" />
        <div className="mt-6 grid max-w-measure gap-4 text-body leading-relaxed text-foreground-muted">
          <p>Schicken Sie Ihren Schlüssel erst, wenn wir uns gemeldet haben. Mit unserer Rückmeldung sagen wir Ihnen, wohin und wie.</p>
          {versand && (
            <p>
              Für Schlüssel mit Elektronik empfehlen wir <strong className="text-foreground">{versand.bezeichnung}</strong>
              {versand.sendungsverfolgung ? ' mit Sendungsverfolgung' : ''}: {haftungSatz(versand)}. {HAFTUNG_HINWEIS}
            </p>
          )}
          <p className="font-semibold text-foreground">{VERPACKUNG_HINWEIS}</p>
        </div>
      </Section>

      {/* Gehäuse und Ersatzteile als Liste mit Filter nach Fahrzeug (FA-SHOP-02B, Punkt 1). */}
      <Section labelledBy="teile-verweis-titel">
        <SectionHeading
          id="teile-verweis-titel"
          title="Gehäuse und Ersatzteile"
          lead="Gehäuse, Tasten und weitere Teile für Ihren Schlüssel, soweit wir sie führen. Fehlt Ihr Teil, fragen Sie uns."
        />
        <p className="mt-6">
          <Link href="/autoschluessel/gehaeuse/teile" className="font-semibold text-accent underline-offset-2 hover:underline">
            Zu den Gehäusen und Ersatzteilen
          </Link>
        </p>
      </Section>

      {/* Vorher und nachher: nur mit echten, freigegebenen Umbau-Beispielen (R4). */}
      {beispiele.length > 0 && (
        <Section tone="muted" labelledBy="beispiele-titel">
          <SectionHeading id="beispiele-titel" title="Vorher und nachher" />
          <UmbauBeispiele beispiele={beispiele} katalog={katalog} />
        </Section>
      )}

      {/* Verweisliste aus den Daten: eigene Links und Gegenrichtung (FA-SEO-01C) */}
      <PasstDazu pfad={`/${ROUTE}`} eigene={page?.seo.internalLinks} />

      <AbschlussBand settings={settings} anfrage={{ href: ANFRAGE, label: 'Anfrage stellen' }} />
    </>
  );
}
