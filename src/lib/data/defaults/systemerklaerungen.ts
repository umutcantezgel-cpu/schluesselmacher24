import type { Erklaertexte } from '../systemerklaerungen';

/*
 * Startwert und Rückfall der Erklärtexte (FA-INHALT-06): die Texte der fünf Schließsysteme auf
 * /schliessanlagen und der elf Bausteine auf /elektronische-zutrittsloesungen, wortgleich aus dem
 * Bestand der Seiten übernommen (bis 28.11.2026 in `LOCK_SYSTEMS` und `BLOCKS`). Kürzel, Zeichnungen,
 * Symbole und Reihenfolge stehen weiter dort.
 *
 * Wortgleich mit content/systemerklaerungen.json (Test in src/lib/data/systemerklaerungen.test.ts).
 */
export function systemerklaerungen(): Erklaertexte {
  return {
    schliesssysteme: [
      {
        id: 'gleichschliessung',
        label: 'Gleichschließung',
        explanation:
          'Alle Zylinder haben dieselbe Schließung. Ein Schlüssel sperrt jede Tür, die dazugehört. '
          + 'Es gibt keinen Schlüssel mit mehr Rechten und keinen Unterschied zwischen Personen. Wer '
          + 'den Schlüssel hat, kommt überall hinein.',
        suitableFor:
          'Einfamilienhaus, Wohnung mit Keller und Garage, kleine Einheiten mit wenigen Türen und '
          + 'nur einer Nutzergruppe.',
        opensWhat: 'Jeder Schlüssel öffnet jede Tür der Anlage.',
        typicalFor: 'Haus, Wohnung, Garage, Gartenhaus',
        expandable: 'Begrenzt. Weitere Zylinder mit derselben Schließung sind möglich.',
        info: {
          title: 'Gleichschließung',
          body:
            'Gleichschließend heißt, dass alle Zylinder dieselbe Schließung haben. Das ist die '
            + 'einfachste Form, ganz ohne Stufen im Schließplan. Sollen später einzelne Personen nur '
            + 'einzelne Türen öffnen, reicht eine Gleichschließung nicht mehr aus.',
        },
        bullets: [
          'Ein Schlüssel für alle Türen',
          'Alle Schlüssel haben dieselben Rechte',
          'Schnell geplant, wenige Angaben nötig',
        ],
      },
      {
        id: 'z',
        label: 'Zentralschlossanlage',
        explanation:
          'Bei einer Zentralschlossanlage, auch Zentralschließung genannt, öffnen mehrere verschiedene '
          + 'Einzelschlüssel dieselben gemeinsamen Türen. Im Mehrfamilienhaus hat jede Partei einen '
          + 'eigenen Schlüssel für die eigene Wohnung. Derselbe Schlüssel öffnet auch Hauseingang, Keller, Müllraum oder '
          + 'Fahrradraum. Einen Schlüssel für alle Wohnungen gibt es hier nicht.',
        suitableFor:
          'Mehrfamilienhaus und Wohnanlage mit mehreren Parteien, eigenen Türen und gemeinsamen Zugängen.',
        opensWhat:
          'Jeder Schlüssel öffnet die eigene Tür und alle gemeinsamen Türen. Einen Hauptschlüssel gibt es nicht.',
        typicalFor: 'Mehrfamilienhaus, Wohnanlage, Bürogemeinschaft',
        expandable: 'Ja, wenn der Schließplan Reserven für weitere Parteien vorsieht.',
        info: {
          title: 'Zentralschlossanlage (Z)',
          body:
            'Das „Z“ steht für Zentralschloss. Man sagt auch Zentralschließung. Zentralschlösser '
            + 'sitzen in den gemeinsamen Türen, und jeder Schlüssel der Anlage öffnet sie. Die '
            + 'Wohnungstüren bleiben voneinander getrennt. So behält jede Partei ihren eigenen Bereich.',
        },
        bullets: [
          'Die eigene Tür bleibt privat',
          'Gemeinsame Türen öffnet jeder Schlüssel',
          'Kein Schlüssel für alle Wohnungen',
        ],
      },
      {
        id: 'hs',
        label: 'Hauptschlüsselanlage',
        explanation:
          'Bei einer Hauptschlüsselanlage hat jede Person feste Rechte. Ihr Schlüssel öffnet genau die '
          + 'Türen, die ihr zugeordnet sind. Ein Hauptschlüssel öffnet alle ihm zugeordneten Türen, '
          + 'meist alle Türen der Anlage. Wer welchen Schlüssel bekommt, legen wir vorher im '
          + 'Schließplan fest.',
        suitableFor:
          'Betrieb, Praxis, Kanzlei, Schule oder Verwaltungsgebäude mit mehreren Abteilungen und '
          + 'unterschiedlichen Zuständigkeiten.',
        opensWhat:
          'Jeder Nutzerschlüssel öffnet nur seine Türen. Der Hauptschlüssel öffnet alle Türen der Anlage.',
        typicalFor: 'Betrieb, Praxis, Schule, Verwaltung',
        expandable: 'Ja, wenn im Schließplan Reserven für weitere Türen und Nutzer eingeplant sind.',
        info: {
          title: 'Hauptschlüsselanlage (HS)',
          body:
            '„HS“ ist die übliche Abkürzung für Hauptschlüssel. Der Hauptschlüssel liegt meist bei '
            + 'der Leitung oder der Haustechnik. Im Alltag öffnet jede Person nur die Türen, die sie '
            + 'wirklich braucht. Geht ein Schlüssel verloren, hält sich der Aufwand so in Grenzen.',
        },
        bullets: [
          'Ein Hauptschlüssel für alle Türen',
          'Nutzerschlüssel nur für den eigenen Bereich',
          'Schließplan legt die Rechte fest',
        ],
      },
      {
        id: 'ghs',
        label: 'Generalhauptschlüsselanlage',
        explanation:
          'Eine Generalhauptschlüsselanlage hat mehrere Bereiche und mehrere Stufen. Jeder Bereich, '
          + 'etwa ein Gebäude oder eine Abteilung, hat einen eigenen Hauptschlüssel. Ganz oben steht '
          + 'der Generalhauptschlüssel, der alles öffnet. Jede Stufe lässt sich getrennt planen.',
        suitableFor:
          'Mehrere Gebäude, größere Liegenschaften, Hausverwaltungen mit vielen Objekten und '
          + 'öffentliche Einrichtungen mit mehreren Bereichen.',
        opensWhat:
          'Nutzer, Abteilung oder Gebäude bilden eigene Stufen. Der Generalhauptschlüssel öffnet alles.',
        typicalFor: 'Mehrere Gebäude, Hausverwaltung, öffentliche Einrichtung',
        expandable: 'Ja. Das System ist auf Wachstum ausgelegt, wenn die Ebenen sauber geplant sind.',
        info: {
          title: 'Generalhauptschlüsselanlage (GHS)',
          body:
            '„GHS“ steht für Generalhauptschlüssel. Anders als bei der Hauptschlüsselanlage gibt es '
            + 'eine Ebene mehr. Jedes Gebäude oder jede Abteilung hat einen eigenen Hauptschlüssel. '
            + 'Darüber steht ein Schlüssel für die gesamte Liegenschaft. Je mehr Ebenen, desto '
            + 'wichtiger ist eine saubere Planung von Anfang an.',
        },
        bullets: [
          'Mehrere Ebenen über mehrere Gebäude',
          'Je Gebäude ein eigener Hauptschlüssel',
          'Ein Generalhauptschlüssel über allem',
        ],
      },
      {
        id: 'erweiterbar',
        label: 'Erweiterbare Anlage',
        explanation:
          'Das ist kein eigenes Schließsystem, sondern eine Entscheidung bei der Planung. Im '
          + 'Schließplan bleiben Plätze frei für Türen und Nutzer, die es heute noch nicht gibt. Das '
          + 'geht bei jedem der vier Systeme. Ohne diese Reserve muss eine Anlage später unter '
          + 'Umständen neu aufgebaut werden.',
        suitableFor:
          'Alle, die mit Umbau, Anbau, weiteren Mietparteien oder zusätzlichen Immobilien rechnen.',
        opensWhat: 'Wie im gewählten System, dazu Reserven für später.',
        typicalFor: 'Wachsende Betriebe, Bauvorhaben in Abschnitten, Verwaltungen mit Zukäufen',
        expandable: 'Ja. Dafür ist diese Planung da.',
        info: {
          title: 'Erweiterbare Anlage',
          body:
            'Beim Anlegen des Schließplans legen wir fest, wie viele Türen und Schließungen später '
            + 'noch dazukommen können. Sagen Sie uns dafür, was Sie in den nächsten Jahren vorhaben. '
            + 'Das gilt auch, wenn noch nichts entschieden ist.',
        },
        bullets: [
          'Freie Plätze im Schließplan',
          'Spätere Türen ohne Neuaufbau',
          'Muss zu Beginn festgelegt werden',
        ],
      },
    ],
    zutrittsbausteine: [
      {
        id: 'rfid',
        title: 'RFID-Transponder und Zutrittskarten',
        body:
          'RFID heißt, dass ein Chip per Funk gelesen wird. Sie halten eine Karte oder einen '
          + 'Transponder, also einen kleinen Anhänger mit Chip, vor einen Leser. Der Leser prüft, ob '
          + 'Sie hinein dürfen. Das Medium hat keinen Bart und lässt sich nicht nachfeilen.',
        points: [
          'Karten im Scheckkartenformat, Schlüsselanhänger oder Aufkleber',
          'Ein Medium kann mehrere Türen öffnen, ohne dass Schlüssel dazukommen',
          'Ausgeben und Entziehen erledigen Sie in der Verwaltung, nicht an der Tür',
        ],
      },
      {
        id: 'smartphone',
        title: 'Smartphone- und App-Steuerung',
        body:
          'Die Berechtigung liegt in einer App auf dem Smartphone. Das ist praktisch, wenn jemand '
          + 'kurzfristig hinein muss und Sie keine Karte übergeben können.',
        points: [
          'Keine Übergabe eines Gegenstands nötig',
          'Setzt voraus, dass alle Beteiligten ein geeignetes Gerät haben und bedienen wollen',
          'Sinnvoll als Ergänzung, selten als einziges Medium',
        ],
      },
      {
        id: 'pin',
        title: 'PIN-Code und Tastatur',
        body:
          'Sie tippen eine Zahlenfolge an einer Tastatur ein. Mitnehmen müssen Sie nichts. Dafür muss '
          + 'der Code bekannt sein und geheim bleiben.',
        points: [
          'Gut für Räume mit wechselnden, kurz anwesenden Personen',
          'Codes sollten je Person oder Gruppe vergeben und regelmäßig gewechselt werden',
          'Häufig in Kombination mit Karte oder Transponder eingesetzt',
        ],
      },
      {
        id: 'digitale-zylinder',
        title: 'Digitale Zylinder',
        body:
          'Ein digitaler Zylinder kommt statt des mechanischen Zylinders in Ihre vorhandene Tür. Erst '
          + 'wenn er ein berechtigtes Medium erkennt, etwa eine Karte oder einen Transponder, können '
          + 'Sie mit dem Knauf schließen.',
        points: [
          'In der Regel ohne Kabel und ohne Eingriff in das Türblatt',
          'Maße der Tür und die vorhandene Beschlagsituation entscheiden über die Auswahl',
          'Läuft mit Batterie, deshalb gehört der Batteriewechsel in die Planung',
        ],
      },
      {
        id: 'beschlaege',
        title: 'Elektronische Beschläge und Smart Locks',
        body:
          'Hier wird nicht der Zylinder getauscht, sondern der Beschlag mit dem ganzen Griffbereich. '
          + 'Das ist sinnvoll, wenn Sie zum Leser auch einen anderen Griff oder einen Schutzbeschlag '
          + 'brauchen.',
        points: [
          'Leser und Griff bilden eine Einheit',
          'Ob er passt, hängt von Türstärke, Schlossart und Dornmaß ab, dem Abstand von der Türkante zur Mitte des Zylinders',
          'Bei Brand- und Fluchttüren gelten besondere Anforderungen an die Ausführung',
        ],
      },
      {
        id: 'zeitlich-begrenzt',
        title: 'Zeitlich begrenzte Zugangsberechtigungen',
        body:
          'Eine Berechtigung bekommt ein Start- und ein Enddatum. Danach öffnet das Medium nicht mehr, '
          + 'auch wenn niemand es zurückgegeben hat.',
        points: [
          'Passend für Handwerk, Reinigung, Praktikum oder befristete Verträge',
          'Verhindert, dass alte Berechtigungen unbemerkt bestehen bleiben',
          'Der Ablauf wird bei der Einrichtung festgelegt und lässt sich später ändern',
        ],
      },
      {
        id: 'benutzerverwaltung',
        title: 'Benutzerverwaltung und Berechtigungsgruppen',
        body:
          'Sie fassen Nutzer zu Gruppen zusammen, etwa Verwaltung, Werkstatt oder Reinigung. Die '
          + 'Rechte pflegen Sie dann für die Gruppe, nicht für jede einzelne Person.',
        points: [
          'Neue Personen übernehmen die Rechte ihrer Gruppe',
          'Änderungen wirken auf alle Mitglieder gleichzeitig',
          'Die Gruppenstruktur sollte vor dem Aufbau der Anlage festgelegt werden',
        ],
      },
      {
        id: 'zeitprofile',
        title: 'Berechtigungen nach Wochentag oder Uhrzeit',
        body:
          'Sie legen nicht nur fest, wer eine Tür öffnen darf, sondern auch wann. Ein Medium öffnet '
          + 'dann nur in den hinterlegten Zeitfenstern.',
        points: [
          'Zum Beispiel Reinigung nur dienstags und donnerstags am Abend',
          'Zeitfenster je Tür und je Gruppe unterschiedlich möglich',
          'Feiertage und Ausnahmen sind je nach System gesondert zu pflegen',
        ],
      },
      {
        id: 'sperren',
        title: 'Verlorene Karten und Transponder schnell sperren',
        body:
          'Geht eine Karte oder ein Transponder verloren, wird das Medium gesperrt. Die Zylinder '
          + 'bleiben, wie sie sind. Ganze Schließungen müssen Sie nicht austauschen.',
        points: [
          'Ersatzmedium wird mit denselben Rechten ausgegeben',
          'Bei lokal verwalteten Anlagen muss die Sperre an die betroffenen Türen übertragen werden',
          'Bei online verwalteten Anlagen wirkt die Sperre sofort',
        ],
      },
      {
        id: 'protokoll',
        title: 'Ereignisprotokoll (optional)',
        body:
          'Manche Systeme können festhalten, welches Medium wann an welcher Tür verwendet wurde. Diese '
          + 'Funktion ist optional und nur dort einsetzbar, wo System und Einsatzbereich das '
          + 'rechtmäßig zulassen.',
        points: [
          'Umfang und Aufbewahrungsdauer werden vor der Einrichtung festgelegt',
          'In vielen Objekten ist die Funktion nicht erforderlich und bleibt abgeschaltet',
          'Ob und wie protokolliert wird, entscheiden Sie als Betreiber',
        ],
      },
      {
        id: 'kombination',
        title: 'Kombination aus mechanischer und elektronischer Lösung',
        body:
          'Sie können beides verbinden. Türen, an denen die Nutzer oft wechseln, bekommen eine '
          + 'elektronische Lösung. Wo sich selten etwas ändert, bleibt es beim mechanischen Schlüssel.',
        points: [
          'Häufig elektronisch an Haupteingang, Technik- und Lagerräumen',
          'Mechanisch an Innentüren mit festem Nutzerkreis',
          'Wir planen beide Teile zusammen, damit die Übersicht über alle Schlüssel und Medien stimmt',
        ],
      },
    ],
  };
}
