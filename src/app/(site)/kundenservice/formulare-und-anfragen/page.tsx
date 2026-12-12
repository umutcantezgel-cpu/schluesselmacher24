import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { getRubriken, getSettings } from '@/lib/data';
import { nachweisInWorten } from '@/lib/kundenservice/nachweise';
import { eingebauteAgb } from '@/lib/kundenservice/rechtsauszug';
import { ABSCHLUSS_TEXT, abschlussHeute, unterlagenInWorten } from '@/lib/kundenservice/wege';
import { kundenserviceSeite } from '@/lib/kundenservice/seiten';
import { WIDERRUF_ERKLAEREN_HREF } from '@/lib/navigation';
import { RUBRIK_ABSCHLUESSE, sortiereRubriken } from '@/lib/rubriken';

const SEITE = kundenserviceSeite('formulare-und-anfragen');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/formulare-und-anfragen' },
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
          <h2 id={`abschluss-${gruppe.abschluss}`}>{ABSCHLUSS_TEXT[gruppe.abschluss].titel}</h2>
          <p>{ABSCHLUSS_TEXT[gruppe.abschluss].satz}</p>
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
                    <strong>Unterlagen:</strong> {unterlagenInWorten(weg).join(', ')}
                  </li>
                )}
                <li>
                  <strong>Nachweis:</strong> {nachweisInWorten(weg)}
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
