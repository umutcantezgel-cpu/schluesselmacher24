import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { RechtsAuszug } from '@/components/kundenservice/rechts-auszug';
import { getSettings } from '@/lib/data';
import { eingebauterWiderruf, widerrufAusnahmen, widerrufFolgenWaren } from '@/lib/kundenservice/rechtsauszug';
import { kundenservicePfad, kundenserviceSeite } from '@/lib/kundenservice/seiten';
import { WIDERRUF_ERKLAEREN_HREF } from '@/lib/navigation';
import { kontakt } from '@/lib/rechtliches/firma';

const SEITE = kundenserviceSeite('widerruf-und-ruecksendung');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/widerruf-und-ruecksendung' },
};

export default async function WiderrufUndRuecksendungPage() {
  const settings = await getSettings();
  const eingebaut = eingebauterWiderruf(settings);
  const ausnahmen = widerrufAusnahmen(settings);
  const folgen = widerrufFolgenWaren(settings);
  const { email, telefon } = kontakt(settings.company);

  return (
    <KundenserviceRahmen
      slug={SEITE.slug}
      settings={settings}
      lead="Wann Sie einen Kauf oder Termin widerrufen können, wofür das Widerrufsrecht nicht gilt und wie eine Rücksendung abläuft."
    >
      <p>
        <strong>Schnell erledigt:</strong> Den Widerruf erklären Sie online mit dem Formular{' '}
        <Link href={WIDERRUF_ERKLAEREN_HREF}>Vertrag widerrufen</Link>.{' '}
        {/* Das Musterformular gibt es nur in der eingebauten Belehrung (rechtliches/widerruf, Abschnitt 6). */}
        {eingebaut ? 'Die vollständigen Belehrungen und das Musterformular für den Widerruf stehen' : 'Die Belehrung steht'}{' '}
        auf der Seite <Link href="/rechtliches/widerruf">Widerruf und Rückgabe</Link>.
      </p>

      <h2>Ihr Widerrufsrecht im Überblick</h2>
      {eingebaut ? (
        <p>
          Verbraucherinnen und Verbrauchern steht ein gesetzliches Widerrufsrecht zu. Es gibt zwei Belehrungen: eine für
          Käufe im Shop und eine für Dienstleistungen wie Termine für Autoschlüssel. Die Frist beträgt in beiden Fällen
          vierzehn Tage, sie beginnt aber unterschiedlich: bei Käufen im Shop, wenn Sie die Ware in Besitz genommen
          haben, bei Dienstleistungen mit dem Vertragsschluss. Lesen Sie deshalb die Belehrung, die zu Ihrem Auftrag passt.
        </p>
      ) : (
        <p>
          Verbraucherinnen und Verbrauchern steht ein gesetzliches Widerrufsrecht zu. Fristen und Einzelheiten stehen in
          der Belehrung auf der Seite <Link href="/rechtliches/widerruf">Widerruf und Rückgabe</Link>.
        </p>
      )}
      {eingebaut && (
        <ul>
          <li>
            <Link href="/rechtliches/widerruf#belehrung-waren">Belehrung für Käufe im Shop</Link>
          </li>
          <li>
            <Link href="/rechtliches/widerruf#belehrung-dienstleistungen">
              Belehrung für Dienstleistungen und Termine für Autoschlüssel
            </Link>
          </li>
        </ul>
      )}

      {ausnahmen && (
        <>
          <h2>Wofür das Widerrufsrecht nicht gilt</h2>
          <p>
            Für Waren, die wir nach Ihren Angaben anfertigen, besteht kein Widerrufsrecht. Im Shop sind das Schlüssel nach
            Code, gleichschließende Zylinder, die BKS PZ 88 als Einzel- und Gleichschließung und die ABUS Magtec.1500.
            Standardartikel sind dagegen vorgefertigt. Liegt eine Anfertigung im Warenkorb, bestätigen Sie in der Kasse in
            einem eigenen Kästchen, dass sie nach Ihren Angaben gefertigt wird.
          </p>
          <p>
            Bei Dienstleistungen erlischt das Widerrufsrecht, wenn wir die Leistung vollständig erbracht haben und erst
            damit begonnen haben, nachdem Sie ausdrücklich zugestimmt und bestätigt haben, dass Sie Ihr Widerrufsrecht dann
            verlieren. Den genauen Wortlaut zeigt der Auszug.
          </p>
          <RechtsAuszug
            titel="Ausschluss und Erlöschen des Widerrufsrechts"
            aus="der Seite „Widerruf und Rückgabe“"
            abschnitte={ausnahmen}
            quelle={{ href: '/rechtliches/widerruf', label: 'Widerruf und Rückgabe' }}
            kennung="ausnahme"
          />
        </>
      )}

      <h2>So widerrufen Sie</h2>
      <ul>
        <li>
          <strong>Online:</strong> mit dem Formular <Link href={WIDERRUF_ERKLAEREN_HREF}>Vertrag widerrufen</Link>.
        </li>
        <li>
          <strong>Per Post{email ? ' oder E-Mail' : ''}:</strong>{' '}
          {eingebaut ? (
            <>
              mit dem Musterformular für den Widerruf von der Seite{' '}
              <Link href="/rechtliches/widerruf">Widerruf und Rückgabe</Link> oder mit einer eigenen eindeutigen
              Erklärung
            </>
          ) : (
            'mit einer eindeutigen Erklärung'
          )}
          {email ? `, per E-Mail an ${email}` : ''}.
        </li>
      </ul>

      <h2>Rücksendung</h2>
      <p>
        {/* Wortlaut aus Abschnitt 7 der eingebauten Widerrufsseite, deshalb nur mit ihr (wie auf Reklamation und Mängel). */}
        {eingebaut &&
          `Bitte legen Sie einer Rücksendung Ihre Vorgangsnummer bei, damit wir sie zuordnen können. Eine vorherige Ankündigung${
            telefon || email ? ' per Telefon oder E-Mail' : ''
          } hilft uns, ist aber keine Voraussetzung für Ihren Widerruf. `}
        Ist etwas mangelhaft, gelten die gesetzlichen Rechte; mehr dazu unter{' '}
        <Link href={kundenservicePfad('reklamation-und-maengel')}>Reklamation und Mängel</Link>.
      </p>
      {folgen && (
        <RechtsAuszug
          titel="Folgen des Widerrufs bei Käufen im Shop"
          aus="der Widerrufsbelehrung für Käufe im Shop"
          abschnitte={[{ ...folgen, ebene: 2 }]}
          quelle={{ href: '/rechtliches/widerruf#belehrung-waren', label: 'Widerruf und Rückgabe' }}
          kennung="folgen"
        />
      )}

      {eingebaut && (
        <>
          <h2>Eingesandte Originalschlüssel</h2>
          <p>
            Für Schlüssel nach Vorlage genügen in der Regel Fotos. Brauchen wir das Original, fordern wir es ausdrücklich
            an und nennen Ihnen Versandadresse und Umfang. Wählen Sie dann bitte einen nachverfolgbaren, möglichst
            versicherten Versand. Original und neuen Schlüssel senden wir Ihnen auf Wunsch getrennt zurück; die Versandart
            stimmen wir vorher mit Ihnen ab.
          </p>
        </>
      )}
    </KundenserviceRahmen>
  );
}
