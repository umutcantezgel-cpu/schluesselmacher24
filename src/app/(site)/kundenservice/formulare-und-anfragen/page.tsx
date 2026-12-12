import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { getRubriken, getSettings } from '@/lib/data';
import { NACHWEIS_ZITATE } from '@/lib/kundenservice/nachweise';
import { eingebauteAgb } from '@/lib/kundenservice/rechtsauszug';
import { kundenserviceSeite } from '@/lib/kundenservice/seiten';
import { WIDERRUF_ERKLAEREN_HREF } from '@/lib/navigation';
import { RUBRIK_ABSCHLUESSE, RUBRIK_NACHWEISE, sortiereRubriken } from '@/lib/rubriken';
import type { Rubrik, RubrikAbschluss } from '@/lib/types';

const SEITE = kundenserviceSeite('formulare-und-anfragen');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/formulare-und-anfragen' },
};

/** Was der Abschluss eines Weges für Sie bedeutet; die Wege selbst kommen aus den Rubrikdaten. */
const ABSCHLUSS: Record<RubrikAbschluss, { titel: string; satz: string }> = {
  kasse: {
    titel: 'Direkt bestellen',
    satz: 'Der Preis steht vorab fest. Sie legen den Artikel in den Warenkorb und bezahlen in der Kasse.',
  },
  'termin-anzahlung': {
    titel: 'Anfragen, dann Termin mit Anzahlung',
    satz:
      'Sie fragen kostenlos an. Nach der Prüfung erhalten Sie den verbindlichen Preis und einen Link, über den Sie den Termin buchen und die Anzahlung leisten.',
  },
  'angebot-zahlungslink': {
    titel: 'Prüfen lassen, dann mit Zahlungslink beauftragen',
    satz:
      'Wir prüfen Ihre Angaben und nennen Ihnen Preis und Ablauf. Den Auftrag erteilen Sie erst danach, in der Regel über einen persönlichen Zahlungslink.',
  },
  anfrage: {
    titel: 'Anfragen, wir melden uns mit Preis',
    satz: 'Sie schicken uns Ihre Angaben. Wir prüfen sie und melden uns mit Preis und, wo nötig, einem Termin.',
  },
  beratung: {
    titel: 'Beraten lassen, dann Angebot',
    satz: 'Nach Ihrer Anfrage klären wir mit Ihnen, was passt. Sie erhalten ein Angebot oder einen Vorschlag mit Preis.',
  },
};

const NACHWEIS_LABEL = new Map(RUBRIK_NACHWEISE.map((eintrag) => [eintrag.value, eintrag.label]));

/**
 * A-036: Das Gehäuse läuft als Anfrage mit Rückmeldung zu Preis und Ablauf, bis Inhaber und Anwalt die Freigabe mit
 * Zahlungslink festlegen (MA-27). Die Rubrikdaten tragen schon den späteren Abschluss; diese Seite zeigt den heutigen.
 */
const ABSCHLUSS_BIS_FREIGABE: Partial<Record<string, RubrikAbschluss>> = {
  'autoschluessel-gehaeuse': 'anfrage',
};

function abschlussHeute(rubrik: Rubrik): RubrikAbschluss {
  return ABSCHLUSS_BIS_FREIGABE[rubrik.id] ?? rubrik.abschluss;
}

/** Nachweis in Worten, genauer als das Kurzlabel der Rubrikdaten, wo der Weg es verlangt. */
function nachweisText(rubrik: Rubrik): string {
  // Service vor Ort: Bestätigung in der Anfrage (Pflichtfeld des Formulars), der Nachweis selbst vor Ort.
  if (rubrik.ziel === NACHWEIS_ZITATE.vorOrt.href) return 'Berechtigung in der Anfrage bestätigen, Nachweis vor Ort';
  // Roller: Wahl zwischen Fahrzeugschein und Versicherungskennzeichen (Fahrzeugklasse roller, nachweis „wahl“).
  if (rubrik.id === 'roller-und-kleinstfahrzeuge') {
    return 'Fahrzeugschein oder, bei Versicherungskennzeichen, ein Ersatznachweis';
  }
  if (rubrik.nachweis === 'keiner') return 'Kein Nachweis beim Absenden';
  return NACHWEIS_LABEL.get(rubrik.nachweis) ?? rubrik.nachweis;
}

