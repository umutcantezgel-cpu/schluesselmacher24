import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { RechtsAuszug } from '@/components/kundenservice/rechts-auszug';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { getRubriken, getSettings } from '@/lib/data';
import { NACHWEIS_ZITATE, ersatzKlassen, nachweisGruppen } from '@/lib/kundenservice/nachweise';
import { agbAuszug, datenschutzAuszug } from '@/lib/kundenservice/rechtsauszug';
import { kundenservicePfad, kundenserviceSeite } from '@/lib/kundenservice/seiten';
import { KARTEN_ANTWORTEN } from '@/lib/wege/nachweis';

const SEITE = kundenserviceSeite('berechtigungsnachweis');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/berechtigungsnachweis' },
};

/** Satz zur Gruppe in der Übersicht; die Wege selbst kommen aus den Rubrikdaten. */
const GRUPPEN_SATZ: Record<string, string> = {
  fahrzeugschein:
    'Sie laden den Fahrzeugschein mit der Anfrage hoch. Bei Rollern mit Versicherungskennzeichen tritt ein Ersatznachweis an seine Stelle. Für Termine für Autoschlüssel gilt zusätzlich: Zum Termin zeigen Sie uns Ihren Ausweis und den Fahrzeugschein.',
  ersatznachweis: 'An die Stelle des Fahrzeugscheins tritt einer der Ersatznachweise, die unten stehen.',
  sicherungskarte:
    'Für Nachschlüssel zu bestehenden Schließanlagen und für Schlüssel mit geschütztem Profil gehört ein Foto der Sicherungskarte zur Bestellung oder Anfrage.',
  keiner:
    'Für Bestellungen im Shop, neue Zylinder und neue Anlagen sowie für Anfragen laden Sie keinen Nachweis hoch. Für Arbeiten vor Ort gilt der Abschnitt weiter unten.',
};

/**
 * Überschrift der Gruppe auf dieser Seite. „Kein Nachweis nötig“ aus den Rubrikdaten passt nicht zum Service vor Ort,
 * der eine Bestätigung in der Anfrage und den Nachweis vor Ort verlangt; deshalb hier genauer.
 */
const GRUPPEN_TITEL: Record<string, string> = {
  keiner: 'Kein Nachweis beim Absenden',
};

