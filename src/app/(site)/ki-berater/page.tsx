import type { Metadata } from 'next';
import Link from 'next/link';

import { Berater } from '@/components/berater/berater';
import { PageHeader } from '@/components/layout/page-header';
import { Section } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { WerkstattRaetsel } from '@/components/werkstatt/werkstatt-raetsel';
import { getSettings } from '@/lib/data';
import { erreichbarkeit } from '@/lib/erreichbarkeit';

/*
 * KI-Berater (A-125, A-141). Der Server liefert nur das Gedächtnis: Die Seite lädt es von /ki-berater/wissen
 * (Karten aus content/berater und aus allen Inhalten der Seite). Fragen und Antworten bleiben im Browser. Diese
 * Seite hat eine eigene Sicherheitsrichtlinie (next.config.ts): WebAssembly und der Download der Modelldateien
 * sind nur hier erlaubt.
 */

export const metadata: Metadata = {
  title: 'KI-Berater auf Ihrem Gerät',
  description:
    'Fragen zu Schlüsseln, Zylindern, Bestellung und Service stellen: Antworten aus unseren Seiten, auf Wunsch formuliert von einer KI, die nur im Browser rechnet.',
  alternates: { canonical: '/ki-berater' },
};

export default async function KiBeraterPage() {
  const settings = await getSettings();
  const angabe = erreichbarkeit(settings);
  const crumbs = [{ href: '/ki-berater', label: 'KI-Berater' }];

  return (
    <>
      <SeitenDaten pfad="/ki-berater" name="KI-Berater" crumbs={crumbs} />
      <PageHeader
        raetsel={<WerkstattRaetsel id="ki-berater" />}
        title="Fragen Sie unseren KI-Berater"
        lead="Der Berater sucht die passenden Angaben aus unseren Seiten heraus. Auf Wunsch formuliert eine KI daraus eine Antwort, die nur auf Ihrem Gerät berechnet wird. Ihre Fragen gehen an niemanden, auch nicht an uns."
        crumbs={crumbs}
      />
      <Section>
        <Berater wortlaut={[angabe.kernaussage, ...angabe.zeilen]} />
        <div className="mt-12 max-w-prose text-small leading-relaxed text-foreground-muted">
          <h2 className="text-body font-semibold text-foreground">So arbeitet der Berater</h2>
          {/* Wortlaut unverändert, nur in kurze Absätze geteilt: Am Telefon stand er als ein Block von 17 Zeilen (A-177). */}
          <p className="mt-2">
            Grundlage sind unsere eigenen Texte in drei Stufen: das Wichtigste über den Betrieb, Themen zu Zylindern, Schlüsseln,
            Bestellung und Berechtigung sowie die Inhalte unserer Seiten aus den gepflegten Daten.
          </p>
          <p className="mt-3">
            Dazu gehören Wege und Abläufe, Einleitungen und häufige Fragen der Leistungsseiten, Leistungen, Ratgeber, Anleitungen, das
            Lexikon, Normen und Regeln, der Kundenservice mit den häufigen Fragen, Automarken, Preise und Versandarten.
          </p>
          <p className="mt-3">
            Angaben zum Betrieb nimmt die KI nur daraus; allgemeines Fachwissen über Schlüssel und Schlösser erklärt sie frei und kann
            sich dabei irren. Jeder Satz mit einer Zahl, Zusage oder Zeitangabe, die dort nicht steht, wird vor der Anzeige entfernt.
          </p>
          <p className="mt-3">
            Der Berater ersetzt keine Prüfung vor Ort und keine verbindliche Auskunft. Für einen Auftrag nutzen Sie den passenden Weg im
            Shop, die{' '}
            <Link href="/beratung" className="font-semibold text-accent hover:underline">
              allgemeine Anfrage
            </Link>{' '}
            oder die{' '}
            <Link href="/service-und-termin/kontakt" className="font-semibold text-accent hover:underline">
              Kontaktseite
            </Link>
            .
          </p>
        </div>
      </Section>
    </>
  );
}
