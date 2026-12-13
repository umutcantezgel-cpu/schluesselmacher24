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
  titel: 'Drei Feuerwehrschließungen, höchstens drei Depotschlüssel: Schließtechnik für Göttingen',
  kurzantwort:
    'In Göttingen gibt es drei Feuerwehrschließungen: für Türen, Tore und Schranken, für die Brandmeldeanlage und für Leitern, und ins Feuerwehr-Schlüsseldepot kommen höchstens drei Schlüssel. Die Schließanlage samt überwachtem Halbzylinder fürs Depot fertigen wir in {werkstatt}, Nachschlüssel zu einer vorhandenen Anlage erst, wenn deren Sicherungskarte vorliegt.',
  informationsgewinn: [
    'Welche drei Feuerwehrschließungen Göttingen unterscheidet und wofür jede gedacht ist, von der Schranke bis zur Leitersicherung.',
    'Dass der Freigabevordruck der Stadt nur freigibt und nicht bestellt, und wer die Zylinder bezahlt.',
    'Dass ins Depot höchstens drei verbundene Schlüssel kommen, große Gebäude aber bis zu vier überwachte Halbzylinder brauchen können.',
    'Was die Depotvereinbarung der Stadt regelt, von weniger als zehn Innentürschlüsseln bei der Feuerwehr bis zur Kündigung mit vier Wochen.',
    'Dass zwei gleiche Generalhaupttransponder ins Depot gehören und die Tür zum Feuerwehr-Informationssystem trotzdem einen mechanischen Zylinder braucht.',
    'Was vor der Abnahme eingereicht und am Abnahmetag bereitliegen muss, und was ein Fehlalarm seit 2026 kostet.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'schliessungen-goettingen',
      titel: 'Gruppen-, Haupt- und Leiterschließung: drei Göttinger Feuerwehrschließungen und ihr Einsatz',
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
              zellen: ['Göttinger Hauptschließung', 'Halbprofilzylinder', 'Brandmeldeanlage, etwa Feuerwehr-Informationssystem und Freischaltelement'],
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
          fussnote: 'Ein Halbprofilzylinder hat nur eine Schlüsselseite, ein Doppelprofilzylinder zwei. Der Vordruck trägt kein Datum.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Der Vordruck ist ausdrücklich nur eine Freigabe, keine Bestellung. Die freigegebenen Zylinder bestellen Sie getrennt beim Lieferanten der Feuerwehrschließung, die Kosten trägt der Antragsteller.',
              belege: ['goe-freigabe'],
            },
            {
              text: 'Mit dem Antrag erlauben Sie der Berufsfeuerwehr, diese Zylinder vom Herstellerwerk entgegenzunehmen und bis zum Einbau zu verwahren. Geben Sie die Anlage später auf, beantragen Sie bei ihr den Ausbau.',
              belege: ['goe-freigabe'],
            },
            {
              text: 'Freigabe und Bereitstellung der Schlüssel vor Ort zum Einbau sind laut Vordruck gebührenpflichtig nach der Gebührentabelle der Feuerwehr. Einen eigenen Posten dafür nennt die Tabelle von 2026 nicht.',
              belege: ['goe-freigabe', 'goe-gebuehren'],
            },
            {
              text: 'Das Feuerwehr-Informationssystem ist der Schrank am Eingang mit Bedienfeld, Anzeige und Laufkarten. Es schließt mit einem Halbzylinder der Feuerwehrschließung, den der Betreiber stellt, ohne selbst einen Schlüssel dafür zu erhalten.',
              belege: ['goe-tab'],
            },
            {
              text: 'Laufkarten sind die Pläne, die den Weg zum ausgelösten Melder zeigen. Ihr Fach bekommt für die Wartung zusätzlich ein Revisionsschloss, der Profilzylinder der Feuerwehr öffnet laut Anschlussbedingungen beide Türen.',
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
      titel: 'Höchstens drei Schlüssel, bis zu vier überwachte Halbzylinder: das Depot nach den Göttinger Anschlussbedingungen',
      lead: 'Für Brandmeldeanlagen gelten in Stadt und Landkreis Göttingen dieselben Technischen Anschlussbedingungen, Stand 27.12.2017. Kann kein Pförtner oder Wachdienst der Feuerwehr öffnen, verlangen sie ein Feuerwehr-Schlüsseldepot der Klasse 3, einen kleinen Tresor für die Objektschlüssel am Gebäude.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffern 2.1 und 2.3 TAB Göttingen',
              geltung: 'Zahl der Schlüssel',
              text: 'Mehr als drei Schlüssel dürfen aus einsatztaktischen Gründen nicht ins Depot. Mehrere Schlüssel werden mit dem überwachten, meist dem Generalschlüssel für alle Türen, so verbunden, dass sie sich nur durch Zerstören trennen lassen.',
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
              text: 'Das Depot bekommt einen Profilhalbzylinder mit verstellbarer Schließnase, passend zum Objektschlüssel. Über ihn meldet die Anlage, ob der Schlüssel an seinem Platz ist.',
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
              text: 'Die Oberkante des Tresors liegt bei 1,50 m, mit 10 cm Spielraum. Etwa 2,0 m hoch und senkrecht über dem Depot sitzt das Freischaltelement. Über diesen Schalter öffnet die Feuerwehr das Depot, auch wenn die Zentrale keinen Brand meldet.',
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
              text: 'Ändert sich die Schließung des Objekts, zeigt der Betreiber das der Brandschutzdienststelle unverzüglich an.',
              belege: ['goe-tab'],
            },
          ],
          hinweis: 'Zusammengefasst aus den Anschlussbedingungen von Stadt und Landkreis Göttingen. Für Aufschaltung und Abnahme zählt der Originaltext.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Den Bezug der Feuerwehrzylinder beschreiben die Anschlussbedingungen an zwei Stellen verschieden: einmal als Bestellung des Betreibers nach Freigabe, einmal als Bereitstellung durch die Gemeinde. Der Vordruck der Stadt sieht Freigabe und getrennte Bestellung auf Kosten des Antragstellers vor.',
              belege: ['goe-tab', 'goe-freigabe'],
            },
            {
              text: 'In Gebäuden der Universität liegen laut deren Brandschutzordnung im Allgemeinen ein Generalhauptschlüssel und ein Technikschlüssel im Depot.',
              belege: ['goe-uni'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein einziger Generalschlüssel, der alle überwachten Bereiche öffnet, erspart Schlüsselbund und Anhänger im Depot. Das legen Sie am besten schon beim Planen der Schließanlage fest.',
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
              text: 'Danach öffnet die Feuerwehr das Depot im Beisein des Betreibers und stellt das Schloss in die 0-Stellung zurück. Ein Protokoll hält fest, welche Schlüssel der Betreiber entnimmt.',
              belege: ['goe-fsd'],
            },
            {
              art: 'personen',
              zahl: '3',
              einheit: 'eingewiesene Personen mit Schlüsselberechtigung, mindestens',
              text: 'Am Tag der Freigabe benennt der Betreiber sie der Feuerwehr. Sie müssen entscheiden dürfen und Meldergruppen außer Dienst nehmen können.',
              belege: ['goe-tab'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach Möglichkeit soll laut Vereinbarung nur ein Schlüssel im Depot liegen: ein Generalschlüssel, den ein Zylinder der Objektschließanlage direkt überwacht. Liegen mehrere darin, sind sie untrennbar verbunden, und der Schlüssel für den inneren Zylinder ist gekennzeichnet.',
              belege: ['goe-fsd'],
            },
            {
              text: 'Für die Innentür verlangt die Vereinbarung ein Doppelbart-Umstellschloss mit VdS-Anerkennung, also ein Kastenschloss, dessen Schließung sich umstellen lässt. Bestellen dürfen Sie es direkt beim Hersteller, ausgeliefert und eingebaut wird es in der sogenannten 0-Stellung, also noch ohne eingestellte Schließung.',
              belege: ['goe-fsd'],
            },
            {
              text: 'Die Feuerwehr muss Depot und Objektschlüssel nicht benutzen. Sie darf auch gewaltsam eindringen, etwa wenn die ersten Kräfte ohne Depotschlüssel eintreffen, und der Betreiber hat dann keine Ansprüche.',
              belege: ['goe-fsd', 'goe-tab'],
            },
            {
              text: 'Gehen Depotschlüssel oder hinterlegte Objektschlüssel verloren oder werden gestohlen, macht der Betreiber gegen die Stadt keine Ersatzansprüche geltend. Das gilt nicht, wenn ein städtischer Bediensteter den Schaden vorsätzlich oder grob fahrlässig verursacht hat.',
              belege: ['goe-fsd'],
            },
            {
              text: 'Die Sabotagemeldung des Depots geht an eine ständig besetzte Stelle wie die Polizei oder ein anerkanntes Wachunternehmen, nicht an die Feuerwehr. Außerdem versichert der Betreiber, dass sein Einbruchdiebstahlversicherer dem Depot zugestimmt hat.',
              belege: ['goe-fsd'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Holen Sie die Zustimmung des Versicherers vor dem Einbau ein, weil die Vereinbarung sie voraussetzt. Den überwachten Halbzylinder mit Generalschlüssel fertigen wir, sobald die Sicherungskarte Ihrer Anlage vorliegt.',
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
              text: 'Öffnet der Transponder wirklich alle Türen, genügt ein deutlicher Hinweis nach DIN 4066 am Feuerwehrbedienfeld, möglichst auch im Depot. Gilt er nur für einzelne Türen, tragen die Laufkarten entsprechende Hinweise.',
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
          text: 'Bei einer elektronischen Anlage brauchen Sie damit beides: zwei gleich programmierte Transponder fürs Depot und einen mechanischen Zylinder an der Tür zum Informationssystem. Weil die genannten Normen älter sind, klären Sie vor dem Kauf mit der Feuerwehr, welcher Prüfnachweis heute genügt.',
        },
      ],
    },
    {
      id: 'abnahme-goettingen',
      titel: 'Abnahme in Göttingen: was vorher eingereicht wird und am Termin bereitliegen muss',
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
              text: 'Mindestens acht Wochen vor dem Termin beantragen Sie die Aufschaltung schriftlich beim Unternehmen, das die Übertragung betreibt, und bei der Brandschutzdienststelle.',
              belege: ['goe-tab'],
            },
            {
              titel: 'Abnahme beantragen',
              text: 'Mindestens vier Wochen vorher geht der Antrag mit den Unterlagen an die Abteilung Brandmeldetechnik. Dazu gehört die unterschriebene Vereinbarung über das Depot.',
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
              text: 'Tiefgaragentore öffnen sich bei Brandalarm selbsttätig und schließen erst wieder, wenn die Anlage zurückgestellt ist. Für das Tor ist ein Funktionserhalt vorzusehen, es muss also auch im Brandfall weiterlaufen.',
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
          text: 'Rechnen Sie bei der Schließanlage vom Abnahmetag rückwärts. Objektschlüssel und überwachter Halbzylinder gehören zu dem, was an diesem Tag vorliegen muss.',
        },
      ],
    },
    {
      id: 'auftrag-goettingen',
      titel: 'Objektschlüssel und Depot-Halbzylinder für Göttingen bestellen',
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
      art: 'richtlinie',
      gebiet: 'Gebäude der Universität Göttingen',
    },
  ],
};
