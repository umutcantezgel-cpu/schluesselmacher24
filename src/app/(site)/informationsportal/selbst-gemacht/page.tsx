import type { Metadata } from 'next';
import Link from 'next/link';

import { PortalRahmen } from '@/components/portal/rahmen';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { getSettings } from '@/lib/data';
import { portalBereich } from '@/lib/portal/seiten';

const BEREICH = portalBereich('selbst-gemacht');

export const metadata: Metadata = {
  title: BEREICH.titel,
  description: BEREICH.beschreibung,
  alternates: { canonical: '/informationsportal/selbst-gemacht' },
};

/*
 * Selbst gemacht (M1-T03): Handgriffe, die Kundinnen und Kunden ohne Fachkraft erledigen können, mit Werkzeug,
 * Schritten und Grenzen. Maße und Abläufe stimmen mit den Anleitungen und Ratgebern überein (profilzylinder-messen,
 * zylinder-richtig-ausmessen, schluessel-richtig-fotografieren, schluessel-richtig-einschicken, schluesselcode-finden).
 */
export default async function SelbstGemachtPage() {
  const settings = await getSettings();

  return (
    <PortalRahmen
      id={BEREICH.id}
      settings={settings}
      lead="Viele Handgriffe rund um Schlüssel und Schloss erledigen Sie selbst. Hier steht, was ohne Fachkraft geht, was Sie dafür brauchen und wann Sie besser uns beauftragen."
    >
      <nav aria-labelledby="selbst-inhalt">
        <h2 id="selbst-inhalt">Auf dieser Seite</h2>
        <ul>
          <li>
            <a href="#zylinder-messen">Profilzylinder messen</a>
          </li>
          <li>
            <a href="#zylinder-wechseln">Profilzylinder wechseln</a>
          </li>
          <li>
            <a href="#schluessel-fotografieren">Schlüssel fotografieren und einschicken</a>
          </li>
          <li>
            <a href="#code-finden">Schlüsselcode finden</a>
          </li>
          <li>
            <a href="#zylinder-pflegen">Zylinder pflegen</a>
          </li>
          <li>
            <a href="#batterie-wechseln">Batterie im Funkschlüssel wechseln</a>
          </li>
          <li>
            <a href="#fachkraft">Wann eine Fachkraft nötig ist</a>
          </li>
        </ul>
      </nav>

      <h2 id="zylinder-messen" className="scroll-mt-28">
        Profilzylinder messen
      </h2>
      <p>
        Für einen neuen Zylinder brauchen Sie zwei Längen. Beide messen Sie ab der Mitte der Stulpschraube, also der
        Schraube in der schmalen Stirnseite der Tür, die den Zylinder hält. Maß A reicht bis zum Ende des Zylinders auf
        der Außenseite, Maß B bis zum Ende auf der Innenseite. Ein Halbzylinder hat nur Maß A.
      </p>
      <h3>Das brauchen Sie</h3>
      <ul>
        <li>Zollstock oder Lineal mit Millimeterteilung</li>
        <li>Zettel und Stift, für jede Tür eine eigene Zeile</li>
      </ul>
      <h3>So gehen Sie vor</h3>
      <ol>
        <li>Öffnen Sie die Tür, damit Sie an die Stirnseite kommen.</li>
        <li>Messen Sie von der Mitte der Stulpschraube bis zum Ende des Zylinders außen. Das ist Maß A.</li>
        <li>Messen Sie genauso nach innen. Das ist Maß B.</li>
        <li>
          Liegt ein Wert zwischen zwei lieferbaren Längen, nehmen Sie die nächste längere. Beim BKS PZ88 sind das 27,
          31 und 35 Millimeter und danach jeweils 5 Millimeter mehr.
        </li>
        <li>Messen Sie jede Tür einzeln. Türen in einem Gebäude haben oft verschiedene Maße.</li>
      </ol>
      <p>
        Außen sollte der Zylinder höchstens 3 Millimeter über den Beschlag hinausstehen. Steht er weiter vor, braucht
        die Tür einen Schutzbeschlag. Ausführlich mit Bildern:{' '}
        <Link href="/tutorials/profilzylinder-messen">Anleitung Profilzylinder messen</Link> und{' '}
        <Link href="/ratgeber/zylinder-richtig-ausmessen">Ratgeber Zylinder richtig ausmessen</Link>.
      </p>

      <h2 id="zylinder-wechseln" className="scroll-mt-28">
        Profilzylinder wechseln
      </h2>
      <p>
        Ein Profilzylinder sitzt im Einsteckschloss und wird von der Stulpschraube gehalten. Zum Wechseln brauchen Sie
        kein Spezialwerkzeug, nur einen passenden Schraubendreher und einen Schlüssel für den alten Zylinder.
      </p>
      <h3>Das brauchen Sie</h3>
      <ul>
        <li>Schraubendreher, der genau in die Stulpschraube passt</li>
        <li>einen Schlüssel des alten Zylinders</li>
        <li>den neuen Zylinder mit den gemessenen Maßen A und B</li>
      </ul>
      <h3>So gehen Sie vor</h3>
      <ol>
        <li>Öffnen Sie die Tür und lassen Sie sie während der ganzen Arbeit offen. So sperren Sie sich nicht aus.</li>
        <li>Drehen Sie die Stulpschraube in der Stirnseite der Tür ganz heraus.</li>
        <li>
          Stecken Sie den Schlüssel in den alten Zylinder und drehen Sie ihn ein kleines Stück, bis der Schließbart nicht
          mehr übersteht. Dann lässt sich der Zylinder am Schlüssel herausziehen. Klemmt er, bewegen Sie den Schlüssel
          leicht hin und her.
        </li>
        <li>
          Bringen Sie den Schließbart des neuen Zylinders mit seinem Schlüssel in dieselbe Stellung. Schieben Sie ihn so
          ein, dass Maß A nach außen zeigt.
        </li>
        <li>Drehen Sie die Stulpschraube wieder ein und ziehen Sie sie fest, ohne Gewalt.</li>
        <li>
          Prüfen Sie bei offener Tür: Schlüssel von beiden Seiten drehen, Riegel und Falle müssen ganz aus- und
          einfahren. Erst dann schließen Sie die Tür.
        </li>
      </ol>
      <h3>Bevor Sie anfangen</h3>
      <ul>
        <li>
          Gehört die Tür zu einer Schließanlage, etwa im Mehrfamilienhaus oder im Betrieb, muss der neue Zylinder zur
          Anlage passen. Sprechen Sie vorher mit der Hausverwaltung oder mit der Stelle, die die Anlage verwaltet.
        </li>
        <li>In einer Mietwohnung klären Sie den Tausch vorher mit der Vermieterin oder dem Vermieter.</li>
        <li>
          An Türen mit Panikschloss und an Feuerschutztüren passt nicht jeder Zylinder. Welche Zylinder geeignet sind,
          steht in den Unterlagen des Schloss- oder Türherstellers. Im Zweifel beraten wir Sie unter{' '}
          <Link href="/tuer-und-schliesstechnik/panik-und-fluchttuertechnik">Panik- und Fluchttürtechnik</Link>.
        </li>
      </ul>
      <p>
        Neue Zylinder mit gleichen Schlüsseln für mehrere Türen stellen Sie unter{' '}
        <Link href="/gleichschliessende-zylinder">Gleichschließende Zylinder</Link> zusammen.
      </p>

      <h2 id="schluessel-fotografieren" className="scroll-mt-28">
        Schlüssel fotografieren und einschicken
      </h2>
      <p>
        Für Schlüssel nach Vorlage brauchen wir drei Fotos: Vorderseite, Rückseite und die Spitze von vorne. Legen Sie
        den Schlüssel auf einen hellen, einfarbigen Untergrund und fotografieren Sie ohne Blitz. Zahlen und Buchstaben
        auf Kopf, Bart oder Schaft müssen lesbar sein. Gibt es eine Sicherungskarte, fotografieren Sie auch die Karte.
      </p>
      <p>
        Reichen Fotos nicht aus, schicken Sie den Schlüssel ein. Sie melden die Einsendung an, legen den Begleitschein
        bei, verpacken den Schlüssel gepolstert und wählen einen Versand mit Sendungsverfolgung. Ihr Original kommt mit
        den Kopien zurück.
      </p>
      <ul>
        <li>
          <Link href="/tutorials/schluessel-richtig-fotografieren">Anleitung Schlüssel richtig fotografieren</Link>
        </li>
        <li>
          <Link href="/tutorials/autoschluessel-richtig-fotografieren">Anleitung Autoschlüssel richtig fotografieren</Link>
        </li>
        <li>
          <Link href="/tutorials/schluessel-richtig-einschicken">Anleitung Schlüssel richtig einschicken</Link>
        </li>
      </ul>

      <h2 id="code-finden" className="scroll-mt-28">
        Schlüsselcode finden
      </h2>
      <p>
        Viele Schlüssel tragen eine Nummer, nach der wir sie ohne Vorlage fertigen können. Sie steht meist auf dem
        Schlüsselkopf oder dem Schaft, bei Möbel-, Spind- und Briefkastenschlössern oft auch am Schloss selbst. Bei
        Schließanlagen steht die Nummer auf der Sicherungskarte oder im Schließplan. Finden Sie keinen Code, fertigen wir
        nach Vorlage.
      </p>
      <p>
        Mehr dazu: <Link href="/ratgeber/schluesselcode-finden">Ratgeber Schlüsselcode finden</Link>,{' '}
        <Link href="/schluessel-nach-code">Schlüssel nach Code</Link> und{' '}
        <Link href="/schluessel-nach-vorlage">Schlüssel nach Vorlage</Link>.
      </p>

      <h2 id="zylinder-pflegen" className="scroll-mt-28">
        Zylinder pflegen
      </h2>
      <p>
        Geht ein Schlüssel schwer, liegt das oft an Schmutz im Zylinder. Viele Hersteller bieten dafür ein eigenes
        Pflegemittel an. Welches Mittel für Ihren Zylinder geeignet ist, steht in der Pflegeanleitung des Herstellers.
        Öl und Fett eignen sich meist nicht, weil Staub daran haften bleibt.
      </p>
      <p>
        Bleibt der Schlüssel schwergängig, kann auch der Schlüssel selbst abgenutzt oder verbogen sein. Eine Kopie würde
        diesen Fehler übernehmen. Gibt es einen Schlüsselcode, ist eine Anfertigung nach Code die bessere Wahl.
      </p>
      <SeitenMotiv seite={BEREICH.href} className="mt-8" />

      <h2 id="batterie-wechseln" className="scroll-mt-28">
        Batterie im Funkschlüssel wechseln
      </h2>
      <p>
        Bei vielen Funkschlüsseln für Autos lässt sich die Knopfzelle selbst tauschen. Welche Batterie passt und wie sich
        das Gehäuse öffnen lässt, steht in der Betriebsanleitung Ihres Fahrzeugs. Reagiert das Fahrzeug nach dem Tausch
        nicht auf die Tasten, muss die Fernbedienung bei manchen Fahrzeugen neu angelernt werden.
      </p>
      <p>
        Ist das Gehäuse gebrochen oder sind die Tasten abgenutzt, bauen wir die Technik in ein neues Gehäuse um:{' '}
        <Link href="/autoschluessel/gehaeuse">Gehäuse für Autoschlüssel</Link>.
      </p>

      <h2 id="fachkraft" className="scroll-mt-28">
        Wann eine Fachkraft nötig ist
      </h2>
      <ul>
        <li>
          <strong>Schlüssel mit Sicherungskarte und Schließanlagen:</strong> Nachschlüssel gibt es nur gegen Nachweis.
          Was wir wann brauchen, steht unter{' '}
          <Link href="/kundenservice/berechtigungsnachweis">Berechtigungsnachweis</Link>.
        </li>
        <li>
          <strong>Autoschlüssel mit Transponder oder Funk:</strong> Der neue Schlüssel muss am Fahrzeug angelernt
          werden. Den Unterschied erklärt der Ratgeber{' '}
          <Link href="/ratgeber/unterschied-kopie-und-programmierung">Kopie oder Programmierung</Link>.
        </li>
        <li>
          <strong>Fluchttüren und Feuerschutztüren:</strong> Schloss, Beschlag und Zylinder müssen zur Tür und ihrer
          Zulassung passen. Änderungen klären wir vorher mit Ihnen:{' '}
          <Link href="/tuer-und-schliesstechnik/panik-und-fluchttuertechnik">Panik- und Fluchttürtechnik</Link>.
        </li>
        <li>
          <strong>Elektronische Zutrittslösungen:</strong> Einrichtung, Berechtigungen und Programmierung übernehmen
          wir: <Link href="/elektronische-zutrittsloesungen">Elektronische Zutrittslösungen</Link>.
        </li>
      </ul>
    </PortalRahmen>
  );
}
