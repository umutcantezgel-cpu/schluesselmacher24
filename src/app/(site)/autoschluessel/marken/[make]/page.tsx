import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getBildstellen, getCollection, getFahrzeugkatalog, getSettings, getVehicleMake, getVehicleMakes } from '@/lib/data';
import { platzDerMarke } from '@/bilder/medienstellen';
import { hinweisMitFoto, fotoDerStelle } from '@/components/ui/bildstelle';
import { hinweisMitRegisterbild } from '@/components/ui/bildstelle-register';
import { seoAdresse } from '@/lib/seo/kanonisch';
import type { KeyKind, VehicleMake } from '@/lib/types';
import { ANZAHLUNG_BEI_BUCHUNG } from '@/lib/autoschluessel-anfrage';
import { formatCents, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';
import { namenZusammen } from '@/lib/wortfugen';
import { aufzaehlung, eckdaten, leistungsPreise, markeIndexierbar, markenTexte, preisAb } from '@/lib/fahrzeug-texte';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading, wechselndeFlaechen } from '@/components/layout/section';
import { LeistungsWissen, zeigtWissen } from '@/components/leistung/leistungs-wissen';
import { fahrzeugWissen } from '@/lib/leistungen/wissen';
import { FahrzeugNichtGefunden } from '@/components/fahrzeug-anfrage/nicht-gefunden';
import { anfrageHref } from '@/components/autoschluessel/fahrzeug-ziel';
import { ModellreihenListe, modellreihenDerMarke } from '../modellreihen';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { kontakt } from '@/lib/rechtliches/firma';
import { ButtonLink } from '@/components/ui/button';
import { InfoTip } from '@/components/ui/info-tip';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { Medienbild } from '@/components/ui/medienbild';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import {
  KeyKindBadges,
  KEY_KIND_HINT,
  ON_SITE_HINT,
  keyKindLabel,
} from '@/components/autoschluessel/key-kinds';
import { formatModelYears, onSiteLabel } from '@/components/autoschluessel/vehicle-facts';

interface PageProps {
  params: Promise<{ make: string }>;
}

/** Einzahl bei 1, sonst Mehrzahl: „1 Modell“, „3 Modelle“. */
function nomen(n: number, einzahl: string, mehrzahl: string): string {
  return n === 1 ? einzahl : mehrzahl;
}

export async function generateStaticParams() {
  const makes = await getVehicleMakes();
  return makes.map((make) => ({ make: make.slug }));
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { make: makeSlug } = await props.params;
  const make = await getVehicleMake(makeSlug);

  if (!make) {
    return { title: 'Marke nicht gefunden' };
  }

  // Eigene Angaben aus dem Backend gehen vor; sonst aus den Modellen der Marke.
  const texte = markenTexte(make);
  return {
    title: texte.metaTitel,
    description: texte.metaBeschreibung,
    ...seoAdresse(make.seo, { canonical: `/autoschluessel/marken/${make.slug}` }),
    ...(markeIndexierbar(make) ? {} : { robots: { index: false, follow: true } }),
  };
}

/** Alle Schlüsselarten, die bei dieser Marke im Datensatz vorkommen. */
function keyKindsOfMake(make: VehicleMake): KeyKind[] {
  const kinds = new Set<KeyKind>();
  for (const model of make.models) {
    for (const kind of model.keyKinds) kinds.add(kind);
  }
  return [...kinds];
}

