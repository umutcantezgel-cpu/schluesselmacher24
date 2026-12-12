import type { Metadata } from 'next';
import { AllgemeinerAnfrageKontext } from '@/components/kundenservice/anfrage-kontext';

import { NAV_AREAS } from '@/lib/navigation';
import {
  CODE_ANFRAGE_LAENGE,
  CODE_ANFRAGE_THEMA,
  CODE_ANFRAGE_THEMENTEXT,
  vorbelegungAusAdresse,
} from '@/lib/wege/code-anfrage';
import { PageHeader } from '@/components/layout/page-header';
import { AllgemeineAnfrage } from './anfrage-formular';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';
import { getSettings } from '@/lib/data';
import { ARTIKEL_ANFRAGE_LAENGE } from '@/lib/artikel';

export const metadata: Metadata = {
  title: 'Anfrage zu einer Leistung',
  description:
    'Sie haben eine Frage oder ein Anliegen zu einem unserer Fachbereiche? Wählen Sie den Bereich und '
    + 'beschreiben Sie kurz, worum es geht. Wir melden uns bei Ihnen.',
  alternates: { canonical: '/service-und-termin/anfrage' },
};

export default async function AnfragePage(props: {
  searchParams: Promise<{ thema?: string; fahrzeug?: string; code?: string; schloss?: string; anliegen?: string; artikel?: string }>;
}) {
  const { thema, fahrzeug, code, schloss, anliegen, artikel } = await props.searchParams;
  // Fahrzeug aus der Suche im Autoschlüssel-Weg (G-15): nur als kurzer Text in die Beschreibung.
  const fahrzeugText = typeof fahrzeug === 'string' ? fahrzeug.replace(/[^\p{L}\p{N} .\-/]/gu, '').trim().slice(0, 80) : '';
  // Artikel oder Shop-Kategorie aus „Artikel anfragen“ (FA-SHOP-01B): nur Vorbelegung, bereinigt wie bei „Code anfragen“.
  const artikelText = vorbelegungAusAdresse(artikel, ARTIKEL_ANFRAGE_LAENGE);

  // Code anfragen (FA-11-17): Code und Schloss nur als Vorbelegung, etwa von einer Produktseite.
  const codeAnfrage = thema === CODE_ANFRAGE_THEMA;
  const codeVorbelegung = codeAnfrage
    ? {
        code: vorbelegungAusAdresse(code, CODE_ANFRAGE_LAENGE.code) || undefined,
        schloss: vorbelegungAusAdresse(schloss, CODE_ANFRAGE_LAENGE.schloss) || undefined,
      }
    : undefined;

  // In der Themenwahl beschreibt „Schlüssel nach Code“ die Anfrage, nicht die Direktbestellung der Navigation.
  const themen = NAV_AREAS.map((area) => ({
    key: area.key,
    label: area.label,
    summary: area.key === CODE_ANFRAGE_THEMA ? CODE_ANFRAGE_THEMENTEXT : area.summary,
  }));

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/service-und-termin', label: 'Service und Termin' },
    { href: '/service-und-termin/anfrage', label: 'Anfrage' },
  ];

  return (
    <>
      <SeitenDaten pfad="/service-und-termin/anfrage" name={codeAnfrage ? 'Code anfragen' : 'Anfrage zu einer Leistung'} crumbs={crumbs} />
      <PageHeader
        bereich="service-und-termin"
        art="arbeit"
        title={codeAnfrage ? 'Code anfragen' : 'Anfrage zu einer Leistung'}
        lead={
          codeAnfrage
            ? 'Nennen Sie Hersteller oder Schloss, den Code wie aufgedruckt und die Stückzahl. Wir prüfen den Code und melden uns mit einem Angebot oder einer Rückfrage.'
            : artikelText && !fahrzeugText
              ? `Ihre Anfrage zu „${artikelText}“. Wählen Sie den Fachbereich und beschreiben Sie kurz, worum es geht. Wir melden uns mit einer Einschätzung.`
              : 'Wählen Sie den Fachbereich und beschreiben Sie kurz, worum es geht. Wir melden uns mit einer Einschätzung.'
        }
        crumbs={crumbs}
      />

      <div className="shell py-8 md:py-12">
        <AllgemeineAnfrage
          hilfe={hilfeAus(await getSettings())}
          themen={themen}
          vorauswahl={thema}
          fahrzeug={fahrzeugText || artikelText || undefined}
          codeVorbelegung={codeVorbelegung}
          themaFest={codeAnfrage}
          anliegenVorauswahl={anliegen === 'frage' ? 'frage' : undefined}
        />
      </div>
      <AllgemeinerAnfrageKontext />
    </>
  );
}
