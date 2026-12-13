/*
 * Hub Heidelberg (Welle 11 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-heidelberg.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Heidelberg: Die Feuerwehr verlangt im Depot zwei Generalhauptschlüssel in zwei überwachten
 * Halbzylindern und bezieht ihre eigene Schließung nur über einen Antrag. Die Seite trennt deshalb, was das
 * Gebäude stellt und was über die Feuerwehr kommt, und zeigt die Fristen bis zur Aufschaltung. Es folgen die
 * Gesamtanlagen Alt-Heidelberg und Weststadt im Vergleich, die Gestaltungssatzung Handschuhsheim mit Holztür
 * und Hoftor und der Bestand der städtischen Gesellschaft. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const HEIDELBERG: StadtHub = {
  slug: 'heidelberg',
  gemeindeschluessel: '08221000',
  stand: '2026-12-13',
  titel: 'Zwei Generalhauptschlüssel im Depot, Haustüren in geschützten Gesamtanlagen: Schließtechnik für Heidelberg',
  kurzantwort:
    'In Heidelberg liegen im Feuerwehr-Schlüsseldepot zwei Generalhauptschlüssel des Gebäudes, und die Schließung der Feuerwehr wird mindestens acht Wochen vor der Aufschaltung beantragt. Die Schließanlage mit den beiden Halbzylindern fürs Depot fertigen wir in {werkstatt}, weitere Schlüssel zu einer bestehenden Anlage nur gegen Vorlage ihrer Sicherungskarte, des Berechtigungsausweises dieser Anlage.',
  informationsgewinn: [
    'Dass die Heidelberger Feuerwehr zwei Generalhauptschlüssel in zwei überwachten Halbzylindern verlangt und das Depot erst verriegelt, wenn beide eingelegt sind.',
    'Welche Zylinder und Schlösser nur über den Antrag bei der Feuerwehr kommen und was das Gebäude selbst stellen muss.',
    'Welche Fristen vor der Aufschaltung gelten und warum fehlende Halbzylinder den Termin um Wochen verschieben.',
    'Was die Gesamtanlagen Alt-Heidelberg und Weststadt für Türen, Einfriedungen und Höfe verlangen, nebeneinandergestellt.',
    'Dass in Handschuhsheim Haustüren nur aus Holz sein dürfen und Hoftore erhalten bleiben.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-heidelberg',
      titel: 'Zwei Generalhauptschlüssel, zwei überwachte Halbzylinder: das Heidelberger Depot',
      lead: 'Im Feuerwehr-Schlüsseldepot, einem kleinen Tresor außen am Gebäude, liegen die Schlüssel, mit denen die Feuerwehr bei Alarm hineinkommt. Seine Ausstattung legen die Technischen Anschlussbedingungen der Feuerwehr Heidelberg für Brandmeldeanlagen fest, Stand 10/2015, ein Abschnitt aktualisiert am 5. Mai 2020. Die Brandmeldeanlage wird dabei nur auf die Leitstelle der Berufsfeuerwehr aufgeschaltet, also über eine Alarmleitung mit ihr verbunden.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffer 3.2 TAB Heidelberg',
              geltung: 'Schloss der Innentür',
              text: 'Die Innentür des Depots bekommt ein vom VdS anerkanntes Doppelbart-Umstellschloss als Zuhaltungsschloss. Das ist ein Kastenschloss, das die Schließung der Feuerwehr Heidelberg zulassen muss, also deren eigene Schlüssel, die nur die Feuerwehr besitzt.',
              belege: ['hd-tab'],
            },
            {
              fundstelle: 'Ziffer 3.2',
              geltung: 'Zwei Generalhauptschlüssel',
              text: 'Im Depot liegen zwei Generalhauptschlüssel des Objekts, also Schlüssel, die jede Tür der Schließanlage öffnen. Jeder steckt in einem eigenen überwachten Profilhalbzylinder der Objektschließanlage, einem Zylinder mit nur einer Schlüsselseite. Mit ihnen muss sich jeder überwachte Bereich öffnen lassen.',
              belege: ['hd-tab'],
            },
            {
              fundstelle: 'Ziffer 3.2',
              geltung: 'Überwachung',
              text: 'Beide Halbzylinder melden, ob ihr Schlüssel wieder eingelegt ist. Das Depot verriegelt sich erst, wenn beide Schlüssel eingelegt und gesichert sind. Öffnen lässt es sich nur, wenn die Anlage den Alarm zur Feuerwehr auslöst.',
              belege: ['hd-tab'],
            },
            {
              fundstelle: 'Ziffer 3.2',
              geltung: 'Ausnahmen mit Zustimmung',
              text: 'Nur mit Zustimmung der Feuerwehr dürfen höchstens drei Schlüssel an einem Generalschlüsselbund hängen. Sie werden unlösbar verbunden, und die Verbindung wird bei jedem Schlüsseltausch kostenpflichtig ersetzt.',
              belege: ['hd-tab'],
            },
            {
              fundstelle: 'Ziffer 3.2',
              geltung: 'Transponder und Karten',
              text: 'Elektronische Schlüssel, Transponder, die per Funk öffnen, und Schließkarten können nur unter bestimmten Voraussetzungen zugelassen werden, ebenfalls erst nach Zustimmung der Feuerwehr.',
              belege: ['hd-tab'],
            },
            {
              fundstelle: 'Ziffer 3.2',
              geltung: 'Umbau der Schließanlage',
              text: 'Öffnet der Generalhauptschlüssel nach einer Änderung der Anlage nicht mehr gewaltfrei alle überwachten Bereiche, teilt der Betreiber das der Feuerwehr mit. Dasselbe gilt für Transponderkarten, die Feuerwehr prüft beides bei der jährlichen Depotprüfung.',
              belege: ['hd-tab'],
            },
          ],
          hinweis: 'Zusammengefasst aus Abschnitt 3.2 der Heidelberger Anschlussbedingungen. Bei Aufschaltung und Prüfung zählt der Originaltext der Feuerwehr.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Das Depot öffnet nur zusammen mit dem Alarm, die beiden Generalhauptschlüssel darin stehen Ihnen also im Alltag nicht zur Verfügung. Planen Sie eigene Generalhauptschlüssel für Hausverwaltung und Haustechnik deshalb gleich mit der Anlage, und nur so viele, wie wirklich gebraucht werden.',
        },
      ],
    },
    {
      id: 'feuerwehrschliessung-heidelberg',
      titel: 'Schließung Heidelberg: was nur über die Feuerwehr kommt und was das Gebäude selbst stellt',
      lead: 'Alle Schließungen der Feuerwehr für eine Brandmeldeanlage werden bei der Feuerwehr Heidelberg beantragt und von ihr freigegeben. Den Antrag stellen Sie mit dem Vordruck „Freigabe der Feuerwehrschließung HD“.',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Antrag bis zum Einbau',
          schritte: [
            {
              titel: 'Bedarf eintragen',
              text: 'Im Vordruck kreuzen Sie an, welche Schlösser und Zylinder mit der Schließung Heidelberg gebraucht werden, und tragen Anzahl und Abmessung ein.',
              belege: ['hd-antrag'],
            },
            {
              titel: 'Freigabe und Angebot',
              text: 'Nach der Freigabe leitet die Feuerwehr den Antrag an das Unternehmen weiter, das für die Stadt die Feuerwehrschließung liefert. Es meldet sich danach bei Ihnen für Angebot und Auftrag.',
              belege: ['hd-tab'],
            },
            {
              titel: 'Lieferung an die Feuerwehr',
              text: 'Geliefert wird nicht an Sie, sondern an die Feuerwehr Heidelberg. Sie bringt die Schlösser zur Aufschaltung mit und überwacht den Einbau.',
              belege: ['hd-tab'],
            },
            {
              titel: 'Schloss für das Depot',
              text: 'Das Umstellschloss für die Depottür darf auch der Errichter der Brandmeldeanlage beistellen. Es muss dann zusammen mit diesem Depot zugelassen sein.',
              belege: ['hd-tab'],
            },
          ],
        },
        {
          art: 'tabelle',
          titel: 'Zylinder und Schlösser mit Schließung Heidelberg laut Antragsvordruck',
          spalten: ['Einsatz', 'Bauform'],
          zeilen: [
            { zellen: ['Feuerwehr-Schlüsseldepot', 'Kasten-Umstellschloss'], belege: ['hd-antrag'] },
            { zellen: ['Freischaltelement etwa einen halben Meter neben dem Depot, mit dem die Feuerwehr die Anlage von außen auslöst', 'Profilhalbzylinder'], belege: ['hd-antrag', 'hd-tab'] },
            { zellen: ['Informationszentrum, Anzeigetableau, Bedienfeld und Gebäudefunk-Bedienfeld', 'Profilhalbzylinder'], belege: ['hd-antrag'] },
            { zellen: ['Schlüsselschrank und Schlüsselrohrdepot der Feuerwehr', 'Profilhalbzylinder'], belege: ['hd-antrag'] },
            { zellen: ['Sicherung von Leiter und Plattenheber', 'Profilhalbzylinder'], belege: ['hd-antrag', 'hd-tab'] },
            { zellen: ['Schlüsselschalter an Tiefgaragenzufahrt, Schranke und Aufzugssteuerung', 'Profilhalbzylinder'], belege: ['hd-antrag'] },
            { zellen: ['Zufahrtstor und Türen', 'Profilzylinder'], belege: ['hd-antrag'] },
          ],
          fussnote: 'Der Vordruck trägt den Stand 12/2020. Abmessungen und Bohrungen tragen Sie im Antrag selbst ein.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Das Feuerwehr-Informationszentrum ist der Schrank für Laufkarten und Feuerwehrpläne. Dort öffnet die Feuerwehrschließung beide Türflügel, eine zweite Schließung des Betreibers ist nur für den rechten Flügel vorgesehen.',
              belege: ['hd-tab'],
            },
            {
              text: 'Leitern für Zwischendecken und Plattenheber für Doppelböden bekommen einen Sicherungsmechanismus mit Feuerwehrschließung. Auf den Laufkarten, den Einsatzplänen für den Weg zum auslösenden Melder, steht der Hinweis, sie mitzunehmen.',
              belege: ['hd-tab'],
            },
            {
              text: 'Automatische Türen und Türverriegelungen in Rettungswegen schaltet die Brandmeldeanlage frei. Auch Sicherungssysteme für Ein- und Ausgänge steuert sie an, Codeeingaben lässt die Feuerwehr dafür nicht zu.',
              belege: ['hd-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Was die Schließung Heidelberg trägt, bestellen Sie nicht bei uns, sondern über den Antrag bei der Feuerwehr. Bei uns können Sie die Schließanlage des Gebäudes und die beiden Halbzylinder mit Generalhauptschlüsseln fürs Depot bestellen, zu einer bestehenden Anlage gegen Vorlage ihrer Sicherungskarte.',
        },
      ],
    },
    {
      id: 'aufschaltung-heidelberg',
      titel: 'Acht Wochen, drei Tage, ein Folgetermin: der Weg zur Aufschaltung in Heidelberg',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Fristen aus den Anschlussbedingungen der Feuerwehr Heidelberg, Abschnitte 2.3, 2.4 und 5.',
          eintraege: [
            {
              art: 'antrag',
              zahl: '8',
              einheit: 'Wochen vor dem geplanten Aufschalttermin, mindestens',
              text: 'Bis dahin beantragen Sie bei der Feuerwehr die Freigabe aller Schließungen für die Anlage. Mit derselben Frist geht der formlose Antrag auf Aufschaltung an eines der beiden Unternehmen, die für die Stadt die Alarmübertragung zur Feuerwehr betreiben.',
              belege: ['hd-tab'],
            },
            {
              art: 'checkliste',
              zahl: '3',
              einheit: 'Tage vor dem Termin, mindestens',
              text: 'Bis dahin erhält die Feuerwehr per E-Mail die ausgefüllte Checkliste „Voraussetzung zur Aufschaltung einer BMA“.',
              belege: ['hd-tab'],
            },
            {
              art: 'folgetermin',
              zahl: 'ca. 4',
              einheit: 'Wochen bis zu einem Folgetermin, in der Regel',
              text: 'Schon eine unvollständig erfüllte Voraussetzung bricht den Termin ab. Dazu gehört, dass die beiden Gebäudehalbzylinder mit ihren Generalhauptschlüsseln vorhanden sind, damit sie eingebaut und getestet werden können.',
              belege: ['hd-tab'],
              folge: 'Planen Sie die Lieferung von Halbzylindern und Generalhauptschlüsseln so, dass beides vor dem Termin im Haus ist.',
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für die Aufbewahrung der Gebäudeschlüssel im Depot schließen Betreiber und Stadt einen Schlüsselvertrag. Die Feuerwehr bereitet ihn vor und legt ihn am Tag der Aufschaltung vor.',
              belege: ['hd-tab'],
            },
            {
              text: 'Für Aufschaltung, Schloss- oder Schlüsselwechsel berechnet die Feuerwehr Kosten nach ihrer jeweils gültigen Kostenordnung. Heute ist das die Feuerwehrkostenersatzsatzung vom 5. Mai 2022.',
              belege: ['hd-tab', 'hd-fwks'],
            },
            {
              text: 'Ihr Kostenverzeichnis nennt unter Posten 4.3 für Leistungen zu Schlüsseldepots Stundensätze je Person: 58 Euro im mittleren, 70 Euro im gehobenen und 93 Euro im höheren Dienst. Je Kommandowagen kommen 16 Euro je Stunde hinzu.',
              belege: ['hd-kosten'],
            },
            {
              text: 'Die Satzung rechnet Stundensätze halbstundenweise ab.',
              belege: ['hd-fwks'],
            },
          ],
        },
      ],
    },
    {
      id: 'gesamtanlagen-heidelberg',
      titel: 'Alt-Heidelberg und Weststadt: Haustür, Einfriedung und Hof in einer geschützten Gesamtanlage',
      lead: 'Zwei Gebiete hat die Stadt durch Satzung als Gesamtanlage unter Denkmalschutz gestellt, geschützt ist dort jeweils das Bild des ganzen Gebiets. Das sind die Altstadt zwischen Sofienstraße und Karlstor mit Schloss und Neckarufern seit 2004 und die gründerzeitliche Weststadt seit 2012.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Was die beiden Gesamtanlagensatzungen für Türen und Grundstück sagen',
          spalten: ['Frage', 'Alt-Heidelberg', 'Weststadt'],
          zeilen: [
            {
              zellen: [
                'Türen',
                'Veränderung der Fassaden genehmigungspflichtig, Türen ausdrücklich genannt (§ 4 Abs. 1 Buchst. d)',
                'Türen und Türeinfassungen genehmigungspflichtig, wenn vom öffentlichen Verkehrsraum aus sichtbar (§ 4 Abs. 1 Buchst. a Nr. i)',
              ],
              belege: ['hd-gass-alt', 'hd-gass-west'],
            },
            {
              zellen: [
                'Ohne Baugenehmigung',
                'Genehmigung auch für Vorhaben, die keine Baugenehmigung brauchen (§ 4 Abs. 1 Buchst. a)',
                'ebenso (§ 4 Abs. 1 Buchst. a)',
              ],
              belege: ['hd-gass-alt', 'hd-gass-west'],
            },
            {
              zellen: [
                'Einfriedung und Hof',
                'Einfriedung nicht eigens genannt, als bauliche Anlage aber genehmigungspflichtig, auch ohne Baugenehmigung (§ 4 Abs. 1 Buchst. a); Höfe nicht genannt',
                'Einfriedungen sowie Hofanlagen und ihre Nebengebäude genehmigungspflichtig (§ 4 Abs. 1 Buchst. b und c)',
              ],
              belege: ['hd-gass-alt', 'hd-gass-west'],
            },
            {
              zellen: [
                'Wann genehmigt wird',
                'wenn das Bild nur unerheblich oder nur vorübergehend beeinträchtigt wird (§ 4 Abs. 2)',
                'ebenso, nach Abwägung öffentlicher und privater Belange (§ 4 Abs. 3 und 4)',
              ],
              belege: ['hd-gass-alt', 'hd-gass-west'],
            },
            {
              zellen: [
                'Wer entscheidet',
                'Untere Denkmalschutzbehörde, Antrag bei der Stadt Heidelberg (§ 4 Abs. 1 und 5)',
                'Untere Denkmalschutzbehörde nach Anhörung des Regierungspräsidiums Karlsruhe (§ 4 Abs. 1)',
              ],
              belege: ['hd-gass-alt', 'hd-gass-west'],
            },
            {
              zellen: [
                'Bußgeld',
                'bis 50.000 Euro, in besonders schweren Fällen bis 250.000 Euro (§ 7)',
                'ebenso (§ 5 Abs. 2)',
              ],
              belege: ['hd-gass-alt', 'hd-gass-west'],
            },
          ],
          fussnote: 'Beide Satzungen in der Fassung der Änderung vom 18. Oktober 2018.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ohne Baugenehmigungsverfahren geht der Antrag nach Denkmalschutzrecht schriftlich an die Behörde. Laut Verfahrensbeschreibung darf die Arbeit vorher nicht beginnen, auch wenn keine Baugenehmigung nötig ist.',
              belege: ['hd-verfahren'],
            },
            {
              text: 'Welche Unterlagen nötig sind, hängt vom Einzelfall ab, zum Beispiel eine Beschreibung der Maßnahme mit Materialangaben. Die Verfahrensbeschreibung rät, sich früh an die untere Denkmalschutzbehörde zu wenden.',
              belege: ['hd-verfahren'],
            },
            {
              text: 'Zuständig ist in Heidelberg das Amt für Baurecht und Denkmalschutz im Prinz Carl am Kornmarkt.',
              belege: ['hd-denkmalamt'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Zylinder sitzt in der vorhandenen Tür, ein Schutzbeschlag oder eine neue Haustür ändert dagegen, was man von der Straße sieht. Klären Sie in beiden Gesamtanlagen deshalb vor der Bestellung von Beschlag oder Tür, ob eine Genehmigung nötig ist.',
        },
      ],
    },
    {
      id: 'handschuhsheim-heidelberg',
      titel: 'Handschuhsheim: Haustür nur aus Holz, Hoftor erhalten',
      lead: 'Für den alten Ortsteil Handschuhsheim gilt die Gestaltungssatzung, beschlossen am 23. Januar 2003. Als historisch gilt dort, was vor 1914 entstanden ist.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 8 Abs. 7 Gestaltungssatzung Handschuhsheim',
              geltung: 'Haustür',
              text: 'Historische Hauseingangstüren sind zu erhalten. Hauseingangstüren sind nur als Holztüren zulässig, Ladeneingangstüren dürfen auch aus farbig gespritztem Metall sein.',
              belege: ['hd-handschuhsheim'],
            },
            {
              fundstelle: '§ 10 Abs. 1',
              geltung: 'Hoftor',
              text: 'Bestehende Hoftoranlagen bleiben erhalten, eine unumgängliche Erneuerung folgt ihrer ursprünglichen Gestalt. Neue Hoftore entstehen als Holz-Stahl-Konstruktion, als Stahlkonstruktion oder schmiedeeisern.',
              belege: ['hd-handschuhsheim'],
            },
            {
              fundstelle: '§ 10 Abs. 2',
              geltung: 'Garagentor',
              text: 'Garagentore in straßenseitigen Fronten sind Flügeltore aus Holz. Wo Flügel aus Gründen der Verkehrssicherheit unzulässig sind, kommen Kipptore mit Holzverschalung.',
              belege: ['hd-handschuhsheim'],
            },
            {
              fundstelle: '§ 10 Abs. 3',
              geltung: 'Einfriedigung',
              text: 'Gemauerte Einfriedigungen zu öffentlichen Verkehrsflächen sind verputzt oder aus Bruch- oder Naturstein.',
              belege: ['hd-handschuhsheim'],
            },
            {
              fundstelle: '§ 14 Abs. 2 und § 15',
              geltung: 'Abweichung und Verstoß',
              text: 'Abweichungen, Ausnahmen und Befreiungen sind nach der Landesbauordnung möglich. Wer gegen die Satzung verstößt, handelt nach der Landesbauordnung ordnungswidrig.',
              belege: ['hd-handschuhsheim'],
            },
          ],
          hinweis: 'Die Satzung verweist auf die Landesbauordnung in der Fassung von 1995. Eine neuere Fassung der Satzung haben wir auf den Seiten der Stadt nicht gefunden.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Historische Haustüren müssen bleiben, neue nur aus Holz sein. Deshalb wechseln Sie in Handschuhsheim eher Zylinder und Schloss als die Tür. Nimmt das Schloss am Hoftor einen Profilzylinder auf, kann es in dieselbe Anlage kommen und mit dem Haustürschlüssel schließen.',
        },
      ],
    },
    {
      id: 'bestand-heidelberg',
      titel: 'Größte Vermieterin der Stadt: GGH-Wohnungen und Mieterwechsel in Heidelberg',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Quelle ist die Pressemitteilung der GGH zum Jahresabschluss 2025, nicht unsere eigenen Auftragsdaten.',
          eintraege: [
            {
              art: 'ggh',
              zahl: '7.483',
              einheit: 'Wohnungen im Eigenbestand der Heidelberger GGH, Geschäftsjahr 2025',
              text: 'Damit ist die Gesellschaft für Grund- und Hausbesitz die größte Vermieterin der Stadt und stellt rund 15 Prozent aller Mietwohnungen. 2025 kamen 133 Neubauwohnungen hinzu.',
              belege: ['hd-ggh'],
            },
            {
              art: 'fluktuation',
              zahl: '4,8',
              einheit: 'Prozent Fluktuation im GGH-Bestand 2025',
              text: 'Laut Pressemitteilung liegt der Wert unter dem Niveau der Vorjahre.',
              belege: ['hd-ggh'],
              folge: 'Fehlt bei einem Auszug ein Schlüssel, geht es um Zylinder oder nachbestellte Schlüssel. In einer Schließanlage erledigt das der Vermieter, weil er die Sicherungskarte verwahrt.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-heidelberg',
      titel: 'Generalhauptschlüssel, Halbzylinder und Haustürzylinder für Heidelberg bestellen',
      lead: 'Bevor wir für eine vorhandene Anlage Schlüssel oder Zylinder fertigen, legen Sie uns ihre Sicherungskarte vor.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-heidelberg',
      titel: 'Lieferweg nach Heidelberg: so kommen Zylinder und Schlüssel an',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'hd-tab',
      titel: 'Technische Anschlussbedingungen für die Aufschaltung von Brandmeldeanlagen auf die Alarmübertragungsanlage der Stadt Heidelberg',
      herausgeber: 'Stadt Heidelberg, Feuerwehr',
      url: 'https://www.heidelberg.de/site/HD_Microsite/get/documents_E1161673128/heidelberg/Objektdatenbank/37/PDF/VB/37_PDF_BF-VB-BMA-Anschlussbe.pdf',
      stand: 'Stand 10/2015, Abschnitt 2.4 aktualisiert am 05.05.2020',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Heidelberg',
    },
    {
      id: 'hd-antrag',
      titel: 'Antrag auf Freigabe der Feuerwehrschließung HD',
      herausgeber: 'Stadt Heidelberg, Feuerwehr',
      url: 'https://www.heidelberg.de/site/HD_Microsite/get/documents_E-379554067/heidelberg/Objektdatenbank/37/PDF/VB/37_PDF_BF-VB-Freigabeantrag%20Feuerwehrschlie%C3%9Fung.pdf',
      stand: 'Stand 12/2020',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Heidelberg',
    },
    {
      id: 'hd-fwks',
      titel: 'Satzung über den Kostenersatz für Einsätze der Feuerwehr der Stadt Heidelberg',
      herausgeber: 'Stadt Heidelberg',
      url: 'https://www.heidelberg.de/site/Heidelberg2021/get/documents_E627577240/heidelberg/Objektdatenbank/30/PDF/30_pdf_ortsr_3-5-2_Feuerwehrkostenersatzsatzung.pdf',
      stand: 'vom 05.05.2022',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Heidelberg',
    },
    {
      id: 'hd-kosten',
      titel: 'Kostenverzeichnis zur Feuerwehrkostenersatzsatzung',
      herausgeber: 'Stadt Heidelberg',
      url: 'https://www.heidelberg.de/site/Heidelberg2021/get/documents_E-212106838/heidelberg/Objektdatenbank/30/PDF/30_pdf_ortsr_A_3-5-2.pdf',
      stand: 'Anlage A 3.5.2',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Heidelberg',
    },
    {
      id: 'hd-gass-alt',
      titel: 'Satzung zum Schutz der Gesamtanlage „Alt Heidelberg“',
      herausgeber: 'Stadt Heidelberg',
      url: 'https://www.heidelberg.de/site/Heidelberg2021/get/documents_E1572117080/heidelberg/Objektdatenbank/30/PDF/30_pdf_ortsr_6-13_Gesamtanlagenschutzsatzung_Alt-Heidelberg.pdf',
      stand: 'vom 26.06.2003, geändert am 18.10.2018',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Altstadt zwischen Sofienstraße und Karlstor mit Schloss und Neckarufern',
    },
    {
      id: 'hd-gass-west',
      titel: 'Satzung zum Schutz der Gesamtanlage „Weststadt Heidelberg“',
      herausgeber: 'Stadt Heidelberg',
      url: 'https://www.heidelberg.de/site/Heidelberg2021/get/documents_E476557905/heidelberg/Objektdatenbank/30/PDF/30_pdf_ortsr_6-22_Gesamtanlagenschutzsatzung_Weststadt_Heidelberg.pdf',
      stand: 'vom 15.03.2012, geändert am 18.10.2018',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Weststadt',
    },
    {
      id: 'hd-verfahren',
      titel: 'Denkmalschutz: Änderungen an einer denkmalgeschützten Gesamtanlage beantragen',
      herausgeber: 'Stadt Heidelberg, Verfahrensbeschreibung aus dem Serviceportal Baden-Württemberg',
      url: 'https://www.heidelberg.de/-/Verfahrensbeschreibung/denkmalschutz---aenderungen-an-einer-denkmalgeschuetzten-gesamtanlage-beantragen/vbid790',
      abgerufen: '2026-12-13',
      art: 'seite',
      gebiet: 'Baden-Württemberg',
    },
    {
      id: 'hd-denkmalamt',
      titel: 'Antragsformulare und Unterlagen zum Thema Denkmalschutz',
      herausgeber: 'Stadt Heidelberg',
      url: 'https://www.heidelberg.de/HD/Leben/antragsformulare+und+unterlagen+zum+thema+denkmalschutz.html',
      abgerufen: '2026-12-13',
      art: 'seite',
      gebiet: 'Stadt Heidelberg',
    },
    {
      id: 'hd-handschuhsheim',
      titel: 'Gestaltungssatzung Handschuhsheim',
      herausgeber: 'Stadt Heidelberg',
      url: 'https://www.heidelberg.de/site/Heidelberg2021/get/params_E-622302715/2366191/Satzung.pdf',
      stand: 'vom 23.01.2003',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Handschuhsheim, Geltungsbereich laut Plan der Satzung',
    },
    {
      id: 'hd-ggh',
      titel: 'Jahresabschluss 2025: Positive Ergebnisse und hohe Investitionen in bezahlbaren Wohnraum und Nachhaltigkeitsmanagement',
      herausgeber: 'Gesellschaft für Grund- und Hausbesitz mbH Heidelberg, Pressemitteilung',
      url: 'https://ggh-heidelberg.de/newsroom--presse/2026/2026_PM%20Gesch%C3%A4ftsbericht%202025.pdf',
      stand: '29.07.2026',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
