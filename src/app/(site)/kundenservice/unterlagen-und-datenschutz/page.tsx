import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { VerarbeitungsAuszug } from '@/components/kundenservice/rechts-auszug';
import { getRubriken, getSettings } from '@/lib/data';
import { datenschutzAuszug } from '@/lib/kundenservice/rechtsauszug';
import { kundenservicePfad, kundenserviceSeite } from '@/lib/kundenservice/seiten';
import { RUBRIK_UPLOADS, sortiereRubriken } from '@/lib/rubriken';

const SEITE = kundenserviceSeite('unterlagen-und-datenschutz');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/unterlagen-und-datenschutz' },
};

/** Unterlagen in Worten, in der Reihenfolge von RUBRIK_UPLOADS. */
const UNTERLAGE: Record<(typeof RUBRIK_UPLOADS)[number], string> = {
  schluesselfoto: 'Fotos Ihres Schlüssels',
  fahrzeugschein: 'Fahrzeugschein (Zulassungsbescheinigung Teil I)',
  grundriss: 'Grundriss',
  dokument: 'Nachweis als Foto oder PDF, etwa Kaufbeleg oder Versicherungsbescheinigung',
  objektfoto: 'Fotos des Objekts',
  sicherungskarte: 'Foto der Sicherungskarte',
  vollmacht: 'Vollmacht',
};

function tage(anzahl: number): string {
  return anzahl === 1 ? '1 Tag' : `${anzahl} Tage`;
}