/** Unterlagen in Worten (Kategorien aus RUBRIK_UPLOADS). */
const UNTERLAGE: Record<string, string> = {
  schluesselfoto: 'Fotos des Schlüssels',
  fahrzeugschein: 'Fahrzeugschein',
  grundriss: 'Grundriss',
  dokument: 'Nachweis als Foto oder PDF',
  objektfoto: 'Fotos des Objekts',
  sicherungskarte: 'Foto der Sicherungskarte',
  vollmacht: 'Vollmacht',
};

export default async function FormulareUndAnfragenPage() {
  const [settings, rubriken] = await Promise.all([getSettings(), getRubriken()]);
  const sichtbar = sortiereRubriken(rubriken.filter((rubrik) => rubrik.status === 'live'));
  const gruppen = RUBRIK_ABSCHLUESSE.map(({ value }) => ({
    abschluss: value,
    wege: sichtbar.filter((rubrik) => abschlussHeute(rubrik) === value),
  })).filter((gruppe) => gruppe.wege.length > 0);

  return (
    <KundenserviceRahmen
      slug={SEITE.slug}
      settings={settings}
      lead="Jeder Weg zu uns auf einen Blick: wie er endet, welche Schritte er hat und welche Unterlagen Sie dafür brauchen."
    >
      {eingebauteAgb(settings) && (
        <p>
          Anfragen über unsere Formulare und Konfiguratoren sind unverbindlich. Mit dem Absenden kommt noch kein Vertrag
          zustande; verbindlich wird es erst mit einer Bestellung in der Kasse, einer Terminbuchung oder der Annahme eines
          Angebots.
        </p>
      )}

      {gruppen.map((gruppe) => (
        <section key={gruppe.abschluss} aria-labelledby={`abschluss-${gruppe.abschluss}`}>
          <h2 id={`abschluss-${gruppe.abschluss}`}>{ABSCHLUSS[gruppe.abschluss].titel}</h2>
          <p>{ABSCHLUSS[gruppe.abschluss].satz}</p>
          {gruppe.wege.map((weg) => (
            <section key={weg.id} aria-labelledby={`weg-${weg.id}`}>
              <h3 id={`weg-${weg.id}`}>
                <Link href={weg.ziel}>{weg.name}</Link>
              </h3>
              <p>{weg.erklaerung}</p>
              <ul>
                <li>
                  <strong>Schritte:</strong> {weg.ablauf.map((schritt) => schritt.titel).join(' · ')}
                </li>
                {weg.pflichtUploads.length > 0 && (
                  <li>
                    <strong>Unterlagen:</strong> {weg.pflichtUploads.map((kategorie) => UNTERLAGE[kategorie] ?? kategorie).join(', ')}
                  </li>
                )}
                <li>
                  <strong>Nachweis:</strong> {nachweisText(weg)}
                </li>
              </ul>
            </section>
          ))}
        </section>
      ))}

      <h2>Weitere Formulare</h2>
      <ul>
        <li>
          <Link href="/service-und-termin/kontakt">Kontakt</Link>: für alle Fragen, die zu keinem Weg passen.
        </li>
        <li>
          <Link href="/service-und-termin/anfrage">Anfrage zu einer Leistung</Link>: eine Anfrage zu einem Thema Ihrer Wahl.
        </li>
        <li>
          <Link href="/service-und-termin/terminstatus">Stand Ihres Auftrags</Link>: mit Vorgangsnummer und E-Mail-Adresse.
        </li>
        <li>
          <Link href={WIDERRUF_ERKLAEREN_HREF}>Vertrag widerrufen</Link>: den Widerruf online erklären.
        </li>
      </ul>
    </KundenserviceRahmen>
  );
}
