import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { RechtsAuszug } from '@/components/kundenservice/rechts-auszug';
import { partnerwegAktiv } from '@/lib/auftragsweg';
import { getSettings } from '@/lib/data';
import { formatCents } from '@/lib/format';
import { agbAuszug } from '@/lib/kundenservice/rechtsauszug';
import { kundenserviceSeite } from '@/lib/kundenservice/seiten';
import { WIDERRUF_ERKLAEREN_HREF } from '@/lib/navigation';
import { ZAHLUNG_OHNE_ONLINE, onlineZahlarten } from '@/lib/rechtliches/zahlarten';
import { versandpartnerSatz } from '@/lib/versand/versandpartner';

const SEITE = kundenserviceSeite('zahlung');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/zahlung' },
};

export default async function ZahlungPage() {
  const settings = await getSettings();
  const { booking } = settings;
  const zahlarten = onlineZahlarten();
  const online = zahlarten && zahlarten.length > 0 ? zahlarten : null;
  const auszug = agbAuszug(settings, ['preise', 'zahlung', 'anzahlung', 'vertragsschluss-termin']);
  const partner = partnerwegAktiv();

  return (
    <KundenserviceRahmen
      slug={SEITE.slug}
      settings={settings}
      lead="Wie Sie bei uns bezahlen, wann der Betrag fällig wird und wofür die Anzahlung bei Terminen für Autoschlüssel da ist."
    >
      <h2>Zahlungsarten</h2>
      {online ? (
        <>
          <p>
            Sie bezahlen online über den Zahlungsdienstleister Stripe. Nach dem Absenden leiten wir Sie auf eine
            Bezahlseite von Stripe weiter. Ihre Zahlungsdaten geben Sie dort ein, nicht bei uns. Zur Verfügung stehen:
          </p>
          <ul>
            {online.map((zahlart) => (
              <li key={zahlart}>{zahlart}</li>
            ))}
          </ul>
        </>
      ) : (
        <p>
          {ZAHLUNG_OHNE_ONLINE}. Bestellungen und Terminbuchungen nehmen wir vollständig auf; die
          Zahlungsinformationen erhalten Sie mit unserer Bestätigung.
        </p>
      )}

      <h2>Wann Sie bezahlen</h2>
      <p>Der Zeitpunkt hängt vom Weg ab, auf dem Ihr Auftrag entsteht:</p>
      <ul>
        <li>
          <strong>Shop:</strong>{' '}
          {/* Fälligkeit nach AGB § 7 Abs. 2, nur mit den eingebauten AGB; sonst nur der Ablauf der Kasse. */}
          {auszug
            ? online
              ? 'Bei Zahlung online ist der Betrag mit der Bestellung fällig.'
              : 'Bei Zahlung nach Rechnung ist der Betrag mit Zugang der Rechnung fällig.'
            : online
              ? 'Bei Zahlung online zahlen Sie mit der Bestellung.'
              : 'Die Zahlungsinformationen erhalten Sie mit unserer Bestätigung.'}
        </li>
        <li>
          <strong>Termin für Autoschlüssel:</strong>{' '}
          {online
            ? 'Bei der Buchung leisten Sie die Anzahlung, den Rest zahlen Sie beim Termin.'
            : 'Nach der Buchung erhalten Sie von uns die Angaben zur Anzahlung, den Rest zahlen Sie beim Termin.'}
          {partner && ' Vermitteln wir den Termin an einen Partnerbetrieb, zahlen Sie den Gesamtbetrag vorab.'}
        </li>
        <li>
          <strong>Schlüssel nach Vorlage und eingeschickte Schlüssel:</strong>{' '}
          {online
            ? 'Mit der Freigabe erhalten Sie einen persönlichen Zahlungslink.'
            : 'Nach der Freigabe erhalten Sie von uns die Angaben zur Zahlung.'}{' '}
          Erst mit Ihrer Zahlung erteilen Sie den Auftrag.
        </li>
        {auszug && (
          <li>
            <strong>Anfragen und Projekte:</strong> Es gelten die Zahlungsbedingungen, die im Angebot stehen.
          </li>
        )}
      </ul>
      {!auszug && (
        <p>
          Wann der Betrag fällig wird, regeln die <Link href="/rechtliches/agb">Allgemeinen Geschäftsbedingungen</Link>.
        </p>
      )}

      <h2>Endpreise und Versandkosten</h2>
      <p>
        Alle Preise sind Endpreise einschließlich der gesetzlichen Umsatzsteuer von derzeit 19 %. Bei Lieferungen kommen
        Versandkosten hinzu. Sie richten sich nach der gewählten Versandart und stehen im Warenkorb sowie auf der Seite{' '}
        <Link href="/rechtliches/versand-und-zahlung">Zahlung und Versand</Link>. {versandpartnerSatz(settings.shipping)}
      </p>

      <h2>Die Anzahlung bei Terminen für Autoschlüssel</h2>
      <p>
        Bei Terminen für Autoschlüssel erheben wir eine Anzahlung. Sie beträgt in der Regel{' '}
        <strong className="tabular-nums">{formatCents(booking.depositCents)}</strong> und liegt je nach Fahrzeug und
        Leistung zwischen <span className="tabular-nums">{formatCents(booking.depositMinCents)}</span> und{' '}
        <span className="tabular-nums">{formatCents(booking.depositMaxCents)}</span>. Die Höhe sehen Sie, bevor Sie
        buchen.
      </p>
      <p>
        Der Grund: Für viele Fahrzeuge muss fahrzeugspezifisches Material im Voraus beschafft werden. Die Anzahlung
        sichert diese Beschaffung und den reservierten Termin ab. Sie wird vollständig mit dem Endpreis verrechnet; Sie
        zahlen also nichts zusätzlich.
      </p>
      <p>
        Der früheste Termin liegt in der Regel etwa <span className="tabular-nums">{booking.leadTimeDays} Tage</span> in
        der Zukunft, damit Beschaffung und Vorbereitung sicher abgeschlossen sind.
      </p>
      <p>
        Was bei Absage, Verschiebung oder Nichterscheinen mit der Anzahlung geschieht, richtet sich nach der
        individuellen Vereinbarung mit Ihnen. Ihr gesetzliches Widerrufsrecht bleibt davon unberührt. Den Widerruf
        erklären Sie auch online mit dem Formular <Link href={WIDERRUF_ERKLAEREN_HREF}>Vertrag widerrufen</Link>.
      </p>

      {auszug && (
        <>
          <h2>Wenn der Preis erst nach einer Prüfung feststeht</h2>
          <p>
            Einen Autoschlüssel fragen Sie zuerst kostenlos an, noch ohne Preis und ohne Zahlung. Den verbindlichen Preis
            nennen wir Ihnen nach der Prüfung per E-Mail, bevor Sie einen Termin buchen.
          </p>

          <RechtsAuszug
            titel="Preise, Zahlung und Anzahlung"
            aus="den Allgemeinen Geschäftsbedingungen"
            abschnitte={auszug}
            quelle={{ href: '/rechtliches/agb#preise', label: 'Allgemeine Geschäftsbedingungen' }}
            kennung="agb"
          />
        </>
      )}
    </KundenserviceRahmen>
  );
}
