/*
 * Hub Osnabrück (Welle 10 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-osnabrueck.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Osnabrück: Die Stadtseiten und das Ortsrecht sind für unseren Abruf gesperrt, lesbar sind die
 * Technischen Anschlussbedingungen der Feuerwehr und ihre Anforderungen an Objektfunkanlagen. Die Seite folgt
 * dem Weg eines Betreibers: zuerst die Regeln zum Depot mit einem kurzen Teil zu Code-Karte und Transponder,
 * danach als Zuständigkeiten, für welche Geräte der Betreiber nie einen Schlüssel bekommt, samt Widerspruch beim
 * Depot am Torpfosten, zuletzt die Abnahme als Tabelle mit Unterlagen und Teilen. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const OSNABRUECK: StadtHub = {
  slug: 'osnabrueck',
  gemeindeschluessel: '03404000',
  stand: '2026-12-13',
  titel: 'Was die Feuerwehr Osnabrück verlangt: höchstens drei Schlüssel im Depot, Geräte ohne Betreiberschlüssel und Unterlagen zur Abnahme',
  kurzantwort:
    'Die Feuerwehr Osnabrück lässt im Depot höchstens drei fest verbundene Schlüssel zu, und für Bedienfeld, Anzeigetableau und Gebäudefunk erhält der Betreiber gar keinen Schlüssel. Halbzylinder fürs Depot und Generalhauptschlüssel entstehen in {werkstatt}, für eine vorhandene Anlage nur, wenn Sie uns deren Sicherungskarte als Berechtigungsnachweis vorlegen.',
  informationsgewinn: [
    'Dass Objektschlüssel in Osnabrück nie bei der Feuerwehr selbst liegen, sondern nur im Depot, und in welcher Höhe das Depot hängt.',
    'Dass ein Batterietausch beim Transponder im Depot einen kostenpflichtigen Termin auslösen kann, und welche zweite Lösung es für Code-Karten gibt.',
    'Welche Geräte mit Feuerwehrschließung der Betreiber nie aufschließen kann und wo er einen eigenen Zugriff braucht.',
    'Dass die Anschlussbedingungen beim Depot am Torpfosten einmal keine Freigabe verlangen und an anderer Stelle doch.',
    'Welche Unterlagen 14 Tage vor der Abnahme vorliegen müssen und welche Zylinder und Schlüssel am Termin bereitliegen.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-osnabrueck',
      titel: 'Höchstens drei Schlüssel, fest verbunden und beschildert: das Depot nach den Osnabrücker Anschlussbedingungen',
      lead: 'Was ins Osnabrücker Depot darf und wie es eingebaut wird, steht in den Technischen Anschlussbedingungen der Feuerwehr für Brandmeldeanlagen, kurz TAB. Maßgeblich ist die Fassung vom 1. Januar 2023.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Nr. 1.4 TAB Osnabrück',
              geltung: 'wann ein Depot nötig ist',
              text: 'Gibt es im Objekt keine ständig besetzte Stelle, sichert der Betreiber den Zugang der Feuerwehr über ein Feuerwehrschlüsseldepot. Es kommt grundsätzlich neben den Feuerwehrzugang, Zugang und Standort legt die Feuerwehr fest.',
              belege: ['osn-tab'],
            },
            {
              fundstelle: 'Nr. 4.1',
              geltung: 'Bauart und Schloss',
              text: 'Verlangt ist ein Depot der Klasse 3, zugelassen vom Verband der Schadenversicherer. Seine Innentür schließt ein vom VdS anerkanntes Doppelbartumstellschloss, ein Bartschloss, dessen Schlüssel nur die Feuerwehr hat.',
              belege: ['osn-tab'],
            },
            {
              fundstelle: 'Nr. 4.1',
              geltung: 'Höhe',
              text: 'Die Unterkante des Depots liegt grundsätzlich zwischen 0,8 m und 1,4 m über dem fertigen Fußboden. Abweichungen stimmt der Betreiber mit der Feuerwehr ab.',
              belege: ['osn-tab'],
            },
            {
              fundstelle: 'Nr. 4.1',
              geltung: 'Zahl der Schlüssel',
              text: 'Höchstens drei Schlüssel dürfen ins Depot. Die TAB verlangt, dass sie untrennbar zusammenhängen und eindeutige Anhängeschilder tragen.',
              belege: ['osn-tab'],
            },
            {
              fundstelle: 'Nr. 4.1',
              geltung: 'Objektschlüssel',
              text: 'Die Objektschlüssel stellt der Betreiber bereit, für ihre Aufnahme wird ein Halbzylinder seiner Objektschließung ins Depot eingebaut, ein Zylinder mit nur einer Schlüsselseite. Objektschlüssel bei der Feuerwehr selbst zu hinterlegen, ist in jedem Fall ausgeschlossen.',
              belege: ['osn-tab'],
            },
            {
              fundstelle: 'Nr. 1.4',
              geltung: 'Raum der Bedienstelle',
              text: 'Manchmal liegt die Anzeige- und Bedienstelle für die Feuerwehr in einem verschlossenen Raum. Dann muss dessen Schlüssel an der ständig besetzten Stelle liegen oder dem Objektschlüssel im Depot entsprechen.',
              belege: ['osn-tab'],
            },
            {
              fundstelle: 'Nr. 1.4',
              geltung: 'mehr als drei Schlüssel',
              text: 'Reichen drei Schlüssel für den gewaltfreien Zugang zu allen überwachten Bereichen nicht, kommt neben die Feuerwehrinformationszentrale ein Feuerwehr-Schlüsselschrank. Er schließt mit einem Doppelbartschloss und wird über einen Halbzylinder mit Feuerwehrschließung freigeschaltet.',
              belege: ['osn-tab'],
            },
          ],
          hinweis: 'Osnabrücker TAB, Fassung 01.01.2023, hier sinngemäß zusammengefasst. Für Planung und Abnahme zählt allein der Text der Feuerwehr.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Im Abnahmeformular fragt die Feuerwehr ab, ob alle Türen zu überwachten Räumen mit dem Generalhauptschlüssel oder dem Schlüssel aus dem Depot aufgehen. Neben dem Feld Nein steht im Formular, dass es dann keine Aufschaltung gibt.',
              belege: ['osn-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Legen Sie den Schließplan deshalb so an, dass die Schlüssel aus dem Depot jede Tür zu überwachten Räumen öffnen. Am einfachsten gelingt das mit einem Generalhauptschlüssel, der alle Zylinder der Anlage schließt.',
        },
        { art: 'zwischentitel', text: 'Code-Karte und Transponder im Osnabrücker Depot' },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Code-Karten und Transponder hängen im Depot fest an einem Profilzylinderschlüssel, der in einem eigenen Halbzylinder steckt. Als zweite Lösung lässt die Feuerwehr ein Depot zu, das die Code-Karte selbst überwacht.',
              belege: ['osn-tab'],
            },
            {
              text: 'Hat der Transponder eine Batterie, muss der Betreiber dafür sorgen, dass er ständig funktioniert. Muss das Depot für einen Batterietausch geöffnet werden, kann das einen kostenpflichtigen Termin bedeuten.',
              belege: ['osn-tab'],
            },
            {
              text: 'Elektronische passive Schließsysteme, wie die TAB sie nennt, etwa Transponder ohne eigene Batterie, sind in Zugangstüren zu überwachten Bereichen nur zulässig, solange der Zugang auch bei Spannungsausfall gesichert bleibt.',
              belege: ['osn-tab'],
            },
          ],
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Elektronische Zylinder und Transponder bestellen Sie dort. Einrichtung oder Montage vor Ort übernehmen wir in Osnabrück nicht. Wie ein Transponder ins Depot kommt, regelt allein die TAB der Feuerwehr.',
        },
      ],
    },
    {
      id: 'schliessungen-osnabrueck',
      titel: 'Geräte ohne Betreiberschlüssel und wer in Osnabrück welche Schließung bestellt',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Schließungen rund um die Brandmeldeanlage in Osnabrück',
          eintraege: [
            {
              thema: 'Doppelbartumstellschloss des Depots und Freischaltelement',
              stelle: 'Betreiber, Errichter oder Fachplaner nach schriftlicher Freigabe der Feuerwehr',
              hinweis: 'Mit dem Freischaltelement öffnet die Feuerwehr das Depot, ohne dass die Brandmeldezentrale Alarm ausgelöst hat. Antrag nach Anlage 3 der TAB, die Hersteller liefern nur an die Feuerwehr.',
              belege: ['osn-tab'],
            },
            {
              thema: 'Feuerwehrbedienfeld, Anzeigetableau oder Informationszentrale',
              stelle: 'Errichter oder Betreiber, Profilhalbzylinder mit Schließung der Feuerwehr Osnabrück',
              hinweis: 'Laut Abnahmeformular gibt die Feuerwehr auch diese Halbzylinder vorher frei. Der Betreiber erhält für diese Geräte keinen Schlüssel.',
              belege: ['osn-tab'],
            },
            {
              thema: 'Gebäudefunk-Bedienfeld außerhalb der Informationszentrale',
              stelle: 'Betreiber stellt den Profilzylinder mit Schließung der Feuerwehr',
              hinweis: 'Den Profilzylinder stellt also der Betreiber, aufschließen kann ihn nur die Feuerwehr.',
              belege: ['osn-objektfunk'],
            },
            {
              thema: 'Depot vom Typ 1 am Torpfosten',
              stelle: 'Profilhalbzylinder mit Schließung „Feuerwehr Osnabrück“, laut TAB über örtliche Schlüsseldienste',
              hinweis: 'Möglich, wenn das Tor in der Zufahrt nicht schon mit dem Schlüssel aus dem Depot vom Typ 3 aufgeht.',
              belege: ['osn-tab'],
            },
            {
              thema: 'Halbzylinder der Objektschließung und Generalhauptschlüssel für das Depot',
              stelle: 'Betreiber, aus der eigenen Schließanlage',
              hinweis: 'Am Tag der Abnahme liegen der Halbzylinder zum Einbau ins Depot und der Generalhauptschlüssel bereit, der als Objektschlüssel hineinkommt.',
              belege: ['osn-tab'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Doppelbartumstellschloss und Freischaltelement dürfen erst bestellt werden, wenn die Feuerwehr sie für das Objekt freigegeben hat. Liegen sie zum Abnahmetermin nicht vor, wird die Brandmeldeanlage nicht aufgeschaltet.',
              belege: ['osn-tab'],
            },
            {
              text: 'Für das Depot am Torpfosten sagt die TAB unter Nr. 4.1, eine Freigabe sei nicht erforderlich. Unter Nr. 14 zählt sie es dagegen zu den Schließungen, deren Freigabe rechtzeitig schriftlich zu beantragen ist.',
              belege: ['osn-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Beantragen Sie die Freigabe für alle Zylinder mit Feuerwehrschließung zusammen, auch für Torzylinder und Bedienfeld. So hält ein Widerspruch in der TAB die Abnahme nicht auf.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für Osnabrück liefern wir, was zu Ihrer eigenen Anlage gehört: den Halbzylinder fürs Depot, den Generalhauptschlüssel und die Zylinder der Türen dahinter. Alles mit Feuerwehrschließung kommt über die Wege, die die Feuerwehr vorgibt.',
        },
      ],
    },
    {
      id: 'abnahme-osnabrueck',
      titel: 'Abnahme durch die Feuerwehr Osnabrück: Unterlagen 14 Tage vorher, Zylinder und Schlüssel am Termin',
      teile: [
        {
          art: 'tabelle',
          titel: 'Was die Feuerwehr Osnabrück zur Abnahme braucht',
          spalten: ['Zeitpunkt', 'Unterlage oder Teil', 'Fundstelle'],
          zeilen: [
            {
              zellen: ['spätestens 14 Tage vorher, digital', 'Antrag auf Freigabe der Schlösser nach Anlage 3', 'Nr. 10'],
              belege: ['osn-tab'],
            },
            {
              zellen: ['spätestens 14 Tage vorher, digital', 'vollständiger, mängelfreier Prüfbericht eines anerkannten Sachverständigen', 'Nr. 10'],
              belege: ['osn-tab'],
            },
            {
              zellen: ['spätestens 14 Tage vorher, digital', 'Abnahmeformular nach Anlage 1, Feuerwehrpläne und Laufkarten zur Freigabe, Brandmeldekonzept nach Anlage 4', 'Nr. 10'],
              belege: ['osn-tab'],
            },
            {
              zellen: ['am Termin', 'Objektschlüssel für das Depot, gegebenenfalls Torschlüssel für ein Depot vom Typ 1', 'Nr. 10'],
              belege: ['osn-tab'],
            },
            {
              zellen: ['am Termin', 'Profilhalbzylinder der Objektschließung zum Einbau ins Depot und Profilhalbzylinder der Feuerwehrschließung', 'Nr. 10'],
              belege: ['osn-tab'],
            },
            {
              zellen: ['am Termin', 'Laufkarten zur Stichprobe, freigegebene Feuerwehrpläne, Aufstiegshilfen und Bodenheber', 'Nr. 10'],
              belege: ['osn-tab'],
            },
          ],
          fussnote: 'Nummern der TAB in der Fassung vom 1. Januar 2023. Ohne Abnahmeformular nimmt die Feuerwehr nicht ab.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Abnahme durch die Feuerwehr kostet Gebühren, ebenso Wiederholungsabnahmen wegen Mängeln und Beratungen im Objekt. Abgerechnet wird nach der Gebührensatzung Feuerwehr der Stadt Osnabrück.',
              belege: ['osn-tab'],
            },
            {
              text: 'Bauliche und betriebliche Änderungen meldet der Betreiber der Feuerwehr, Pläne und Ansprechpartner hält er selbst aktuell. Wer mit der Aufschaltung als verantwortliche Person benannt wird, sollte schlüsselberechtigt und entscheidungsbefugt sein.',
              belege: ['osn-tab'],
            },
            {
              text: 'Ändert sich der Inhalt des Depots, hält ein Schlüsselprotokoll den alten und den neuen Bestand mit genauer Bezeichnung jedes Schlüssels fest. Betreiber und Feuerwehr unterschreiben es beide.',
              belege: ['osn-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ändern sich die Schlüssel im Depot, etwa nach einem Umbau der Schließanlage, braucht es ein neues Schlüsselprotokoll. Halten Sie die Bezeichnungen aus dem Schließplan bereit, damit der neue Bestand genau eingetragen wird.',
        },
      ],
    },
    {
      id: 'auftrag-osnabrueck',
      titel: 'Halbzylinder und Generalhauptschlüssel für Osnabrück anfragen',
      lead: 'Ohne die Sicherungskarte einer bestehenden Anlage fertigen wir keine weiteren Schlüssel und keine passenden Zylinder dafür.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-osnabrueck',
      titel: 'Aus der Werkstatt per Paket nach Osnabrück',
      teile: [{ art: 'werkstatt' }, { art: 'versandarten' }],
    },
  ],
  belege: [
    {
      id: 'osn-tab',
      titel:
        'Technische Anschlussbedingungen für die Aufschaltung von nichtöffentlichen Brandmeldeanlagen an die konzessionierte Empfangsanlage in der Leitstelle der Feuerwehr Osnabrück',
      herausgeber: 'Stadt Osnabrück, Feuerwehr, Abteilung Vorbeugender Brandschutz',
      url: 'https://service.osnabrueck.de/dienstleistungen/-/egov-bis-detail/dokument/2546793/download',
      stand: 'Fassung vom 01.01.2023',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Osnabrück',
    },
    {
      id: 'osn-objektfunk',
      titel: 'Allgemeine Anforderungen an Feuerwehr-Objektfunkanlagen im Bereich der Stadt Osnabrück',
      herausgeber: 'Stadt Osnabrück, Feuerwehr, Abteilung Vorbeugender Brandschutz',
      url: 'https://service.osnabrueck.de/dienstleistungen/-/egov-bis-detail/dokument/2546792/download',
      stand: 'Fassung vom 13.05.2026',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Osnabrück',
    },
  ],
};
