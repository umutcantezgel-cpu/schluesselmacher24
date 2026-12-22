import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { RechtsAuszug } from '@/components/kundenservice/rechts-auszug';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { ablaufText } from '@/components/rubrik/rubrik-ablauf';
import { getRubriken, getSettings } from '@/lib/data';
import { formatCents } from '@/lib/format';
import { ablaufWerte, versandklassenText } from '@/lib/kundenservice/ablauf';
import { agbAuszug } from '@/lib/kundenservice/rechtsauszug';
import { kundenservicePfad, kundenserviceSeite } from '@/lib/kundenservice/seiten';
import { standort } from '@/lib/rechtliches/firma';
import { variantenAus } from '@/lib/versand/varianten';
import { versandpartnerSatz } from '@/lib/versand/versandpartner';

const SEITE = kundenserviceSeite('bestellung-und-lieferung');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/bestellung-und-lieferung' },
};

function kosten(cents: number): string {
  return cents === 0 ? 'kostenfrei' : formatCents(cents);
}

export default async function BestellungUndLieferungPage() {
  const [settings, rubriken] = await Promise.all([getSettings(), getRubriken()]);
  const shop = rubriken.find((rubrik) => rubrik.id === 'onlineshop' && rubrik.status === 'live');
  const werte = ablaufWerte(settings);
  const werkstatt = standort(settings.company);
  const einsendung = variantenAus(settings.sendIn).filter((variante) => variante.aktiv);
  const auszug = agbAuszug(settings, ['vertragsschluss-shop', 'lieferung', 'anfertigung']);

  return (
    <KundenserviceRahmen
      slug={SEITE.slug}
      settings={settings}
      lead="Bei uns kaufen Sie im Shop, buchen einen Termin für Ihren Autoschlüssel oder stellen eine Anfrage. Hier steht, wie jeder Weg abläuft und wie Ihre Ware zu Ihnen kommt."
    >
      <h2>Drei Wege zu Ihrem Auftrag</h2>
      <p>
        Welcher Weg passt, hängt davon ab, ob wir den Preis vorab nennen können. Steht er fest, bestellen Sie direkt.
        Hängt er von Ihrem Fahrzeug oder Objekt ab, prüfen wir zuerst.
      </p>
      <SeitenMotiv seite={kundenservicePfad(SEITE.slug)} className="mt-8" />
      <ul>
        <li>
          <strong>Shop:</strong> Schlüssel nach Code, gleichschließende Zylinder und weitere Artikel mit festem Preis
          legen Sie in den Warenkorb und bestellen in der Kasse. Zum <Link href="/shop">Shop</Link>.
        </li>
        <li>
          <strong>Termin:</strong> Für Autoschlüssel fragen Sie zuerst kostenlos an. Nach der Prüfung nennen wir den
          verbindlichen Preis und schicken einen Link zur Terminbuchung mit Anzahlung. Zu den{' '}
          <Link href="/autoschluessel">Autoschlüsseln</Link>.
        </li>
        <li>
          <strong>Anfrage:</strong> Schlüssel nach Vorlage, Schließanlagen, elektronische Zutrittslösungen,
          Sicherheitstechnik und alles andere fragen Sie unverbindlich an.{' '}
          {/* „Angebot in Textform“ steht nur in AGB § 5 Abs. 2; sonst der Wortlaut des Abschlusses der Anfragewege. */}
          {auszug ? 'Sie erhalten ein Angebot in Textform.' : 'Wir prüfen Ihre Angaben und melden uns mit Preis.'} Alle
          Wege mit ihren Unterlagen stehen unter{' '}
          <Link href={kundenservicePfad('formulare-und-anfragen')}>Formulare und Anfragewege</Link>.
        </li>
      </ul>

      {shop && (
        <>
          <h2>So bestellen Sie im Shop</h2>
          <ol>
            {shop.ablauf.map((schritt) => (
              <li key={schritt.titel}>
                <strong>{schritt.titel}:</strong> {ablaufText(schritt.text, werte)}
              </li>
            ))}
          </ol>
        </>
      )}
      {auszug && (
        <>
          <p>
            Vor dem Absenden sehen Sie alle Angaben in einer Übersicht und können Eingabefehler dort und im Warenkorb
            berichtigen. Verbindlich bestellen Sie erst mit dem Klick auf „Zahlungspflichtig bestellen“. Danach
            bestätigen wir den Eingang per E-Mail; das ist noch keine Annahme. Angenommen ist Ihre Bestellung mit unserer
            Auftragsbestätigung per E-Mail oder sobald wir die Ware versenden oder zur Abholung bereitstellen.
          </p>

          <h2>Anfertigung nach Ihren Angaben</h2>
          <p>
            Schlüssel nach Code, Schlüssel nach Vorlage und gleichschließende Zylinder fertigen wir eigens nach Ihren
            Angaben: Code, Vorlage, Maße, Funktionen und Schlüsselanzahl. Prüfen Sie diese Angaben deshalb vor dem
            Absenden. Wo der Code steht, erklärt der Ratgeber{' '}
            <Link href="/ratgeber/schluesselcode-finden">Schlüsselcode finden</Link>, wie Sie einen Zylinder
            messen, steht unter <Link href="/ratgeber/zylinder-richtig-ausmessen">Zylinder richtig ausmessen</Link>.
          </p>
        </>
      )}

      <h2>Versandarten und Kosten</h2>
      <p>
        {versandpartnerSatz(settings.shipping)} Die Versandart wählen Sie im Warenkorb. Zur Wahl stehen nur
        Versandarten, die zu allen Artikeln im Warenkorb passen.
      </p>
      <ul>
        {settings.shipping.map((option) => (
          <li key={option.id}>
            <strong>
              {option.label}, <span className="tabular-nums">{kosten(option.priceCents)}</span>:
            </strong>{' '}
            {option.description} Sendungsverfolgung: {option.tracked ? 'ja' : 'nein'}
            {option.insured ? ', versichert' : ''}. Passt für {versandklassenText(option)}.
            {option.deliveryTime?.trim() ? ` Lieferzeit: ${option.deliveryTime.trim()}.` : ''}
          </li>
        ))}
      </ul>
      <p>
        Alle Preise sind Endpreise einschließlich der gesetzlichen Umsatzsteuer. Die Versandkosten weist der Warenkorb
        gesondert aus. Zusammengefasst steht alles auf der Seite{' '}
        <Link href="/rechtliches/versand-und-zahlung">Zahlung und Versand</Link>.
      </p>

      {auszug && (
        <>
          <h2>Liefergebiet und Lieferzeit</h2>
          <p>
            Wir liefern ausschließlich an Lieferanschriften in Deutschland. Ist bei einem Artikel eine Lieferzeit
            angegeben, gilt diese. Sie beginnt mit dem Vertragsschluss, bei Zahlung online mit dem Eingang der Zahlung.
          </p>

          <h2>Abholung</h2>
          <p>
            Wählen Sie die Abholung, benachrichtigen wir Sie, sobald Ihre Bestellung bereitliegt. Sie holen sie dann{' '}
            {werkstatt
              ? `in unserer Werkstatt ab: ${werkstatt.street}, ${werkstatt.postalCode} ${werkstatt.city}.`
              : 'an unserem Geschäftssitz ab.'}
          </p>
        </>
      )}

      {einsendung.length > 0 && (
        <>
          <h2>Wenn Sie uns einen Schlüssel schicken</h2>
          <p>
            Manchmal kommt Ihr Schlüssel zu uns in die Werkstatt: wenn Sie ihn über „Schlüssel einschicken“ kopieren
            lassen, für ein neues Gehäuse oder wenn wir bei Schlüssel nach Vorlage das Original ausdrücklich anfordern.
            Solange wir eine Anfrage prüfen, senden Sie bitte nichts unaufgefordert ein. Für die Einsendung empfehlen wir
            diese Versandarten:
          </p>
          <ul>
            {einsendung.map((variante) => (
              <li key={variante.kennung}>
                <strong>{variante.bezeichnung}:</strong> {variante.einsatz}
              </li>
            ))}
          </ul>
          <p>
            Den Begleitschein, die Anschrift und alle Schritte finden Sie unter{' '}
            <Link href="/schluessel-einschicken">Schlüssel einschicken</Link>.
          </p>
        </>
      )}

      {auszug && (
        <RechtsAuszug
          titel="Vertragsschluss, Lieferung und Anfertigung"
          aus="den Allgemeinen Geschäftsbedingungen"
          abschnitte={auszug}
          quelle={{ href: '/rechtliches/agb', label: 'Allgemeine Geschäftsbedingungen' }}
          kennung="agb"
        />
      )}
    </KundenserviceRahmen>
  );
}