export default async function UnterlagenUndDatenschutzPage() {
  const [settings, rubriken] = await Promise.all([getSettings(), getRubriken()]);
  const sichtbar = sortiereRubriken(rubriken.filter((rubrik) => rubrik.status === 'live'));
  const unterlagen = RUBRIK_UPLOADS.map((kategorie) => ({
    kategorie,
    wege: sichtbar.filter((rubrik) => rubrik.pflichtUploads.includes(kategorie)),
  })).filter((eintrag) => eintrag.wege.length > 0);
  const auszug = datenschutzAuszug(settings, ['vorgaenge', 'dateien']);
  const fristen = settings.retentionDays;

  return (
    <KundenserviceRahmen
      slug={SEITE.slug}
      settings={settings}
      lead="Welche Fotos und Unterlagen wir für Ihren Auftrag brauchen, wer sie sieht und wann sie gelöscht werden."
    >
      <h2>Welche Unterlagen die Wege verlangen</h2>
      <p>
        Unterlagen brauchen wir für die Prüfung und Ausführung Ihres Auftrags, Fahrzeugschein und Sicherungskarte
        zusätzlich als Nachweis, dass Sie berechtigt sind. Diese Wege verlangen beim Absenden bestimmte Dateien:
      </p>
      {/* Bis zu neun Wege je Unterlage: die Unterlage als eigene Zeile, die Wege als normale statt fette Verweise,
          sonst stand am Telefon eine Wand aus fetten Links (A-177). */}
      <ul className="[&_a]:font-normal">
        {unterlagen.map(({ kategorie, wege }) => (
          <li key={kategorie}>
            <strong className="block">{UNTERLAGE[kategorie]}:</strong>{' '}
            {wege.map((weg, index) => (
              <span key={weg.id}>
                {index > 0 && ', '}
                <Link href={weg.ziel}>{weg.name}</Link>
              </span>
            ))}
          </li>
        ))}
      </ul>
      <p>
        {/* Nachweise, die nicht aus den Pflichtuploads der Rubriken kommen (wege/nachweis.ts, Einsendeformular). */}
        Je nach Angabe kommen Nachweise dazu: ein Foto der Sicherungskarte bei{' '}
        <Link href="/schluessel-nach-vorlage">Schlüssel nach Vorlage</Link>, wenn es zu Ihrem Schlüssel eine Karte gibt,
        und bei Schlüsseln mit geschütztem Profil über <Link href="/schluessel-nach-code">Schlüssel nach Code</Link> oder{' '}
        <Link href="/schluessel-einschicken">Schlüssel einschicken</Link>; bei eingeschickten Autoschlüsseln der
        Fahrzeugschein.
      </p>
      <p>
        Fotos des Schlüssels entfallen, wo das Formular es vorsieht, etwa wenn alle Schlüssel verloren sind. Welche Wege
        einen Berechtigungsnachweis verlangen, steht unter{' '}
        <Link href={kundenservicePfad('berechtigungsnachweis')}>Berechtigungsnachweis</Link>.
      </p>

      <h2>Gute Fotos sparen Rückfragen</h2>
      <p>
        Je besser die Fotos, desto sicherer können wir Schlüsselart und Machbarkeit bestimmen. Die Anleitungen zeigen
        Schritt für Schritt, worauf es ankommt:
      </p>
      <ul>
        <li>
          <Link href="/tutorials/schluessel-richtig-fotografieren">Schlüssel richtig fotografieren</Link>
        </li>
        <li>
          <Link href="/tutorials/autoschluessel-richtig-fotografieren">Autoschlüssel richtig fotografieren</Link>
        </li>
        <li>
          <Link href="/tutorials/schluessel-richtig-einschicken">Schlüssel richtig einschicken</Link>
        </li>
      </ul>

      <h2>Nachweis nachreichen</h2>
      <p>
        Fehlt uns zu Ihrem Vorgang noch ein Nachweis, laden Sie ihn auf Ihrer Vorgangsseite hoch. Sie öffnen die Seite
        über den persönlichen Link in unserer E-Mail. Ohne Nachweis fertigen wir keinen Schlüssel.
      </p>

      {auszug ? (
        <>
          <h2>Wann Dateien bei uns ankommen</h2>
          <p>
            Dateien werden schon beim Auswählen im Formular an uns übertragen. Senden Sie den Vorgang nicht ab, werden sie
            nach 24 Stunden automatisch gelöscht.
          </p>

          <h2>Wie lange wir Unterlagen aufbewahren</h2>
          <p>Ab dem Hochladen gelten diese Fristen. Danach werden die Dateien automatisch gelöscht.</p>
          <ul>
            <li>
              {/* Gleiche Frist für alle Nachweise der Berechtigung (server/kundendateien.ts, FRIST_JE_KATEGORIE). */}
              Fahrzeugschein und andere Nachweise der Berechtigung (Sicherungskarte, Vollmacht, Ersatznachweis,
              Typenschild): <span className="tabular-nums">{tage(fristen.vehicleRegistration)}</span>
            </li>
            <li>
              Schlüsselfotos: <span className="tabular-nums">{tage(fristen.keyPhotos)}</span>
            </li>
            <li>
              Grundrisse und Objektpläne: <span className="tabular-nums">{tage(fristen.floorPlans)}</span>
            </li>
            <li>
              Projektunterlagen und Objektfotos: <span className="tabular-nums">{tage(fristen.projectDocuments)}</span>
            </li>
          </ul>
          <p>
            Intern sehen die Dateien nur die dafür berechtigten Personen. Bestellungen, Termine und Anfragen selbst
            speichern wir für die Dauer der Bearbeitung; danach bewahren wir Geschäftsunterlagen nach den gesetzlichen
            Fristen auf. Anfragen, aus denen kein Auftrag entsteht, löschen wir, sobald sie nicht mehr benötigt werden und
            keine Aufbewahrungspflicht besteht.
          </p>

          <VerarbeitungsAuszug
            titel="Vorgänge sowie Fotos und Unterlagen"
            aus="der Datenschutzerklärung"
            eintraege={auszug}
            quelle={{ href: '/rechtliches/datenschutz#verarbeitung-dateien', label: 'Datenschutzerklärung' }}
            kennung="datenschutz"
          />
        </>
      ) : (
        <>
          <h2>Speicherung und Löschung</h2>
          <p>
            Wie lange wir Ihre Angaben und Dateien speichern und wann wir sie löschen, steht in der{' '}
            <Link href="/rechtliches/datenschutz">Datenschutzerklärung</Link>.
          </p>
        </>
      )}

      <h2>Ihre Rechte</h2>
      <p>
        Auskunft, Berichtigung, Löschung und Ihre weiteren Rechte, dazu die Kontaktdaten des Verantwortlichen, stehen in
        der <Link href="/rechtliches/datenschutz">Datenschutzerklärung</Link>.
      </p>
    </KundenserviceRahmen>
  );
}