export default async function BerechtigungsnachweisPage() {
  const [settings, rubriken] = await Promise.all([getSettings(), getRubriken()]);
  const gruppen = nachweisGruppen(rubriken);
  const ersatz = ersatzKlassen();
  const agb = agbAuszug(settings, ['berechtigung']);
  const dateien = datenschutzAuszug(settings, ['dateien']);

  return (
    <KundenserviceRahmen
      slug={SEITE.slug}
      settings={settings}
      lead="Wir fertigen Schlüssel und lernen Fahrzeugschlüssel nur für Berechtigte an. Hier steht, welchen Nachweis welcher Weg verlangt und wann Sie ihn erbringen."
    >
      <h2>Warum wir einen Nachweis verlangen</h2>
      <p>
        Ein Schlüssel öffnet ein Fahrzeug, eine Wohnung oder eine ganze Schließanlage. Deshalb prüfen wir vor der
        Anfertigung, ob Sie über das Fahrzeug oder Objekt verfügen dürfen. Das schützt Sie und uns. Ohne den geforderten
        Nachweis fertigen wir nicht.
        {/* Zurückstellen oder Ablehnen bei Zweifeln regelt nur AGB § 11 Abs. 2. */}
        {agb && ' Gibt es begründete Zweifel an der Berechtigung, können wir die Leistung zurückstellen oder ablehnen.'}
      </p>
      <SeitenMotiv seite={kundenservicePfad(SEITE.slug)} className="mt-8" />

      <h2>Welcher Weg welchen Nachweis verlangt</h2>
      {gruppen.map((gruppe) => (
        <section key={gruppe.nachweis} aria-labelledby={`nachweis-${gruppe.nachweis}`}>
          <h3 id={`nachweis-${gruppe.nachweis}`}>{GRUPPEN_TITEL[gruppe.nachweis] ?? gruppe.label}</h3>
          {GRUPPEN_SATZ[gruppe.nachweis] && <p>{GRUPPEN_SATZ[gruppe.nachweis]}</p>}
          <ul>
            {gruppe.wege.map((weg) => (
              <li key={weg.id}>
                <Link href={weg.href}>{weg.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <h2>Fahrzeugschlüssel: der Fahrzeugschein</h2>
      <p>
        Für Autos, Motorräder und zugelassene Roller verlangen wir die Zulassungsbescheinigung Teil I, also den
        Fahrzeugschein. Sie laden ihn mit der Anfrage hoch. Für Termine für Autoschlüssel gilt:{' '}
        {NACHWEIS_ZITATE.autoschluessel.satz}
      </p>

      <h2>Fahrzeuge ohne Fahrzeugschein: Ersatznachweise</h2>
      <p>
        Manche Fahrzeuge haben keinen Fahrzeugschein. Dann tritt einer dieser Nachweise an seine Stelle. Sie wählen im
        Formular, welchen Sie hochladen.
      </p>
      {ersatz.map((klasse) => (
        <section key={klasse.kennung} aria-labelledby={`ersatz-${klasse.kennung}`}>
          <h3 id={`ersatz-${klasse.kennung}`}>{klasse.bezeichnung}</h3>
          {klasse.wahl && (
            <p>
              Hat Ihr Fahrzeug einen Fahrzeugschein, laden Sie ihn hoch. Fährt es mit Versicherungskennzeichen, tritt
              einer dieser Nachweise an seine Stelle:
            </p>
          )}
          <ul>
            {klasse.nachweise.map((nachweis) => (
              <li key={nachweis.titel}>
                <strong>{nachweis.titel}:</strong> {nachweis.satz}
              </li>
            ))}
          </ul>
          {/* Wortlaut der Pflichtliste der Anfrage (components/fahrzeug-anfrage/pflicht.ts). */}
          {klasse.typenschild && (
            <p>
              Dazu kommt ein Foto des Typenschilds oder die Fahrzeug-Identifizierungsnummer. Hat Ihr Fahrzeug keines,
              sagen Sie es uns in der Anfrage.
            </p>
          )}
        </section>
      ))}

      <h2>Schließanlagen und geschützte Profile: die Sicherungskarte</h2>
      <p>
        Zu vielen Schließanlagen und zu Zylindern mit geschütztem Profil gehört eine Sicherungskarte. Auf ihr oder im Schließplan
        steht die Nummer, nach der Nachschlüssel gefertigt werden. {NACHWEIS_ZITATE.zylinder.satz} Bewahren Sie die Karte
        getrennt von den Schlüsseln auf.
      </p>
      <ul>
        <li>
          <strong>Schlüssel nach Code:</strong> Bei Codelinien mit geschütztem Profil laden Sie bei der Bestellung beide
          Seiten der Sicherungskarte hoch. Bei den übrigen Linien fragen wir, ob es eine Karte gibt. Wissen Sie es nicht,
          wählen Sie „Weiß ich nicht“. Wir prüfen das vor der Fertigung.
        </li>
        <li>
          <strong>Schlüssel nach Vorlage:</strong> Im Formular fragen wir, ob es zu Ihrem Schlüssel eine Sicherungskarte
          gibt. Ihre Antwort entscheidet, wie es weitergeht:
          <ul>
            {KARTEN_ANTWORTEN.map((antwort) => (
              <li key={antwort.wert}>
                „{antwort.titel}“: {antwort.satz}
              </li>
            ))}
          </ul>
        </li>
        <li>
          <strong>Schlüssel einschicken:</strong> {NACHWEIS_ZITATE.einschicken.satz}
        </li>
      </ul>
      <p>
        Wo die Nummer stehen kann, zeigt der Ratgeber{' '}
        <Link href="/ratgeber/schluesselcode-finden">Schlüsselcode finden</Link>.
      </p>

      <h2>Arbeiten vor Ort</h2>
      <p>
        {NACHWEIS_ZITATE.vorOrt.satz} Schon in der Anfrage für einen{' '}
        <Link href={NACHWEIS_ZITATE.vorOrt.href}>Service vor Ort</Link> bestätigen Sie, dass Sie berechtigt sind; ohne
        diese Bestätigung nehmen wir die Anfrage nicht an.
      </p>

      <h2>Was mit Ihren Nachweisen geschieht</h2>
      {dateien ? (
        <p>
          Intern sehen hochgeladene Dateien nur die dafür berechtigten Personen. Nach festen Fristen werden sie
          automatisch gelöscht. Die Fristen und alle Einzelheiten stehen unter{' '}
          <Link href={kundenservicePfad('unterlagen-und-datenschutz')}>Unterlagen und Datenschutz</Link>.
        </p>
      ) : (
        <p>
          Wie wir Nachweise speichern und wann wir sie löschen, steht in der{' '}
          <Link href="/rechtliches/datenschutz">Datenschutzerklärung</Link>.
        </p>
      )}

      {agb && (
        <RechtsAuszug
          titel="Nachweis der Berechtigung"
          aus="den Allgemeinen Geschäftsbedingungen"
          abschnitte={agb}
          quelle={{ href: '/rechtliches/agb#berechtigung', label: 'Allgemeine Geschäftsbedingungen' }}
          kennung="agb"
        />
      )}
      {!agb && (
        <p>
          Die verbindlichen Regeln stehen in den <Link href="/rechtliches/agb">Allgemeinen Geschäftsbedingungen</Link>.
        </p>
      )}
    </KundenserviceRahmen>
  );
}
