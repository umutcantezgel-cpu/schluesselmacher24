import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { RechtsAuszug } from '@/components/kundenservice/rechts-auszug';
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
    'Sie laden den Fahrzeugschein mit der Anfrage hoch. Kommen Sie zu einem Termin in die Werkstatt, zeigen Sie uns dort Ihren Ausweis und den Fahrzeugschein.',
  ersatznachweis: 'Statt des Fahrzeugscheins genügt einer der Ersatznachweise, die unten stehen.',
  sicherungskarte: 'Bei Schließanlagen und geschützten Profilen gehört ein Foto der Sicherungskarte zur Bestellung oder Anfrage.',
  keiner: 'Für die Bestellung oder Anfrage brauchen Sie keinen Nachweis. Für Arbeiten vor Ort gilt der Abschnitt weiter unten.',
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
        Anfertigung, ob Sie über das Fahrzeug oder Objekt verfügen dürfen. Das schützt Sie und uns. Fehlt ein geforderter
        Nachweis oder gibt es begründete Zweifel an der Berechtigung, können wir die Leistung zurückstellen oder ablehnen.
      </p>

      <h2>Welcher Weg welchen Nachweis verlangt</h2>
      {gruppen.map((gruppe) => (
        <section key={gruppe.nachweis} aria-labelledby={`nachweis-${gruppe.nachweis}`}>
          <h3 id={`nachweis-${gruppe.nachweis}`}>{gruppe.label}</h3>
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

      <h2>Fahrzeugschlüssel: Fahrzeugschein und Ausweis</h2>
      <p>
        Für Autos, Motorräder und zugelassene Roller verlangen wir die Zulassungsbescheinigung Teil I, also den
        Fahrzeugschein. Sie laden ihn mit der Anfrage hoch. {NACHWEIS_ZITATE.autoschluessel.satz}
      </p>

      <h2>Fahrzeuge ohne Fahrzeugschein: Ersatznachweise</h2>
      <p>
        Manche Fahrzeuge haben keinen Fahrzeugschein. Dann genügt einer dieser Nachweise. Sie wählen im Formular, welchen
        Sie hochladen.
      </p>
      {ersatz.map((klasse) => (
        <section key={klasse.kennung} aria-labelledby={`ersatz-${klasse.kennung}`}>
          <h3 id={`ersatz-${klasse.kennung}`}>{klasse.bezeichnung}</h3>
          {klasse.wahl && (
            <p>
              Hat Ihr Fahrzeug einen Fahrzeugschein, laden Sie ihn hoch. Fährt es mit Versicherungskennzeichen, genügt
              einer dieser Nachweise:
            </p>
          )}
          <ul>
            {klasse.nachweise.map((nachweis) => (
              <li key={nachweis.titel}>
                <strong>{nachweis.titel}:</strong> {nachweis.satz}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <h2>Schließanlagen und geschützte Profile: die Sicherungskarte</h2>
      <p>
        Zu Schließanlagen und Zylindern mit geschütztem Profil gehört eine Sicherungskarte. Auf ihr oder im Schließplan
        steht die Nummer, nach der Nachschlüssel gefertigt werden. {NACHWEIS_ZITATE.zylinder.satz} Bewahren Sie die Karte
        getrennt von den Schlüsseln auf.
      </p>
      <ul>
        <li>
          <strong>Schlüssel nach Code:</strong> Bei Codelinien mit geschütztem Profil laden Sie bei der Bestellung ein Foto
          der Sicherungskarte hoch.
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
        <Link href="/ratgeber/schluesselcode-finden">Wo finde ich den Schlüsselcode?</Link>.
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
