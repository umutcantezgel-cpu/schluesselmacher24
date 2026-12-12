import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { RechtsAuszug } from '@/components/kundenservice/rechts-auszug';
import { getSettings } from '@/lib/data';
import { agbAuszug, eingebauterWiderruf } from '@/lib/kundenservice/rechtsauszug';
import { kundenservicePfad, kundenserviceSeite } from '@/lib/kundenservice/seiten';

const SEITE = kundenserviceSeite('reklamation-und-maengel');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/reklamation-und-maengel' },
};

export default async function ReklamationUndMaengelPage() {
  const settings = await getSettings();
  const auszug = agbAuszug(settings, ['maengel', 'anfertigung']);
  const widerrufEingebaut = eingebauterWiderruf(settings);

  return (
    <KundenserviceRahmen
      slug={SEITE.slug}
      settings={settings}
      lead="Was Sie tun, wenn ein Schlüssel nicht passt, etwas nicht funktioniert oder eine Sendung beschädigt ankommt."
    >
      <h2>Ihre Rechte bei Mängeln</h2>
      <p>
        Es gelten die gesetzlichen Mängelrechte. Daran ändert keine Regel auf dieser Seite etwas. Sie beschreibt nur, wie
        Sie uns einen Mangel am schnellsten melden und was wir dann tun.
      </p>

      <h2>So melden Sie einen Mangel</h2>
      <ol>
        <li>
          Halten Sie Ihre Vorgangsnummer bereit. Sie steht auf der Bestätigung nach dem Absenden und in unseren
          E-Mails zu Ihrem Auftrag. Den Stand Ihres Auftrags sehen
          Sie jederzeit unter <Link href="/service-und-termin/terminstatus">Stand Ihres Auftrags</Link>.
        </li>
        <li>
          Beschreiben Sie, was nicht passt oder nicht funktioniert: Welcher Artikel, an welcher Tür oder an welchem
          Fahrzeug, und was genau passiert.
        </li>
        <li>
          Schreiben Sie uns über das <Link href="/service-und-termin/kontakt">Kontaktformular</Link> oder rufen Sie an. Wir
          besprechen dann das weitere Vorgehen mit Ihnen.
        </li>
      </ol>
      {widerrufEingebaut && (
        <p>
          Schicken Sie eine Ware zurück, legen Sie bitte Ihre Vorgangsnummer bei, damit wir die Sendung zuordnen können.
        </p>
      )}

      {auszug && (
        <>
          <h2>Wenn die Sendung beschädigt ankommt</h2>
          <p>
            Melden Sie offensichtliche Transportschäden bitte möglichst sofort dem Zusteller und uns. Ihre gesetzlichen
            Rechte hängen davon nicht ab.
          </p>

          <h2>Wenn ein Schlüssel nach Code nicht passt</h2>
          <p>
            Schlüssel nach Code fertigen wir genau nach dem Code, den Sie angeben. Ein falsch eingegebener Code führt zu
            einem nicht passenden Schlüssel. Vergleichen Sie deshalb zuerst den bestellten Code mit dem Code auf Schlüssel,
            Schloss oder Sicherungskarte. Ein Schlüssel, der Ihren Angaben entspricht, ist nicht deshalb mangelhaft, weil
            die Angaben unzutreffend waren. Stimmt der Code und der Schlüssel passt trotzdem nicht, melden Sie sich bitte
            mit Ihrer Vorgangsnummer.
          </p>
          <p>
            Finden Sie keinen sicheren Code, ist <Link href="/schluessel-nach-vorlage">Schlüssel nach Vorlage</Link> der
            bessere Weg: Sie schicken uns Fotos, und wir prüfen vor der Fertigung.
          </p>

          <h2>Wenn ein Zylinder nicht passt</h2>
          <p>
            Bei gleichschließenden Zylindern prüft die Werkstatt Ihre Maße vor der Fertigung. Gefertigt wird nach Ihren
            Angaben. Messen Sie deshalb vor der Bestellung sorgfältig; wie das geht, zeigt die Anleitung{' '}
            <Link href="/tutorials/profilzylinder-messen">Profilzylinder messen</Link>.
          </p>

          <h2>Video-, Alarm- und Zutrittstechnik</h2>
          <p>
            Planen, liefern oder montieren wir Video-, Alarm- oder Zutrittstechnik, sind Sie als Betreiber für den
            rechtmäßigen Betrieb verantwortlich. Dazu gehören insbesondere die Ausrichtung von Kameras, die Speicherdauer
            von Aufzeichnungen, die Kennzeichnung überwachter Bereiche und die Information betroffener Personen.
          </p>

          <RechtsAuszug
            titel="Mängelrechte und Anfertigung nach Ihren Angaben"
            aus="den Allgemeinen Geschäftsbedingungen"
            abschnitte={auszug}
            quelle={{ href: '/rechtliches/agb#maengel', label: 'Allgemeine Geschäftsbedingungen' }}
            kennung="agb"
          />
        </>
      )}

      <p>
        Möchten Sie einen Kauf zurückgeben, ohne dass ein Mangel vorliegt, lesen Sie{' '}
        <Link href={kundenservicePfad('widerruf-und-ruecksendung')}>Widerruf und Rücksendung</Link>.
      </p>
    </KundenserviceRahmen>
  );
}
