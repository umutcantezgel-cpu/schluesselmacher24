/*
 * Hub Göttingen (Welle 13 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokolle in _werkstatt/lokal/protokolle/recherche-goettingen.md und
 * recherche-goettingen-nachtrag.md. `{werkstatt}` setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Göttingen: Die Feuerwehr unterscheidet drei eigene Schließungen und gibt sie nur frei, bestellt
 * werden sie getrennt. Die Seite beginnt deshalb mit diesen Schließungen, folgt dann dem Depot nach den
 * gemeinsamen Anschlussbedingungen von Stadt und Landkreis, der Depotvereinbarung der Stadt, den Regeln für
 * Transponder und dem Weg zur Abnahme. Kein Denkmal- und kein Bestandsabschnitt: Die Gestaltungssatzung Innenstadt
 * regelt keine Türen, und die städtische Gesellschaft nennt keinen Bestand mit Stichtag.
 */

import type { StadtHub } from '../typen';

const DOWNLOADS = 'https://feuerwehr.goettingen.de/buergerinformation/downloads/';

export const GOETTINGEN: StadtHub = {
  slug: 'goettingen',
  gemeindeschluessel: '03159016',
  stand: '2026-12-13',
  titel: 'Feuerwehrzylinder nur nach Freigabe, Depot nach Vereinbarung mit der Stadt: was in Göttingen gilt',
  kurzantwort:
    'Göttingen kennt drei Feuerwehrschließungen, für Zugänge und Tore, für die Brandmeldeanlage und für Leitern, und ins Feuerwehr-Schlüsseldepot, einen kleinen Tresor am Gebäude, kommen höchstens drei Schlüssel. Die Schließanlage samt überwachtem Halbzylinder fürs Depot fertigen wir in {werkstatt}, Nachschlüssel nur gegen die Sicherungskarte, den Ausweis des Eigentümers für Nachbestellungen.',
  informationsgewinn: [
    'Welche drei Feuerwehrschließungen Göttingen unterscheidet und wofür jede gedacht ist, von der Schranke bis zur Leitersicherung.',
    'Dass der Freigabevordruck der Stadt nur freigibt und nicht bestellt, und wer die Zylinder bezahlt.',
    'Dass ins Depot höchstens drei verbundene Schlüssel kommen, große Gebäude aber bis zu vier überwachte Halbzylinder brauchen können.',
    'Was die Depotvereinbarung der Stadt regelt, von weniger als zehn Innentürschlüsseln bei der Feuerwehr bis zur Kündigung mit vier Wochen.',
    'Dass zwei gleiche Generalhaupttransponder ins Depot gehören und die Tür zum Feuerwehr-Informations- und Bediensystem trotzdem einen mechanischen Zylinder braucht.',
    'Was vor der Abnahme eingereicht und am Abnahmetag bereitliegen muss, und was ein Fehlalarm seit 2026 kostet.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'schliessungen-goettingen',
      titel: 'Freigabe statt Bestellung: wofür die Göttinger Gruppen-, Haupt- und Leiterschließung gedacht sind',
      lead: 'Eine Feuerwehrschließung ist eine Schließung, zu der nur die Feuerwehr Schlüssel hat. Der Freigabevordruck des Göttinger Fachbereichs Feuerwehr unterscheidet drei davon.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Was der Freigabevordruck je Schließung vorsieht',
          spalten: ['Schließung', 'Bauform', 'Einsatz'],
          zeilen: [
            {
              zellen: ['Göttinger Gruppenschließung', 'Halb- oder Doppelprofilzylinder, Länge geben Sie an', 'zum Beispiel Zugangstüren, Zufahrtstore und Schranken'],
              belege: ['goe-freigabe'],
            },
            {
              zellen: ['Göttinger Hauptschließung', 'Halbprofilzylinder', 'Brandmeldeanlage, etwa Feuerwehr-Informations- und Bediensystem und Freischaltelement'],
              belege: ['goe-freigabe'],
            },
            {
              zellen: ['Göttinger Leiterschließung', 'Halbprofilzylinder', 'Sicherung von Leitern und Plattenhebern'],
              belege: ['goe-freigabe'],
            },
            {
              zellen: ['Sonstiges', 'nach Angabe im Vordruck', 'etwa Vorhangschlösser und weitere Schlüssel für die Leiterschließung'],
              belege: ['goe-freigabe'],
            },
          ],
          fussnote: 'Ein Halbprofilzylinder, kurz Halbzylinder, hat nur eine Schlüsselseite, ein Doppelprofilzylinder zwei. Mit dem Freischaltelement, einem Schalter neben dem Depot, öffnet die Feuerwehr das Depot auch ohne Brandmeldung. Plattenheber heben die Platten von Doppelböden an. Der Vordruck trägt kein Datum.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Der Vordruck ist ausdrücklich nur eine Freigabe, keine Bestellung. Die freigegebenen Zylinder bestellen Sie getrennt beim Lieferanten der Feuerwehrschließung, die Kosten trägt der Antragsteller.',
              belege: ['goe-freigabe'],
            },
            {
              text: 'Mit dem Antrag erlauben Sie der Berufsfeuerwehr, diese Zylinder vom Herstellerwerk entgegenzunehmen, wenn nötig bis zum Einbau zu verwahren und weiterzuleiten. Geben Sie die Anlage später auf, beantragen Sie bei ihr den Ausbau.',
              belege: ['goe-freigabe'],
            },
            {
              text: 'Freigabe und Bereitstellung der Schlüssel vor Ort zum Einbau sind laut Vordruck gebührenpflichtig nach der Gebührentabelle der Feuerwehr. Einen eigenen Posten dafür nennt die Tabelle von 2026 nicht.',
              belege: ['goe-freigabe', 'goe-gebuehren'],
            },
            {
              text: 'Das Feuerwehr-Informations- und Bediensystem ist der Schrank am Eingang mit Anzeige, Laufkarten und dem Feuerwehrbedienfeld, an dem die Einsatzkräfte die Anlage bedienen. Es schließt mit einem Halbzylinder der Feuerwehrschließung, den der Betreiber stellt, ohne selbst einen Schlüssel dafür zu erhalten.',
              belege: ['goe-tab'],
            },
            {
              text: 'Laufkarten sind die Pläne, die den Weg zum ausgelösten Melder zeigen. Die Tür ihres Fachs bekommt für die Wartung zusätzlich ein Revisionsschloss. Laut Anschlussbedingungen öffnet der Zylinder der Feuerwehr beide Türen, die des Bediensystems und die des Laufkartenfachs.',
              belege: ['goe-tab'],
            },
            {
              text: 'Bodenheber, Werkzeuge und Stehleitern für Melder in Zwischendecken und Doppelböden werden mit der Feuerwehrschließung gegen Wegnahme gesichert. Ein Schild nach DIN 4066 trägt die Aufschrift „Nur für die Feuerwehr“.',
              belege: ['goe-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Die drei Feuerwehrschließungen kommen nur über die Freigabe der Feuerwehr und deren Lieferanten zu Ihnen. Bei uns bestellen Sie die Schließanlage des Gebäudes und den überwachten Halbzylinder im Depot, passend zum Objektschlüssel.',
        },
      ],
    },
    {
      id: 'depot-goettingen',
      titel: 'Drei Schlüssel, aber bis zu vier Überwachungen: was Stadt und Landkreis Göttingen fürs Depot verlangen',
      lead: 'Für Brandmeldeanlagen gelten in Stadt und Landkreis Göttingen dieselben Technischen Anschlussbedingungen, Stand 27.12.2017. Kann kein Pförtner oder Wachdienst der Feuerwehr öffnen, verlangen sie ein Feuerwehr-Schlüsseldepot der Klasse 3. Das ist ein kleiner Tresor am Gebäude für die Objektschlüssel, also die Schlüssel des Gebäudes für die Feuerwehr.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffern 2.1 und 2.3 TAB Göttingen',
              geltung: 'Zahl der Schlüssel',
              text: 'Mehr als drei Schlüssel dürfen aus einsatztaktischen Gründen nicht ins Depot. Der Objektschlüssel muss in alle überwachten Bereiche führen. Weitere Schlüssel werden mit dem überwachten, meist einem Generalschlüssel, so verbunden, dass sie sich nur durch Zerstören trennen lassen.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 2.3',
              geltung: 'Kennzeichnung',
              text: 'Anhänger kennzeichnen die einzelnen Schlüssel, und der Feuerwehrplan zeigt diese Kennzeichnung ausdrücklich.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 2.3',
              geltung: 'Überwachung',
              text: 'Das Depot bekommt einen Halbzylinder mit verstellbarer Schließnase, passend zum Objektschlüssel. Die Schließnase ist der Nocken, den der Schlüssel dreht. Über diesen Zylinder meldet die Anlage, ob der Schlüssel an seinem Platz ist.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 2.3',
              geltung: 'Größere Gebäude',
              text: 'Bei größeren Gebäuden können Depots mit bis zu vier überwachten Halbzylindern gefordert werden. Gibt es im überwachten Bereich mehrere Schließanlagen, braucht das Depot mehrere solcher Überwachungen.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffern 2.3 und 2.4',
              geltung: 'Höhe und Freischaltelement',
              text: 'Die Oberkante des Tresors soll bei 1,50 m liegen, mit 10 cm Spielraum. Das Freischaltelement wird etwa 2,0 m hoch in einer gedachten senkrechten Linie mit dem Depot angebracht und muss stets frei zugänglich sein.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 2.3',
              geltung: 'Aufgabe des Depots',
              text: 'Fällt die Überwachung aus oder wird das Depot aufgegeben, werden Objektschlüssel und überwachter Halbzylinder sofort entnommen und dem Eigentümer übergeben. Halbzylinder der Feuerwehrschließung gehen an die Gemeinde zurück.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 13.1',
              geltung: 'Änderung der Schließanlage',
              text: 'Ändert sich die Schließung des Objekts, zeigt der Betreiber das der Brandschutzdienststelle unverzüglich an. So heißt die Stelle der Feuerwehr für vorbeugenden Brandschutz.',
              belege: ['goe-tab'],
            },
          ],
          hinweis: 'Zusammengefasst aus den Anschlussbedingungen von Stadt und Landkreis Göttingen. Für Anschluss und Abnahme der Anlage zählt der Originaltext.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Den Bezug der Feuerwehrzylinder beschreiben die Anschlussbedingungen an zwei Stellen verschieden: einmal als Bestellung des Betreibers nach Freigabe, einmal als Bereitstellung durch die Gemeinde. Der Vordruck der Stadt sieht Freigabe und getrennte Bestellung auf Kosten des Antragstellers vor.',
              belege: ['goe-tab', 'goe-freigabe'],
            },
            {
              text: 'In Gebäuden der Universität liegen laut deren Brandschutzordnung im Allgemeinen ein Generalhauptschlüssel und ein eigener Schlüssel für die Technik im Depot. Mit einem Generalhauptschlüssel lassen sich sämtliche Schlösser seiner Schließanlage öffnen.',
              belege: ['goe-uni'],
            },
            {
              text: 'Wie sich höchstens drei Schlüssel und bis zu vier überwachte Halbzylinder zueinander verhalten, lassen die Anschlussbedingungen offen.',
              belege: ['goe-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Klären Sie die Zahl der Schlüssel und der Überwachungen mit der Brandschutzdienststelle, bevor wir die Halbzylinder fürs Depot fertigen.',
        },
      ],
    },
    {
      id: 'vereinbarung-goettingen',
      titel: 'Weniger als zehn Schlüssel für die Innentür: die Depotvereinbarung der Stadt Göttingen',
      lead: 'Für den Betrieb eines Depots schließen Betreiber und Stadt eine Vereinbarung, für die der Fachbereich Feuerwehr einen Vordruck bereitstellt. Sie regelt Schlüssel, Haftung und Kündigung.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus der Vereinbarung über den Betrieb eines Feuerwehrschlüsseldepots und aus Ziffer 13.2 der Anschlussbedingungen.',
          eintraege: [
            {
              art: 'innentuer',
              zahl: 'unter 10',
              einheit: 'Schlüssel für das Schloss der Depot-Innentür beim Fachbereich Feuerwehr',
              text: 'Die Einsatzkräfte geben sie im Schichtdienst von Hand zu Hand weiter und quittieren den Empfang. Der Betreiber versichert, selbst keinen solchen Schlüssel zu besitzen.',
              belege: ['goe-fsd'],
            },
            {
              art: 'kuendigung',
              zahl: '4',
              einheit: 'Wochen Kündigungsfrist für beide Seiten',
              text: 'Danach öffnet die Feuerwehr das Depot im Beisein des Betreibers und stellt das Schloss in die 0-Stellung zurück, in der keine Schließung eingestellt ist. Ein Protokoll hält fest, welche Schlüssel der Betreiber entnimmt.',
              belege: ['goe-fsd'],
            },
            {
              art: 'personen',
              zahl: '3',
              einheit: 'eingewiesene Personen mit Schlüsselberechtigung, mindestens',
              text: 'Am Tag der Freigabe benennt der Betreiber sie der Feuerwehr. Sie müssen entscheiden dürfen und Meldergruppen außer Dienst nehmen können, also die zusammengeschalteten Melder eines Bereichs.',
              belege: ['goe-tab'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Vereinbarung sieht möglichst einen einzigen Generalschlüssel im Depot vor, unmittelbar überwacht von einem Zylinder der Schließanlage des Gebäudes. Sind es mehrere, werden sie untrennbar verbunden, und der Schlüssel für den inneren Zylinder des Depots bekommt eine Kennzeichnung.',
              belege: ['goe-fsd'],
            },
            {
              text: 'Die Innentür des Depots bekommt laut Vereinbarung ein Doppelbart-Umstellschloss, anerkannt vom VdS, der Prüfstelle der Sachversicherer. Das ist ein Schloss für einen Schlüssel mit zwei Bärten, dessen Schließung sich umstellen lässt, geliefert und eingebaut in der 0-Stellung.',
              belege: ['goe-fsd'],
            },
            {
              text: 'Beim Bezug dieses Schlosses unterscheiden sich die Unterlagen. Die Vereinbarung erlaubt den Kauf direkt beim Hersteller, die Anschlussbedingungen verlangen die Bestellung beim Schlüssellieferanten der Gemeinde nach Freigabe.',
              belege: ['goe-fsd', 'goe-tab'],
            },
            {
              text: 'Die Feuerwehr muss Depot und Objektschlüssel nicht benutzen. Nach pflichtgemäßem Ermessen und unter Wahrung der Verhältnismäßigkeit darf sie auch gewaltsam eindringen, etwa wenn die ersten Kräfte ohne Schlüssel zur Depot-Innentür eintreffen. Ansprüche hat der Betreiber dann nicht.',
              belege: ['goe-fsd', 'goe-tab'],
            },
            {
              text: 'Gehen Schlüssel zur Depot-Innentür oder hinterlegte Objektschlüssel verloren oder werden gestohlen, macht der Betreiber gegen die Stadt keine Ersatzansprüche geltend. Das gilt nicht, wenn ein städtischer Bediensteter den Schaden vorsätzlich oder grob fahrlässig verursacht hat.',
              belege: ['goe-fsd'],
            },
            {
              text: 'Die Sabotagemeldung des Depots geht an eine ständig besetzte Stelle wie die Polizei oder ein anerkanntes Wachunternehmen, nicht an die Feuerwehr. Außerdem versichert der Betreiber, dass er das Depot seinem Einbruchdiebstahlversicherer angezeigt hat.',
              belege: ['goe-fsd'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Zeigen Sie das Depot Ihrem Versicherer an, bevor Sie die Vereinbarung unterschreiben, und klären Sie den Bezugsweg des Umstellschlosses vorher mit der Feuerwehr. Den überwachten Halbzylinder mit Generalschlüssel fertigen wir, sobald die Sicherungskarte Ihrer Anlage vorliegt.',
        },
      ],
    },
    {
      id: 'transponder-goettingen',
      titel: 'Zwei gleiche Generalhaupttransponder im Depot, ein mechanischer Zylinder an der Zugangstür',
      lead: 'Transponder öffnen elektronische Schließzylinder per Funk statt mit einem Schlüsselbart. Für Anlagen mit Transpondern hat Göttingen eigene Regeln.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffer 2.1.1 TAB Göttingen',
              geltung: 'Verantwortung',
              text: 'Ob das Objekt mit Transpondern zugänglich ist und die Berechtigungen stimmen, verantwortet allein der Betreiber.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1.1',
              geltung: 'Zugangstür',
              text: 'Die Gebäudetür zum Feuerwehr-Informationssystem bekommt grundsätzlich einen mechanischen Schließzylinder. Nur mit Transponder darf sie sich nicht öffnen lassen.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1.1',
              geltung: 'Zwei Transponder',
              text: 'Ins Depot kommen zwei gleiche Generalhaupttransponder, damit einer ausfallen darf. Ein solcher Transponder ist das elektronische Gegenstück zum Generalhauptschlüssel.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1.1',
              geltung: 'Hinweis für die Feuerwehr',
              text: 'Öffnet der Transponder tatsächlich jede Tür, reicht ein gut sichtbares Schild nach DIN 4066 am Feuerwehrbedienfeld und möglichst auch im Depot. Gilt er nur für einzelne Türen, tragen die Laufkarten entsprechende Hinweise.',
              belege: ['goe-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1.1',
              geltung: 'Explosionsschutz',
              text: 'Der Transponder muss nach Normen für explosionsgefährdete Bereiche geprüft sein. Genannt sind die Richtlinie 94/9/EG, DIN EN 50014 und DIN EN 50020.',
              belege: ['goe-tab'],
            },
          ],
          hinweis: 'Aus Ziffer 2.1.1 der Anschlussbedingungen von Stadt und Landkreis Göttingen, Stand 27.12.2017.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Bei einer elektronischen Anlage brauchen Sie damit beides: zwei gleich programmierte Transponder fürs Depot und einen mechanischen Zylinder an der Tür zum Bediensystem. Klären Sie vor dem Kauf mit der Feuerwehr, welcher Prüfnachweis für den Explosionsschutz heute genügt, denn die Anschlussbedingungen stammen von 2017.',
        },
      ],
    },
    {
      id: 'abnahme-goettingen',
      titel: 'Acht Wochen bis zur Aufschaltung: Unterlagen und Abnahmetag nach der Göttinger Checkliste',
      lead: 'Aufschalten heißt, die Brandmeldeanlage über eine Übertragungseinrichtung mit der Leitstelle zu verbinden. Vorher nimmt die Feuerwehr die Anlage ab, die Checkliste der Stadt zeigt die Schritte.',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Planungsgespräch bis zum Abnahmetag',
          schritte: [
            {
              titel: 'Planungsgespräch',
              text: 'Mit der Feuerwehr legen Sie die Standorte von Zentrale, Depot, Freischaltelement, Blitzleuchte, Informationssystem und Feuerwehrzugang fest.',
              belege: ['goe-checkliste'],
            },
            {
              titel: 'Übertragung beantragen',
              text: 'Mindestens acht Wochen vor dem geplanten Aufschalttermin beantragen Sie die Aufschaltung schriftlich beim Unternehmen, das die Übertragung betreibt, und bei der Brandschutzdienststelle.',
              belege: ['goe-tab'],
            },
            {
              titel: 'Abnahme beantragen',
              text: 'Mindestens vier Wochen vor diesem Termin beantragen Sie die Abnahme bei der Feuerwehr, laut Checkliste bei ihrer Brandmeldetechnik. Mit dem Antrag gehen die Unterlagen ein, darunter die unterschriebene Vereinbarung über das Depot.',
              belege: ['goe-checkliste'],
            },
            {
              titel: 'Am Tag der Abnahme',
              text: 'Bereitliegen müssen das Umstellschloss für die Innentür des Depots, ein abschließbares Laufkartendepot mit Göttinger Schließung und die Objektschlüssel. Dazu kommt der Nachweis über drei eingewiesene Personen.',
              belege: ['goe-checkliste'],
            },
            {
              titel: 'Ohne Mängel',
              text: 'Fehlen Unterlagen oder hat die Anlage Mängel, nimmt die Feuerwehr sie nicht ab und schaltet sie nicht auf.',
              belege: ['goe-checkliste'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Tiefgaragentore müssen sich bei Brandalarm selbsttätig öffnen und dürfen sich erst wieder schließen, wenn die Anlage zurückgestellt ist. Für das Tor ist ein Funktionserhalt vorzusehen, es muss also auch im Brandfall weiterlaufen.',
              belege: ['goe-tab'],
            },
            {
              text: 'Löst die Anlage aus, ohne dass es brennt, berechnet die Stadt seit dem 1. Januar 2026 eine Pauschale von 675,00 Euro je Einsatz.',
              belege: ['goe-gebuehren'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Rechnen Sie bei der Schließanlage vom geplanten Aufschalttermin rückwärts und bestellen Sie den überwachten Halbzylinder so früh, dass er zur Abnahme im Depot sitzt.',
        },
      ],
    },
    {
      id: 'auftrag-goettingen',
      titel: 'Ihre Göttinger Schließanlage und der überwachte Zylinder fürs Depot: so bestellen Sie',
      lead: 'Zu einer vorhandenen Anlage brauchen wir deren Sicherungskarte, den Ausweis, mit dem der Eigentümer Nachschlüssel und Zylinder bestellen darf.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-goettingen',
      titel: 'Aus der Werkstatt nach Göttingen: Zylinder und Schlüssel im Paket',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'goe-tab',
      titel: 'Technische Anschlussbedingungen (TAB-BMA) für die Errichtung und den Betrieb von Brandmeldeanlagen in der Stadt Göttingen und dem Landkreis Göttingen',
      herausgeber: 'Stadt Göttingen, Fachbereich Feuerwehr, und Landkreis Göttingen',
      url: DOWNLOADS,
      stand: 'Stand 27.12.2017',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt und Landkreis Göttingen',
    },
    {
      id: 'goe-freigabe',
      titel: 'Freigabevordruck für Feuerwehr-Schließungen',
      herausgeber: 'Stadt Göttingen, Fachbereich Feuerwehr',
      url: DOWNLOADS,
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Göttingen',
    },
    {
      id: 'goe-fsd',
      titel: 'Vereinbarung über den Betrieb eines Feuerwehrschlüsseldepots (Vordruck)',
      herausgeber: 'Stadt Göttingen, Fachbereich Feuerwehr',
      url: DOWNLOADS,
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Göttingen',
    },
    {
      id: 'goe-checkliste',
      titel: 'Checkliste zur Aufschaltung von Brandmeldeanlagen an die Auswerteeinheit bei der Stadt Göttingen',
      herausgeber: 'Stadt Göttingen, Fachbereich Feuerwehr',
      url: DOWNLOADS,
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Göttingen',
    },
    {
      id: 'goe-gebuehren',
      titel: 'Satzung über die Erhebung von Kostenersatz und Gebühren für Dienst- und Sachleistungen der Feuerwehr der Stadt Göttingen, mit Kosten- und Gebührentabelle',
      herausgeber: 'Stadt Göttingen',
      url: 'https://feuerwehr.goettingen.de/buergerinformation/kosten-eines-einsatzes/',
      stand: 'beschlossen am 12.12.2025, in Kraft ab 01.01.2026',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Göttingen',
    },
    {
      id: 'goe-uni',
      titel: 'Brandschutzordnung Teil C',
      herausgeber: 'Georg-August-Universität Göttingen',
      url: 'https://uni-goettingen.de/de/brandschutzordnung+teil+c/640508.html',
      stand: 'Stand 09/2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Gebäude der Universität Göttingen',
    },
  ],
};
