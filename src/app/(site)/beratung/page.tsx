import type { Metadata } from 'next';
import { RubrikAnfrageKontext } from '@/components/kundenservice/anfrage-kontext';
import Link from 'next/link';

import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { RubrikAblaufAbschnitt } from '@/components/rubrik/rubrik-ablauf';
import { ButtonLink } from '@/components/ui/button';
import { KleineZeichnung } from '@/components/ui/kleine-zeichnung';
import { getRubrik, getSettings } from '@/lib/data';

import { BeratungFormular } from './beratung-formular';
import { Beratungswege } from './beratungswege';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';

export const metadata: Metadata = {
  title: 'Allgemeine Anfrage und Beratung',
  description:
    'Ihr Anliegen passt zu keinem der anderen Wege? Schildern Sie es kurz, wir rufen Sie zurück. Allgemeine Anfrage und Beratung mit Rückruf.',
  alternates: { canonical: '/beratung' },
};

/** Die Themen mit eigener Rubrikseite. Die Beratung ist der Weg für alle anderen Anliegen. */
const THEMEN_MIT_EIGENEM_WEG = [
  {
    href: '/elektronische-zutrittsloesungen',
    label: 'Elektronische Zutrittslösungen',
    text: 'Zutritt mit Code, Chip oder Transponder, zum Beispiel per NFC oder RFID.',
  },
  {
    href: '/tuer-und-schliesstechnik',
    label: 'Türen und Schließtechnik',
    text: 'Schlösser, Zylinder und Beschläge, die zu Ihrer Tür passen.',
  },
  {
    href: '/sicherheitstechnik',
    label: 'Sicherheitstechnik mit Einbruchschutz, Alarm, Video und Schlüsselaufbewahrung',
    text: 'Technik für Ihr Objekt, mit Beratung und einem Angebot, das alle Kosten nennt.',
  },
  {
    href: '/schliessanlagen',
    label: 'Schließanlage planen',
    text: 'Für mehrere Türen planen wir mit Ihnen eine Schließanlage.',
  },
];

/** Rubrikseite „Beratung“ (G-34): Wegweiser zu den Themen und Rückruf-Anfrage in drei Schritten. */
export default async function BeratungPage() {
  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/service-und-termin', label: 'Service und Termin' },
    { href: '/beratung', label: 'Allgemeine Anfrage' },
  ];
  const settings = await getSettings();

  return (
    <>
      <SeitenDaten pfad="/beratung" name="Allgemeine Anfrage" crumbs={crumbs} />
      <PageHeader
        rubrik={await getRubrik('beratung')}
        bereich="service-und-termin"
        art="arbeit"
        eyebrow="Beratung mit Rückruf"
        title="Allgemeine Anfrage"
        lead="Passt Ihr Anliegen zu keinem der anderen Wege, sind Sie hier richtig. Schildern Sie es kurz, wir rufen Sie zurück."
        crumbs={crumbs}
        actions={<ButtonLink href="#rueckruf">Rückruf anfragen</ButtonLink>}
      />

      {/* Ablauf aus den Rubrikdaten (G-10) */}
      <RubrikAblaufAbschnitt
        rubrik={await getRubrik('beratung')}
        titel="Vom Anliegen bis zur Lösung"
        tone="muted"
        aktion={<ButtonLink href="#rueckruf">Rückruf anfragen</ButtonLink>}
      />

      {/* Wegweiser zu den Themen mit eigenem Weg */}
      <Section labelledBy="themen-titel">
        <SectionHeading id="themen-titel" title="Themen mit eigenem Weg" />
        <p className="mt-4 max-w-measure text-small text-foreground-muted">
          Für diese Themen gibt es eine eigene Seite mit einem passenden Weg. Dort finden Sie auch die Anfrage für Ihr Anliegen.
        </p>
        <ul className="mt-8 max-w-measure divide-y divide-border border-y border-border">
          {THEMEN_MIT_EIGENEM_WEG.map((thema) => (
            <li key={thema.href} className="py-5">
              <Link href={thema.href} className="inline-flex min-h-touch items-center text-body font-semibold text-foreground underline">
                {thema.label}
              </Link>
              <p className="mt-1 text-small text-foreground-muted">{thema.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Beratungswege im selben Wortlaut wie im Konfigurator für Schließanlagen (REQ-45) */}
      <Section tone="muted" labelledBy="wege-titel">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.618fr)] lg:gap-16">
          <SectionHeading
            id="wege-titel"
            title="So können wir Sie beraten"
            lead="Welche Beratung Sie wünschen, wählen Sie unten im Formular. Wir rufen Sie an und stimmen alles Weitere mit Ihnen ab."
          />
          <Beratungswege company={settings.company} />
        </div>
      </Section>

      {/* Rückruf-Anfrage in drei Schritten, Antwortweg Telefon */}
      <Section id="rueckruf" labelledBy="rueckruf-titel">
        {/* Kleine Zeichnung neben der Überschrift (DE-04, Runde 5), ab 640 px, auf heller Fläche; der Arbeitskopf
            oben bleibt ohne Bild. Ohne Bild im Register steht nur die Überschrift. */}
        <div className="flex max-w-3xl items-start gap-8">
          <SectionHeading
            id="rueckruf-titel"
            title="Rückruf anfragen"
            lead="Sie nennen Ihr Anliegen und einen Zeitraum. Wir rufen Sie unter Ihrer Telefonnummer an."
          />
          <KleineZeichnung bildId="DE-04" groesse={128} className="ml-auto" />
        </div>
        <div className="mt-8 max-w-3xl">
          <BeratungFormular hilfe={hilfeAus(settings)} />
        </div>
      </Section>

      <RubrikAnfrageKontext id="beratung" mitSchritten={false} />
    </>
  );
}
