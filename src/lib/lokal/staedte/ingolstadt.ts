/*
 * Hub Ingolstadt (Welle 16 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen
 * (Abruf 13.12.2026); Rechercheprotokoll mit Nachtrag in _werkstatt/lokal/protokolle/recherche-ingolstadt.md.
 * `{werkstatt}` setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Ingolstadt: Ein eigenes Merkblatt der Berufsfeuerwehr zu Schlüsseln gibt es nicht. Es gilt die
 * gemeinsame Anschaltrichtlinie der Feuerwehren der Region 10 von 2011, die das Depot genauer regelt als die meisten
 * Anschlussbedingungen. Die Seite beginnt deshalb beim Inhalt des Depots, geht zu den Türen, die der Generalschlüssel
 * öffnen muss, zu den Stellen mit Feuerwehrschließung, zu den Fehlalarm-Pauschalen der Satzung von 2026, zur
 * Altstadt als Ensemble mit ihrer Fassadensatzung und zum Bestand der GWG.
 */

import type { StadtHub } from '../typen';

export const INGOLSTADT: StadtHub = {
  slug: 'ingolstadt',
  gemeindeschluessel: '09161000',
  stand: '2026-12-13',
  titel: 'In der Regel höchstens drei Schlüssel im Depot, gelb gekennzeichneter Schlüssel der Alarmanlage, Pauschale nach Fehlalarm: Ingolstadt',
  kurzantwort:
    'Im Bereich der Leitstelle Ingolstadt nimmt das Feuerwehr-Schlüsseldepot in der Regel höchstens drei Schlüssel auf, und sein Halbzylinder stammt aus Ihrer eigenen Schließanlage. Diesen Halbzylinder und den Generalschlüssel fertigen wir in {werkstatt}, beides nur gegen Vorlage der Sicherungskarte Ihrer Anlage.',
  informationsgewinn: [
    'Dass die Anschaltrichtlinie der Region 10 in der Regel höchstens drei Schlüssel im Depot zulässt und einen einzigen Generalschlüssel bevorzugt.',
    'Wie mehrere Schlüssel im Depot zu kennzeichnen sind und welche Farbe der Schlüssel einer Alarmanlage trägt.',
    'Dass Schiebetüren an Zugängen der Feuerwehr einen eigenen Schlüsselschalter mit Zylinder der Generalschließung brauchen.',
    'Welche Pauschalen die Kostenersatzsatzung von 2026 nach einem Fehlalarm berechnet.',
    'Dass eine Fassadensatzung von 1995 in der Altstadt schon für Putz und Anstrich eine Genehmigung vorsieht.',
    'Wie viele Garagen und Stellplätze die GWG meldet und wie viele neue Wohnungen sie für 2026 erwartet.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-ingolstadt',
      titel: 'In der Regel höchstens drei Schlüssel, am liebsten einer: was ins Depot an der Fassade gehört',
      lead: 'Für Brandmeldeanlagen im Bereich der Integrierten Leitstelle Ingolstadt gilt eine gemeinsame Anschaltrichtlinie der Feuerwehren der Region 10. Sie stammt vom Mai 2011; eine neuere Fassung haben wir weder bei der Stadt noch bei der Feuerwehr gefunden.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Anschaltrichtlinie für Brandmeldeanlagen der Feuerwehren in der Region 10 im Bereich der Integrierten Leitstelle Ingolstadt, Stand 05/2011. Ob inzwischen eine neuere Fassung verbindlich ist, klärt die Brandschutzdienststelle der Stadt.',
          regeln: [
            {
              fundstelle: 'Abschnitt 13, Seite 17',
              geltung: 'Bauart',
              text: 'Zugelassen sind nur Depots vom Typ 3 mit VdS-Zulassung, bei Tiefgaragen nach Absprache auch Typ 1. Eine Heizung im Depot ist vorzusehen, damit es zu jeder Jahreszeit funktioniert.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 13.3, Seite 17',
              geltung: 'Zahl der Schlüssel',
              text: 'In den Halbzylinder des Depots dürfen höchstens drei Schlüssel, vorzugsweise ein einziger Haupt- oder Generalschlüssel.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 13.3, Seite 17',
              geltung: 'Halbzylinder',
              text: 'Der Halbzylinder im Depot muss aus der Schließanlage des Objekts stammen. Der Betreiber stellt ihn spätestens bei Inbetriebnahme der Brandmeldeanlage bereit.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 13.3, Seite 18',
              geltung: 'Mehrere Schlüssel',
              text: 'Braucht das Depot mehr als einen Objektschlüssel, bekommt jeder einen eindeutig beschriebenen Anhänger, und die zugehörigen Schlösser werden farbig markiert. Alle Schlüssel hängen an einem verschweißten Ring.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 13.3, Seite 18',
              geltung: 'Weitere Generalschlüssel',
              text: 'In weitläufigen Gebäuden mit erhöhter Personengefährdung können weitere Generalhauptschlüssel nötig werden. Sie gehören in ein zugelassenes Depot, das mehrere Schlüssel überwachen kann.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 13.3, Seite 18',
              geltung: 'Alarmanlage',
              text: 'Sichert eine Alarmanlage mit eigener Schließung das Gebäude, wird ihr Schlüssel gelb gekennzeichnet. Dem Einbruchversicherer ist anzuzeigen, dass ein Objektschlüssel im Depot liegt.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 13.2, Seite 17',
              geltung: 'Blitzleuchte',
              text: 'Die rote Leuchte über dem Depot erlischt erst, wenn die Anlage zurückgestellt, der Generalschlüssel wieder hinterlegt und die äußere Klappe verriegelt ist.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Anhang, Seite 21',
              geltung: 'Abnahme',
              text: 'Zur Abnahme bringen Sie den Generalschlüssel mit Anhänger und Ring und den einzubauenden Profilhalbzylinder Ihrer Gebäudeschließung mit, Länge 30 bis 45 Millimeter.',
              belege: ['in-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Legen Sie die Schließanlage so an, dass ein einziger Generalschlüssel alle Zugänge der Feuerwehr schließt. Dann genügt im Depot der eine Schlüssel, den die Richtlinie bevorzugt, und Farbmarken an den Schlössern entfallen. Anhänger und Ring verlangt die Abnahme trotzdem.',
        },
      ],
    },
    {
      id: 'zugaenge-ingolstadt',
      titel: 'Schiebetür mit Schlüsselschalter, Zugangstür von beiden Seiten sperrbar: was der Generalschlüssel können muss',
      lead: 'Der Schlüssel aus dem Depot soll der Feuerwehr jeden Weg zu den Brandmeldern öffnen, ohne Gewalt. Daraus leitet die Richtlinie Anforderungen an Türen und Zylinder ab.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Anschaltrichtlinie der Region 10, Abschnitt 2 „Allgemeine Betriebsbedingungen“, Stand 05/2011.',
          regeln: [
            {
              fundstelle: 'Abschnitt 2.7, Seite 6',
              geltung: 'Zutritt',
              text: 'Alle Brandmelder und alle Räume mit selbsttätiger Löschanlage müssen im Alarmfall mit einem Schlüssel aus dem Depot ohne Gewalt erreichbar sein.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.7, Seite 6',
              geltung: 'Automatiktüren',
              text: 'Ist eine elektrische Schiebetür der einzige Weg hinein, verlangt die Richtlinie dort einen eigenen Schlüsselschalter, gekennzeichnet für die Feuerwehr und mit deutlicher Drehrichtung für „Auf“ und „Zu“. In ihm sitzt ein Zylinder, der zum Generalhauptschlüssel passt.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.7, Seite 6',
              geltung: 'Stellung „Auf“',
              text: 'In dieser Stellung öffnet die Tür und bleibt offen, bis der Schalter auf „Zu“ steht. Auch ohne Strom darf der Zugang nicht versperrt sein.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.7, Seite 6',
              geltung: 'Zugangstüren',
              text: 'Fluchtwege sind zugleich Angriffswege der Feuerwehr. Wo der Einsatzplan eine Tür als Zugang zeigt, muss ihr Schloss innen wie außen mit dem Generalschlüssel zu sperren sein.',
              belege: ['in-tab'],
            },
            {
              fundstelle: 'Abschnitt 2.9, Seite 6',
              geltung: 'Ansprechpartner',
              text: 'Der Betreiber benennt mindestens drei Mitarbeiter, die schlüsselberechtigt sind und Meldergruppen außer Betrieb nehmen dürfen, und zwar spätestens eine Woche vor der Abnahme.',
              belege: ['in-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Der Zylinder im Schlüsselschalter einer Schiebetür ist ein gewöhnlicher Teil Ihrer Generalschließung. Nehmen Sie ihn in die Bestellung auf, ebenso jeden Zylinder einer Zugangstür, der künftig von beiden Seiten schließen soll.',
        },
      ],
    },
    {
      id: 'bedienfeld-ingolstadt',
      titel: 'Bedienfeld und Anzeigetableau mit der Schließung der Feuerwehr: Freigabe vor der Abnahme',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für das Feuerwehr-Bedienfeld und für ein Anzeigetableau ist je ein Halbzylinder mit der Schließung der zuständigen Feuerwehr vorzusehen, im Landkreis mit der des Landkreises.',
              belege: ['in-tab'],
            },
            {
              text: 'Diese Schließung muss bei der zuständigen Brandschutzdienststelle freigegeben werden. Einen Antrag dafür nennt die Richtlinie als Anlage I.',
              belege: ['in-tab'],
            },
            {
              text: 'Eine Woche vor der Abnahme müssen die Zylinder für Bedienfeld, Depot und Freischaltelement vorhanden sein. Bis dahin sind der Dienststelle auch die Schlüsselabtrittserklärung und die übrigen Bestätigungen vorzulegen.',
              belege: ['in-tab'],
            },
            {
              text: 'Das Depot darf die Feuerwehr nur öffnen, nachdem die Übertragungseinrichtung zur Integrierten Leitstelle Ingolstadt ausgelöst hat. Einbruch- oder Sabotagealarm darf diese Einrichtung nicht auslösen.',
              belege: ['in-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Zylinder mit der Schließung der Feuerwehr liefern wir nicht, ihre Schließung gibt die Brandschutzdienststelle auf Antrag frei. Von uns kommt der Halbzylinder fürs Depot aus Ihrer eigenen Anlage.',
        },
      ],
    },
    {
      id: 'fehlalarm-ingolstadt',
      titel: 'Halbzug, Löschzug, Löschzug mit Inspektionsdienst und Freiwilliger Feuerwehr: die Fehlalarm-Pauschalen seit Januar 2026',
      lead: 'Seit dem 1. Januar 2026 gilt in Ingolstadt eine neue Kostenersatzsatzung der Feuerwehren. Sie hat die Satzung von 2001 abgelöst.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Das Ausrücken nach einem Fehlalarm ist eine Pflichtleistung, für die die Stadt Aufwendungsersatz verlangt. Der Anspruch entsteht schon mit dem Ausrücken.',
              belege: ['in-fwks'],
            },
            {
              text: 'Der Betrag wird einen Monat nach Bekanntgabe des Bescheids fällig. Ist die Leistung umsatzsteuerpflichtig, kommt die Steuer hinzu.',
              belege: ['in-fwks'],
            },
          ],
        },
        {
          art: 'zahlen',
          hinweis: 'Feuerwehraufwendungs- und Kostenersatzsatzung der Stadt Ingolstadt vom 08.12.2025, Anlage, Nummern 4 und 5.',
          eintraege: [
            {
              art: 'fehlalarm',
              zahl: '656,50',
              einheit: 'Euro je Einsatz nach Fehlalarm einer privaten Brandmeldeanlage, Halbzug',
              text: 'Rückt ein Löschzug aus, sind es 908,90 Euro. Mit Inspektionsdienst und Freiwilliger Feuerwehr steigt die Pauschale auf 1.239,50 Euro.',
              belege: ['in-fwks'],
            },
            {
              art: 'beratung',
              zahl: '69,00',
              einheit: 'Euro je Stunde für Beratung im vorbeugenden Brand- und Gefahrenschutz',
              text: 'Auch die Durchsicht von Unterlagen zählt dazu. Für einen Ortstermin kommen pauschal 58,00 Euro für die Fahrt hinzu.',
              belege: ['in-fwks'],
            },
          ],
        },
      ],
    },
    {
      id: 'altstadt-ingolstadt',
      titel: 'Ensemble mit über fünfhundert Baudenkmälern, Fassadensatzung von 1995 auch für den Anstrich: die Altstadt',
      lead: 'Das gesamte Altstadtbild mit seinen Festungsanlagen steht als Ensemble unter Denkmalschutz. Für Putz und Farbe der Fassaden gibt es zusätzlich eine Satzung von 1995.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Das Altstadtbild mit seinen Festungsanlagen ist als Ensemble nach Art. 1 Abs. 3 des Denkmalschutzgesetzes ausgewiesen. Innerhalb der mittelalterlichen Stadtmauer stehen über 500 Einzelbaudenkmäler, die meisten davon Bürgerhäuser.',
              belege: ['in-denkmal'],
            },
            {
              text: 'Wer an einem Baudenkmal etwas ändert oder in seiner Nähe baut und damit sein Erscheinungsbild berühren kann, braucht eine Erlaubnis nach Art. 6. Vor baulichen Maßnahmen empfiehlt die Stadt, frühzeitig mit ihrer Unteren Denkmalschutzbehörde Kontakt aufzunehmen.',
              belege: ['in-denkmal'],
            },
            {
              text: 'Nach der Fassadensatzung für die Altstadt brauchen Verkleidung, Verputz und Farbanstrich baulicher Anlagen eine Genehmigung der Stadt. Für die Genehmigung sind das Material anzugeben und ein Farb- oder Putzmuster vorzulegen.',
              belege: ['in-fassade'],
            },
            {
              text: 'Wird ein Anstrich erneuert, dann auf der ganzen Fläche der Fassade; Ausbesserungen in gleicher Farbe und gleichem Material bleiben erlaubt. Haustüren, Tore und Einfriedungen nennt die Satzung nicht eigens.',
              belege: ['in-fassade'],
            },
            {
              text: 'Als Grundlage nennt die Satzung Art. 91 der Bayerischen Bauordnung in der Fassung von 1997. Ob ihr Genehmigungsvorbehalt neben der heutigen Bauordnung unverändert gilt, haben wir nicht geprüft.',
              belege: ['in-fassade'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ist das Haus ein Baudenkmal, fragen Sie vor dem Tausch der Haustür bei der Unteren Denkmalschutzbehörde nach der Erlaubnis. Müssen dabei Putz oder Anstrich erneuert werden, klären Sie mit der Stadt auch die Fassadensatzung. Den bloßen Austausch eines Zylinders in einer bestehenden Tür erwähnt die Satzung nicht.',
        },
      ],
    },
    {
      id: 'gwg-ingolstadt',
      titel: 'Rund 3.800 Garagen und Tiefgaragenplätze, gut zweihundert neue Wohnungen in der Prognose für 2026: die GWG im Beteiligungsbericht',
      lead: 'An der Gemeinnützigen Wohnungsbaugesellschaft Ingolstadt hält die Stadt gut drei Viertel der Stimmrechte. Ihre Leistungsdaten stehen im Beteiligungsbericht 2026.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Beteiligungsbericht 2026 der Stadt Ingolstadt, Leistungsdaten und Bauleistung der GWG, Seiten 148 und 149; Werte für das Geschäftsjahr 2025.',
          eintraege: [
            {
              art: 'garagen',
              zahl: '3.839',
              einheit: 'Garagen und Tiefgaragenplätze',
              text: 'Im Jahr davor meldete die GWG 3.866. Dazu kommen 2.182 oberirdische Stellplätze und 97 gewerbliche Einheiten.',
              belege: ['in-bb'],
              folge: 'Garagen und Tiefgaragen eines großen Bestands lassen sich in die Schließanlage der Häuser einbinden, sodass ein Schlüssel Haus und Stellplatz öffnet.',
            },
            {
              art: 'wohnungen',
              zahl: '7.710',
              einheit: 'Mietwohnungen, davon 4.192 öffentlich gefördert',
              text: 'Die Fluktuationsquote lag bei 4,16 Prozent. Rechnerisch wechselt damit etwa bei jeder vierundzwanzigsten Wohnung im Jahr der Mieter.',
              belege: ['in-bb'],
              folge: 'Kommt beim Auszug nicht jeder Schlüssel zurück, lässt sich der Zylinder dieser einen Wohnungstür ersetzen, sofern die Anlage dafür ausgelegt ist.',
            },
            {
              art: 'neubau',
              zahl: '204',
              einheit: 'fertiggestellte Wohneinheiten in der Prognose für 2026',
              text: 'Im Jahr 2025 wurde ein Neubau mit 15 Wohnungen bezogen.',
              belege: ['in-bb'],
            },
          ],
        },
      ],
    },
    {
      id: 'stellen-ingolstadt',
      titel: 'Wer in Ingolstadt Depot und Schließung abnimmt, Fehlalarme abrechnet und Fassaden genehmigt',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Stellen in Ingolstadt',
          eintraege: [
            {
              thema: 'Depot, Feuerwehrschließung, Abnahme der Brandmeldeanlage',
              stelle: 'Brandschutzdienststelle der Stadt Ingolstadt im Amt für Brand- und Katastrophenschutz',
              hinweis: 'Legt den Standort des Depots vor dem Einbau fest und gibt die Schließung der Feuerwehr frei.',
              belege: ['in-tab'],
            },
            {
              thema: 'Aufschaltung auf die Leitstelle',
              stelle: 'Integrierte Leitstelle Ingolstadt über den zuständigen Konzessionär',
              hinweis: 'Den Antrag braucht die Leitstelle spätestens acht Wochen vor dem gewünschten Aufschalttermin.',
              belege: ['in-tab'],
            },
            {
              thema: 'Kosten nach Fehlalarm, Beratung zum Brandschutz',
              stelle: 'Stadt Ingolstadt',
              hinweis: 'Rechnet nach der Kostenersatzsatzung ab, die seit dem 1. Januar 2026 gilt.',
              belege: ['in-fwks'],
            },
            {
              thema: 'Erlaubnis an Baudenkmälern, Putz und Anstrich in der Altstadt',
              stelle: 'Stadt Ingolstadt als Untere Denkmalschutzbehörde und Satzungsgeberin',
              hinweis: 'Berät vor baulichen Maßnahmen. Die Fassadensatzung von 1995 nennt sie als Genehmigungsstelle für Putz und Anstrich in der Altstadt.',
              belege: ['in-denkmal', 'in-fassade'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-ingolstadt',
      titel: 'Für Ingolstadt bestellen: Depot-Halbzylinder, Generalschlüssel und Zylinder für Schlüsselschalter',
      lead: 'Halbzylinder und Generalschlüssel aus einer Schließanlage fertigen wir erst, wenn die Sicherungskarte dieser Anlage vorliegt. Zylinder mit der Schließung der Feuerwehr gehören nicht dazu.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-ingolstadt',
      titel: 'Versand an die Donau: Zylinder, Generalschlüssel und ganze Anlagen per Paket nach Ingolstadt',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'in-tab',
      titel: 'Anschaltrichtlinie für Brandmeldeanlagen der Feuerwehren in der Region 10 im Bereich der Integrierten Leitstelle Ingolstadt',
      herausgeber: 'Feuerwehren der Region 10 im Bereich der Integrierten Leitstelle Ingolstadt',
      url: 'https://ndsob.feuerwehren.bayern/media/filer_public/75/aa/75aabf0b-b68f-4e55-b429-cb15400a3b84/anschlussrichtlinie_tab_bma_region_10.pdf',
      stand: 'Stand 05/2011, gültig seit 01.05.2011',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Bereich der Integrierten Leitstelle Ingolstadt',
    },
    {
      id: 'in-fwks',
      titel: 'Satzung über Aufwendungs- und Kostenersatz für Einsätze und andere Leistungen der Feuerwehren der Stadt Ingolstadt (FwKS)',
      herausgeber: 'Stadt Ingolstadt',
      url: 'https://www.ingolstadt.de/loadDocument.phtml?FID=465.1118.1&Ext=PDF',
      stand: 'Satzung vom 08.12.2025, Amtsblatt Nr. 53 vom 17.12.2025, in Kraft seit 01.01.2026',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Ingolstadt',
    },
    {
      id: 'in-fassade',
      titel: 'Satzung über die Zulässigkeit von Verkleidung, Verputz und Farbanstrich an baulichen Anlagen innerhalb des Altstadtgebietes der Stadt Ingolstadt',
      herausgeber: 'Stadt Ingolstadt',
      url: 'https://www.ingolstadt.de/loadDocument.phtml?FID=465.1132.1&Ext=PDF',
      stand: 'Satzung vom 03.08.1995, geändert am 30.05.2001, in Kraft seit 01.01.2002',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Altstadt Ingolstadt',
    },
    {
      id: 'in-denkmal',
      titel: 'Denkmalpflege',
      herausgeber: 'Stadt Ingolstadt',
      url: 'https://www.ingolstadt.de/Kultur/Geschichte-Brauchtum/Denkmalpflege/',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'in-bb',
      titel: 'Beteiligungsbericht 2026. Die städtischen Unternehmen im Überblick',
      herausgeber: 'Stadt Ingolstadt',
      url: 'https://www.ingolstadt.de/media/custom/3052_1116_1.PDF',
      stand: 'Oktober 2026, Werte für das Geschäftsjahr 2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