export default async function MakePage(props: PageProps) {
  const { make: makeSlug } = await props.params;
  const [make, settings, services, rules, fotos, katalog] = await Promise.all([
    getVehicleMake(makeSlug),
    getSettings(),
    getCollection('carKeyServices'),
    getCollection('pricingRules'),
    getBildstellen(),
    getFahrzeugkatalog(),
  ]);

  if (!make) notFound();
  // Alle Modellreihen der Marke aus dem Katalog (FZ-12): gepflegte zuerst, mit Bestand, Generationen und Ziel.
  // Keine Seite je Reihe (R2, R3), keine Preise für Katalogreihen (R9).
  const modellreihen = modellreihenDerMarke(katalog, make);
  // Foto des Inhabers (E08), sonst der Platz der Marke im Medien-Paket (REQ-02): Fahrzeug ohne Markenzeichen (R12), bis
  // zur Lieferung die Schlüsselarten. Eine Marke ohne Foto und ohne Platz bleibt ohne Bild, nie ein leerer Rahmen.
  const markenFoto = make.image ? fotoDerStelle(make.image) : undefined;
  const markenPlatz = platzDerMarke(make.slug);
  // Fachbegriffe zu allen Schlüsselarten der Marke (M6-T09), dieselben Sätze wie im Lexikon.
  const wissen = fahrzeugWissen(keyKindsOfMake(make), make.models.some((m) => m.requiresVehicleOnSite));
  const [toneEinordnung, toneModelle, toneReihen, toneWissen, toneWeiter] = wechselndeFlaechen(
    [true, true, modellreihen.length > 0, zeigtWissen(wissen), true],
    'muted',
  );
  // Infokasten Schlüsselarten mit dem Foto aus dem Global „Bildstellen“ (FA-INHALT-04).
  const schluesselartenHinweis = hinweisMitRegisterbild(hinweisMitFoto(KEY_KIND_HINT, fotos));

  const models = [...make.models].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  const kinds = keyKindsOfMake(make);
  const onSiteCount = models.filter((m) => m.requiresVehicleOnSite).length;
  // Preise je Modell aus den Preisregeln; Vorlauf über alle Modelle und Leistungen. Die Anzahlung gehört zur
  // verbindlichen Buchung nach der Freigabe: deren Vorschlag aus den Einstellungen, nie aus den Preisregeln (B28-AUTO-01B).
  const preiseJeModell = new Map(
    models.map((model) => [model.id, leistungsPreise(make, model, { services, rules, booking: settings.booking })]),
  );
  const alle = eckdaten([...preiseJeModell.values()].flat());
  const deposit = formatCents(settings.booking.depositCents);
  const vorlauf = alle.vorlauf ?? `${settings.booking.leadTimeDays} Tage`;
  const abPreis = (modelId: string) => {
    const ab = preisAb(preiseJeModell.get(modelId) ?? []);
    return ab === undefined ? 'nach Prüfung' : `ab ${formatCents(ab)}`;
  };
  const crumbs = [
    { href: '/autoschluessel', label: 'Autoschlüssel' },
    { href: '/autoschluessel/marken', label: 'Marken' },
    { href: `/autoschluessel/marken/${make.slug}`, label: make.name },
  ];

  // In Überschriften hält ein unsichtbarer Wortverbinder (U+2060) die Marke am Bindestrich zusammen
  // („Mercedes-“ / „Benz-Modelle“ am Telefon, A-177); sichtbar bleibt der Name gleich, Strukturdaten nehmen make.name.
  const markeImTitel = namenZusammen(make.name);

  const modellSatz =
    `Zu ${make.name} haben wir ${formatNumber(models.length)} ${nomen(models.length, 'Modell', 'Modelle')} hinterlegt.`;

  const felder = [
    { label: 'Hinterlegte Modelle', wert: formatNumber(models.length) },
    { label: ANZAHLUNG_BEI_BUCHUNG, wert: deposit },
    { label: 'Vorlauf', wert: `ca. ${vorlauf}` },
  ];

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/autoschluessel/marken/${make.slug}`,
          name: `Autoschlüssel für ${make.name}`,
          description: markenTexte(make).metaBeschreibung,
          crumbs,
        })}
      />
      <PageHeader
        art="erzaehl"
        eyebrow="Fahrzeugmarke"
        title={`Autoschlüssel für ${markeImTitel}`}
        lead={`Für ${aufzaehlung(models.map((m) => m.name))} sehen Sie Baujahre, Schlüsselarten und Preise. Den verbindlichen Preis nennen wir Ihnen nach der Prüfung, bevor Sie einen Termin buchen.`}
        crumbs={crumbs}
        actions={
          <ButtonLink href={`/autoschluessel/anfrage?marke=${make.slug}`} pfeil>
            Termin anfragen
          </ButtonLink>
        }
      >
        {/* Schriftfeld: die Eckdaten bemaßt; mobil das erste Feld als eigene Zeile */}
        <dl className="grid grid-cols-2 border-y border-border sm:grid-cols-3">
          {felder.map((feld, index) => (
            <div
              key={feld.label}
              className={cn(
                'py-4 pr-3 sm:pr-4',
                index === 0 && 'col-span-2 border-b border-border sm:col-span-1 sm:border-b-0',
                index === 1 && 'sm:border-l sm:border-border sm:pl-4',
                index === 2 && 'border-l border-border pl-3 sm:pl-4',
              )}
            >
              <dt className="text-caption font-semibold text-foreground-muted">
                {feld.label}
              </dt>
              <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">
                {feld.wert}
              </dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      {/* Einordnung der Marke */}
      <Section tone={toneEinordnung} labelledBy="make-einordnung">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading id="make-einordnung" title={`Diese Schlüssel gibt es für ${markeImTitel}`} />

            <div className="prose-sm24 mt-5">
              {make.intro ? (
                <p>{make.intro}</p>
              ) : (
                <p>
                  {modellSatz} Welche Schlüsselart Ihr Fahrzeug hat, sehen wir an Ihren
                  Schlüsselfotos und den Fahrzeugdaten.
                </p>
              )}
              {kinds.length > 0 && (
                <p>
                  {`Für ${make.name} haben wir diese Schlüsselarten erfasst: `
                    + `${aufzaehlung(kinds.map((kind) => keyKindLabel(kind)))}.`}
                  {kinds.length > 1 && ' Nicht jedes Modell hat alle. Was zu welchem Modell gehört, steht in der Liste darunter.'}
                </p>
              )}
              <p>
                {onSiteCount === models.length
                  ? 'Bei allen Modellen hier muss das Fahrzeug zum Anlernen vor Ort sein.'
                  : onSiteCount === 0
                    ? 'Bei keinem Modell hier muss das Fahrzeug zum Anlernen vor Ort sein.'
                    : `Bei ${formatNumber(onSiteCount)} von ${formatNumber(models.length)} Modellen muss das Fahrzeug zum Anlernen vor Ort sein.`}
                {onSiteCount > 0 && ' Für Arbeiten nur am Bart gilt das nicht.'}
              </p>
            </div>

            {/* Ohne Umbruch der Zeile: Die Chips brechen in ihrer Liste um, das Info-Zeichen bleibt rechts daneben
                und steht am Telefon nicht allein unter den Chips (A-177). */}
            <div className="mt-6 flex items-start gap-3">
              <KeyKindBadges kinds={kinds} className="min-w-0" />
              <InfoTip hint={schluesselartenHinweis} />
            </div>
          </div>

          {markenFoto ? (
            <div className="lg:col-span-5">
              <Bildrahmen foto={markenFoto} ratio="4/3" sizes="(min-width: 1024px) 503px, 100vw" />
            </div>
          ) : (
            markenPlatz && (
              <Medienbild id={markenPlatz} statt="L01" sizes="(min-width: 1024px) 503px, calc(100vw - 56px)" className="lg:col-span-5" />
            )
          )}
        </div>
      </Section>

      {/* Modelltabelle: ab md Tabelle, darunter dieselben Daten als Stückliste */}
      <Section tone={toneModelle} id="modelle" labelledBy="make-modelle">
        <SectionHeading
          id="make-modelle"
          title={`Alle erfassten ${markeImTitel}-Modelle`}
          lead="Zu jedem Modell stehen Baujahre, Schlüsselarten und der niedrigste Preis. Sie sehen auch, ob das Fahrzeug zum Anlernen bei uns sein muss."
        />

        <div className="mt-8 hidden md:block">
          <table className="w-full border-collapse overflow-hidden rounded-karte border border-border bg-surface text-left">
            <caption className="sr-only">
              Modelle der Marke {make.name} mit Baujahren, Schlüsselarten und der Angabe, ob das
              Fahrzeug vor Ort sein muss
            </caption>
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                  Modell
                </th>
                <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                  Baujahre
                </th>
                <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                  <span className="inline-flex items-center gap-2">
                    Schlüsselarten
                    <InfoTip hint={schluesselartenHinweis} />
                  </span>
                </th>
                <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                  <span className="inline-flex items-center gap-2">
                    Fahrzeug vor Ort
                    <InfoTip hint={ON_SITE_HINT} />
                  </span>
                </th>
                <th scope="col" className="px-4 py-3 text-caption font-semibold text-foreground-muted">
                  Leistungen
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Detailseite</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {models.map((model) => (
                <tr key={model.id}>
                  <th scope="row" className="px-4 py-3 text-body font-semibold text-foreground">
                    {model.name}
                  </th>
                  <td className="px-4 py-3 text-small tabular-nums text-foreground-muted">
                    {formatModelYears(model)}
                  </td>
                  <td className="px-4 py-3">
                    <KeyKindBadges kinds={model.keyKinds} />
                  </td>
                  <td className="px-4 py-3 text-small text-foreground-muted">
                    {onSiteLabel(model.requiresVehicleOnSite)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-small font-semibold tabular-nums text-foreground">
                    {abPreis(model.id)}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/autoschluessel/marken/${make.slug}/${model.slug}`}
                      className="inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline"
                    >
                      Details
                      <GlyphPfeilRechts size={16} />
                      <span className="sr-only">
                        zu {make.name} {model.name}
                      </span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="mt-8 border-t border-border md:hidden">
          {models.map((model) => (
            <li key={model.id} className="border-b border-border py-5">
              <p className="text-title-sm font-semibold text-foreground">{model.name}</p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
                <div>
                  <dt className="text-caption font-semibold text-foreground-muted">
                    Baujahre
                  </dt>
                  <dd className="mt-1 text-small tabular-nums text-foreground-muted">
                    {formatModelYears(model)}
                  </dd>
                </div>
                <div>
                  <dt className="text-caption font-semibold text-foreground-muted">
                    <span className="inline-flex items-center gap-2">
                      Fahrzeug vor Ort
                      <InfoTip hint={ON_SITE_HINT} />
                    </span>
                  </dt>
                  <dd className="mt-1 text-small text-foreground-muted">
                    {onSiteLabel(model.requiresVehicleOnSite)}
                  </dd>
                </div>
                <div>
                  <dt className="text-caption font-semibold text-foreground-muted">
                    Leistungen
                  </dt>
                  <dd className="mt-1 text-small font-semibold tabular-nums text-foreground">{abPreis(model.id)}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-caption font-semibold text-foreground-muted">
                    <span className="inline-flex items-center gap-2">
                      Schlüsselarten
                      <InfoTip hint={schluesselartenHinweis} />
                    </span>
                  </dt>
                  <dd className="mt-2">
                    <KeyKindBadges kinds={model.keyKinds} />
                  </dd>
                </div>
              </dl>
              <Link
                href={`/autoschluessel/marken/${make.slug}/${model.slug}`}
                className="mt-4 inline-flex min-h-touch items-center gap-1.5 text-small font-semibold text-accent hover:underline"
              >
                Details
                <GlyphPfeilRechts size={16} />
                <span className="sr-only">
                  zu {make.name} {model.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Fester Block „Fahrzeug nicht gefunden?“ mit Telefon (FA-KERN-02B); ersetzt die frühere Box
            „Modell nicht dabei?“, damit hier nur ein Ausweg steht. Die Marke geht mit. */}
        <FahrzeugNichtGefunden
          telefon={kontakt(settings.company).telefon}
          erreichbarkeit={erreichbarkeit(settings)}
          href={anfrageHref({ marke: make.name })}
          satz={`Die Liste zeigt nicht jede Baureihe und Ausstattung. Ist Ihr ${make.name} nicht dabei, senden Sie uns trotzdem eine Anfrage. Wir brauchen Fahrzeugdaten, Fahrzeugschein und drei Fotos Ihres Schlüssels, eine kurze Beschreibung ist freiwillig. Sind alle Schlüssel verloren, entfallen die Fotos.`}
          // Auf grauer Fläche wäre der graue Kasten unsichtbar und sein Innenabstand sähe wie ein verrutschter Rand aus.
          className={cn('mt-6', toneModelle === 'muted' && 'bg-surface')}
        />
      </Section>

      {/* Alle Modellreihen der Marke aus dem Fahrzeugkatalog (FZ-12), auf dem Server gezeichnet */}
      {modellreihen.length > 0 && (
        <Section tone={toneReihen} id="modellreihen" labelledBy="make-reihen">
          <SectionHeading
            id="make-reihen"
            title={`Alle Modellreihen von ${markeImTitel}`}
            lead={`${formatNumber(modellreihen.length)} ${nomen(modellreihen.length, 'Modellreihe', 'Modellreihen')} aus der Statistik des Kraftfahrt-Bundesamts. Modelle mit eigener Seite stehen oben. Für alle anderen nennen wir den Preis nach Prüfung Ihrer Angaben.`}
          />
          <ModellreihenListe reihen={modellreihen} marke={make.name} />
        </Section>
      )}

      <LeistungsWissen wissen={wissen} tone={toneWissen} />

      {/* Nächster Schritt */}
      <Section tone={toneWeiter} tight labelledBy="make-weiter">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-7">
            <SectionHeading
              id="make-weiter"
              title="Der nächste Schritt"
              lead={`Wählen Sie Ihr ${make.name}-Modell und laden Sie Fahrzeugschein und Schlüsselfotos hoch. Sind alle Schlüssel verloren, entfallen die Fotos. Den verbindlichen Preis nennen wir Ihnen nach der Prüfung, bevor Sie einen Termin buchen.`}
            />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={`/autoschluessel/anfrage?marke=${make.slug}`} size="lg" pfeil>
                Termin anfragen
              </ButtonLink>
              <ButtonLink href="/autoschluessel/marken" size="lg" variant="outline">
                Andere Marke wählen
              </ButtonLink>
            </div>
          </div>

          <nav aria-label="Weiterführende Seiten" className="lg:col-span-5">
            <h2 className="text-caption font-semibold text-foreground-muted">
              Passend dazu
            </h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {[
                { href: '/autoschluessel/nachmachen', label: 'Autoschlüssel nachmachen' },
                { href: '/autoschluessel/programmieren', label: 'Programmieren und anlernen' },
                { href: '/autoschluessel/funkschluessel', label: 'Funkschlüssel' },
                { href: '/autoschluessel/smart-key', label: 'Smart Key und Keyless' },
                { href: '/autoschluessel', label: 'Alle Autoschlüssel-Leistungen' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex min-h-touch items-center justify-between gap-4 py-3 text-body font-semibold text-foreground hover:text-accent"
                  >
                    {link.label}
                    <GlyphPfeilRechts
                      size={16}
                      className="shrink-0 text-foreground-subtle transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Section>
    </>
  );
}
