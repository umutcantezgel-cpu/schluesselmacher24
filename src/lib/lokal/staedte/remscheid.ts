/*
 * Hub Remscheid (Welle 14 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-remscheid.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein. Hersteller des Depotschlosses und Konzessionär sind nach R12 weggelassen.
 *
 * Gliederung für Remscheid: Die Anschaltbedingungen der Feuerwehr zählen jedes Schloss einzeln auf und sagen, wer es
 * liefert und bezahlt. Daran hängt die Seite: zuerst diese Liste, dann das Depot im Einzelnen, die Sperren an der
 * Zufahrt, die beiden Gestaltungssatzungen der Denkmalbereiche Lennep und Lüttringhausen im Vergleich, die Entgelte
 * der Feuerwehr von 2023 und der Bestand der städtischen Beteiligung GEWAG. Angaben zur Erreichbarkeit von
 * Betreibern aus Ziffer 10.1 der Anschaltbedingungen bleiben weg, die Seite nennt keine Fristen dieser Art.
 */

import type { StadtHub } from '../typen';

const FW = 'https://www.remscheid.de/dienstleistungen-service/service/feuerwehr/gefahrenvorbeugung.php.media';
const DENKMAL = 'https://www.remscheid.de/wirtschaft-stadtentwickung/baudenkmaeler/download-pool-denkmalschutz';

export const REMSCHEID: StadtHub = {
  slug: 'remscheid',
  gemeindeschluessel: '05120000',
  stand: '2026-12-13',
  titel: 'Depotschloss vom Betreiber, Feuerwehrzylinder von der Feuerwehr, Holztür in Lennep: Remscheider Vorgaben',
  kurzantwort:
    'Fürs Feuerwehr-Schlüsseldepot stellt in Remscheid der Betreiber das Schloss und die Halbzylinder seiner Schließanlage, die Zylinder der „Schließanlage Feuerwehr“ liefert die Feuerwehr gegen Rechnung. In {werkstatt} bauen wir die einseitigen Halbzylinder Ihrer eigenen Schließung, Nachschlüssel nur nach Vorlage der Sicherungskarte; die Feuerwehrzylinder bleiben Sache der Feuerwehr.',
  informationsgewinn: [
    'Welche Schlösser und Zylinder die Remscheider Anschaltbedingungen in Abschnitt 8 unterscheiden und wer jedes Teil liefert und bezahlt.',
    'Dass auch das Gebäudefunkbedienfeld der Objektfunkanlage einen Halbzylinder der Feuerwehr bekommt, den die Stadt auf Kosten des Betreibers stellt.',
    'Was im Remscheider Depot erlaubt ist, wann die grüne Kennleuchte ausgehen darf und welche drei Papiere am Abnahmetag unterschrieben werden.',
    'Mit welchen drei Werkzeugen die Feuerwehr Sperren an Zufahrten öffnen können muss und wo eine Tandemschließung im Feuerwehrplan steht.',
    'Wie sich die Gestaltungssatzungen von Lennep und Lüttringhausen bei Haustür, Farbe, alten Beschlägen und Zäunen unterscheiden.',
    'Was die Feuerwehr seit Juli 2023 für Abnahme, Prüfung und Schlosstausch am Depot berechnet.',
    'Wie viele Wohnungen, Garagen und Mieterwechsel die städtische Beteiligung GEWAG für 2024 meldet.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'lieferung-remscheid',
      titel: 'Depotschloss und Objektzylinder vom Betreiber, Feuerwehrzylinder von der Stadt: wer in Remscheid was liefert',
      lead: 'Die Technischen Anschaltbedingungen der Feuerwehr Remscheid zählen in Abschnitt 8 die Schlösser für Depot, Freischaltelement, Bedienfeld und weitere Schlüsselkästen auf. Daraus ergibt sich, was Sie selbst besorgen und was die Feuerwehr liefert.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Schlösser und Zylinder an Brandmeldeanlage, Depot und Objektfunk',
          spalten: ['Wo', 'Was', 'Wer liefert'],
          zeilen: [
            {
              zellen: ['Feuerwehr-Schlüsseldepot', 'ein Doppelbartschloss mit der Schließung „Feuerwehr Remscheid“', 'der Betreiber'],
              belege: ['rs-tab'],
            },
            {
              zellen: [
                'Feuerwehr-Schlüsseldepot',
                'Profilhalbzylinder der Objektschließung und Ringe mit höchstens drei Schlüsseln',
                'der Betreiber',
              ],
              belege: ['rs-tab'],
            },
            {
              zellen: [
                'Freischaltelement und Feuerwehrbedienfeld',
                'je ein Profilhalbzylinder der „Schließanlage Feuerwehr“',
                'die Feuerwehr, in Rechnung gestellt dem Betreiber',
              ],
              belege: ['rs-tab'],
            },
            {
              zellen: [
                'kleine Schlüsseldepots für Tore, Türen und Schranken',
                'ein Profilhalbzylinder der „Schließanlage Feuerwehr“',
                'die Feuerwehr, in Rechnung gestellt dem Betreiber',
              ],
              belege: ['rs-tab'],
            },
            {
              zellen: [
                'Steuerungen von Toranlagen und Rolltoren, Sicherungen etwa an Aufstiegshilfen oder Bodenplatten',
                'ein Profilhalbzylinder der „Schließanlage Feuerwehr“',
                'die Feuerwehr, in Rechnung gestellt dem Betreiber',
              ],
              belege: ['rs-tab'],
            },
            {
              zellen: [
                'Gebäudefunkbedienfeld der Objektfunkanlage',
                'ein Halbzylinder mit der Schließung Feuerwehr Remscheid',
                'die Stadt, auf Kosten der Betreiberfirma',
              ],
              belege: ['rs-objektfunk'],
            },
          ],
          fussnote:
            'In einen Profilhalbzylinder steckt man den Schlüssel nur von einer Seite. Mit dem Freischaltelement außen am Gebäude löst die Feuerwehr die Brandmeldeanlage aus, damit sich das Depot öffnet. Am Feuerwehrbedienfeld bedient sie die Anlage.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wer Profilzylinder bei der Feuerwehr bestellt, muss das Objekt und die Anschrift des Rechnungsempfängers angeben. Einen Schlüssel zum Depot oder zur „Schließanlage Feuerwehr Remscheid“ erhält der Betreiber nicht.',
              belege: ['rs-tab'],
            },
            {
              text: 'Wird die Feuerwehrschließung erneuert, trägt der Betreiber der Brandmeldeanlage die Kosten für den Zylindertausch. Die regelmäßige Prüfung dieser Schließung an Bedienfeld, Anzeigetableau, Depot und Freischaltelement stellt die Feuerwehr gesondert in Rechnung.',
              belege: ['rs-tab'],
            },
            {
              text: 'Auch die Tür zur Sprinklerzentrale muss sich laut Anschaltbedingungen mit den Objektschlüsseln aus dem Depot öffnen lassen.',
              belege: ['rs-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Von dem, was der Betreiber stellt, bestellen Sie bei uns die Halbzylinder Ihrer Objektschließung und die Schlüssel für die Ringe im Depot. Das Doppelbartschloss und alle Zylinder der Feuerwehrschließung kommen nicht von uns.',
        },
      ],
    },
    {
      id: 'depot-remscheid',
      titel: 'Drei Schlüssel je Ring, grüne Kennleuchte, drei Unterschriften: das Remscheider Depot im Einzelnen',
      lead: 'Die Objektschlüssel verwahrt ein Feuerwehr-Schlüsseldepot, eine Art Tresor in der Außenwand. Erst wenn die Brandmeldeanlage auslöst, gibt es die Schlüssel für die Feuerwehr frei.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Ziffern der Technischen Anschaltbedingungen für Brandmeldeanlagen, Stand 02/2021, Merkblatt vom 06.11.2024.',
          regeln: [
            {
              fundstelle: 'Ziffer 4.10',
              geltung: 'Schlüsselsätze',
              text: 'Im Depot sitzen überwachte Halbzylinder der Objektschließung. Je Schlüsselsatz sind höchstens drei Schlüssel an einem festen Ring erlaubt, jeder eindeutig beschildert.',
              belege: ['rs-tab'],
            },
            {
              fundstelle: 'Ziffer 4.10',
              geltung: 'Transponder und Codekarten',
              text: 'Transponder werden fest mit dem Schlüssel verbunden, ihre Batterien jährlich bei der Wartung gewechselt. Codekarten werden ebenso fest verbunden, sonst braucht es ein eigenes Depot für Codekarten.',
              belege: ['rs-tab'],
            },
            {
              fundstelle: 'Ziffer 4.8',
              geltung: 'Kennleuchte',
              text: 'Am Anlaufpunkt der Feuerwehr ist eine grüne Blitzleuchte anzubringen, die man von der öffentlichen Straße sieht. Sie leuchtet nach dem Auslösen und darf erst ausgehen, wenn die Anlage zurückgestellt ist und alle Schlüssel wieder im verschlossenen und verriegelten Depot liegen.',
              belege: ['rs-tab'],
            },
            {
              fundstelle: 'Ziffer 4.9',
              geltung: 'Laufkartenkasten',
              text: 'Die Laufkarten zeigen den Weg zu jedem Melder und liegen in einem verschlossenen Metallkasten. Ihn darf ein Halbzylinder der Objektschließung schließen, an einer ständig besetzten Stelle wie der Pforte darf der verschlossene Kasten entfallen.',
              belege: ['rs-tab'],
            },
            {
              fundstelle: 'Ziffer 10.2',
              geltung: 'Abnahmetag',
              text: 'Unterschrieben werden die „Vereinbarung über den Betrieb eines Feuerwehrschlüsseldepots“, das Protokoll über dessen Inbetriebnahme und eine Betreiberverpflichtungserklärung. Die Vordrucke bringt die Feuerwehr mit.',
              belege: ['rs-tab'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Bei weitläufigen Gebäuden soll jeder Eingang in Absprache mit der Feuerwehr außen einen nummerierten Aufkleber tragen. So kann die Feuerwehr im Einsatz weiteren Kräften einen Angriffsweg zuordnen. Für dieses Konzept hält die Gestaltungsrichtlinie mindestens zwei Generalschlüssel im Depot für sinnvoll.',
              belege: ['rs-plaene'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Bestellen Sie den Halbzylinder für den Laufkartenkasten in derselben Schließanlage und so, dass ihn der Schlüssel aus dem Depot schließt. Dann braucht die Feuerwehr für die Karten keinen weiteren Schlüssel.',
        },
      ],
    },
    {
      id: 'zufahrt-remscheid',
      titel: 'Kette, Pfosten oder elektrisches Tor an der Zufahrt: was die Remscheider Feuerwehr öffnen können muss',
      lead: 'Ziffer 3.11 der Richtlinien über Flächen für die Feuerwehr regelt Sperren in Zu- und Durchfahrten. Sie unterscheidet einfache Sperren, angetriebene Tore und andere Lösungen.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Richtlinien über Flächen für die Feuerwehr Remscheid, Merkblatt vom 06.11.2024.',
          regeln: [
            {
              fundstelle: 'Ziffer 3.11 Buchstabe a',
              geltung: 'Sperrbalken, Ketten, Sperrpfosten',
              text: 'Zulässig sind sie, wenn die Feuerwehr sie mit dem Schlüssel A für Überflurhydranten nach DIN 3223, dem Feuerwehrbeil nach DIN 14924 oder dem Bolzenschneider öffnen kann. Umgelegt oder eingefahren dürfen Sperren höchstens 8 Zentimeter hoch sein.',
              belege: ['rs-flaechen'],
            },
            {
              fundstelle: 'Ziffer 3.11 Buchstabe a',
              geltung: 'Kette und Vorhängeschloss',
              text: 'Für den Bolzenschneider nennt die Richtlinie höchstens 5 Millimeter Materialstärke von Kette oder Vorhängeschloss.',
              belege: ['rs-flaechen'],
            },
            {
              fundstelle: 'Ziffer 3.11 Buchstabe b',
              geltung: 'elektrische oder hydraulische Tore',
              text: 'Wie elektrisch oder hydraulisch betriebene Tür- und Toranlagen im Schadensfall funktionieren, ist mit der Feuerwehr im Einzelnen abzustimmen.',
              belege: ['rs-flaechen'],
            },
            {
              fundstelle: 'Ziffer 3.11 Buchstabe c',
              geltung: 'andere Lösungen',
              text: 'Auch ein Zylinderschloss mit der Schließung der Feuerwehr ist möglich, muss aber vorher mit ihr abgesprochen sein.',
              belege: ['rs-flaechen'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Der Remscheider Leitfaden für Feuerwehrpläne verlangt, Einfriedungen mit Toranlagen einzuzeichnen und auf ihre Schließung hinzuweisen. Er nennt dazu die Tandemschließung.',
              belege: ['rs-leitfaden'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Mit einer Tandemschließung geht ein Tor mit Ihrem Schlüssel und mit dem der Feuerwehr auf. Soll Ihr Hoftor so schließen, klären Sie das mit dem Fachdienst Gefahrenvorbeugung der Feuerwehr, bevor Sie den Zylinder Ihrer Anlage fürs Tor bestellen.',
        },
      ],
    },
    {
      id: 'altstadt-remscheid',
      titel: 'Holztür in Lennep, alte Beschläge an Ort und Stelle in Lüttringhausen: zwei Gestaltungssatzungen im Vergleich',
      lead: 'Für die Denkmalbereiche Lennep und Lüttringhausen gilt je eine Gestaltungssatzung. Die Stadt prüft sie mit der denkmalrechtlichen Erlaubnis, ein eigener Antrag nach der Gestaltungssatzung ist nicht nötig.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Haustüren, Beschläge und Einfriedungen in beiden Ortskernen',
          spalten: ['Thema', 'Stadtkern Lennep, Satzung von 1982', 'Ortskern Lüttringhausen, Satzung von 2001'],
          zeilen: [
            {
              zellen: [
                'Geltung',
                'alle baulichen Maßnahmen, ausdrücklich auch Instandsetzungen und Einfriedungen jeder Art',
                'alles von der Straße Sichtbare, ausdrücklich auch Instandsetzungen; Genehmigung für Maßnahmen am sichtbaren Äußeren',
              ],
              belege: ['rs-lennep', 'rs-luett'],
            },
            {
              zellen: [
                'Haustür, Material',
                'aus Holz',
                'historische Außentüren bleiben erhalten, neue aus Holz; an Gebäuden, die keine Baudenkmäler sind, auch anderer Werkstoff mit gleicher Wirkung',
              ],
              belege: ['rs-lennep', 'rs-luett'],
            },
            {
              zellen: [
                'Türblatt, Farbe',
                'bergischgrün-dunkel gestrichen oder naturbelassen und lasiert',
                'holzfarben dunkel lasiert oder bergischgrün-dunkel, profilierte Leisten auch weiß',
              ],
              belege: ['rs-lennep', 'rs-luett'],
            },
            {
              zellen: [
                'alte Türen, Türdrücker, Beschläge',
                'keine eigene Regel',
                'an Ort und Stelle zu erhalten, wenn sie kulturhistorischen Wert haben',
              ],
              belege: ['rs-lennep', 'rs-luett'],
            },
            {
              zellen: [
                'Zäune',
                'Schmiedeeisen, Gusseisen, Stahl oder Holz, Holzzäune mit gehobelten, senkrechten Latten',
                'aus Holz mit gehobelten, senkrechten Latten',
              ],
              belege: ['rs-lennep', 'rs-luett'],
            },
            {
              zellen: [
                'Garagentore',
                'keine eigene Regel',
                'bergischgrün-dunkel oder schiefergrau, an Baudenkmälern möglichst zweiflügelig aus Holz',
              ],
              belege: ['rs-lennep', 'rs-luett'],
            },
          ],
          fussnote: 'Bergischgrün-dunkel entspricht laut Lüttringhauser Satzung RAL 6004, schiefergrau RAL 7015.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In Lüttringhausen richtet sich eine erneuerte Holztür nach dem Befund oder nach den überlieferten Türen der näheren Umgebung. Glas im Türblatt ist im oberen Drittel erlaubt.',
              belege: ['rs-luett'],
            },
            {
              text: 'Die Denkmalbereichssatzung für Lüttringhausen hebt die hölzernen Türblätter als schützenswert hervor, die stark profiliert und teils mit aufwendigem Zierwerk versehen sind. Jede Maßnahme im Denkmalbereich braucht die Erlaubnis nach § 9 Denkmalschutzgesetz NRW.',
              belege: ['rs-dbs-luett', 'rs-denkmal'],
            },
            {
              text: 'Wer gegen die Lüttringhauser Gestaltungssatzung verstößt, handelt ordnungswidrig und riskiert laut Satzung bis zu 50.000 Euro Geldbuße.',
              belege: ['rs-luett'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Hat eine alte Lüttringhauser Haustür schon einen Profilzylinder, bleiben Drücker und Beschlag beim Wechsel an ihrem Platz. Fragen Sie vor jedem Eingriff an Schloss oder Beschlag die Denkmalbehörde.',
        },
      ],
    },
    {
      id: 'entgelte-remscheid',
      titel: 'Stundensatz für Abnahme und Schlosstausch am Depot: was die Remscheider Satzungen von 2023 berechnen',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Satzung über Gebühren der Brandverhütungsschau vom 20.06.2023 und Kostentarif der Satzung über Kostenersatz und Entgelte, beide im Amtsblatt vom 21.06.2023. Welche der beiden Abrechnungen im Einzelfall gilt, sagt Ihnen die Feuerwehr.',
          eintraege: [
            {
              art: 'stundensatz',
              zahl: '85,00',
              einheit: 'Euro je Stunde und eingesetzter Person',
              text: 'So berechnet die Feuerwehr die Abnahme von Brandmeldeanlage und Depot, die regelmäßige Prüfung des Depots und den Austausch oder Einbau von Schlüsseln und Schlössern. Berechnet wird mindestens eine Stunde, danach jede angefangene Viertelstunde mit 21,25 Euro.',
              belege: ['rs-gebuehren'],
            },
            {
              art: 'zylindereinbau',
              zahl: '10',
              einheit: 'Prozent Verwaltungsaufschlag auf den Einbau von Schließzylindern',
              text: 'Tarifstelle 243 rechnet den Einbau nach tatsächlichem Aufwand samt Auslagen ab. Für jeden Feuerwehrmann nennt der Tarif zusätzlich 7,50 Euro je angefangene Viertelstunde.',
              belege: ['rs-kosten'],
            },
            {
              art: 'fehlalarm',
              zahl: '589 bis 1.227',
              einheit: 'Euro Kostenersatz für eine nicht bestimmungsgemäße Auslösung der Brandmeldeanlage',
              text: 'Der Betrag hängt von der Alarmierungsgruppe der Anlage ab. Leitet ein Sicherheitsdienst eine Brandmeldung ungeprüft weiter, verlangt die Stadt von ihm 979 Euro.',
              belege: ['rs-kosten'],
            },
          ],
        },
      ],
    },
    {
      id: 'bestand-remscheid',
      titel: 'Sechstausend Wohnungen, knapp zweitausend Garagen und Stellplätze: der Bestand der GEWAG zum Jahresende 2024',
      lead: 'An der GEWAG Wohnungsaktiengesellschaft Remscheid ist die Stadt beteiligt. Die Zahlen für 2024 nennt der städtische Beteiligungsbericht.',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '6.045',
              einheit: 'Wohnungen am 31.12.2024',
              text: 'Hinzu zählt der Bericht 80 Einheiten für Gewerbe und 1.972 Garagen beziehungsweise Stellplätze.',
              belege: ['rs-gewag'],
            },
            {
              art: 'wechsel',
              zahl: '367',
              einheit: 'Wohnungswechsel bei der GEWAG im Berichtsjahr 2024',
              text: 'Die Fluktuationsrate, also der Anteil der Wohnungen mit neuem Mieter im Jahr, lag bei 6,1 Prozent. Bei Mieterwechseln hat die GEWAG 330 Wohnungen saniert und dabei unter anderem Türen erneuert.',
              belege: ['rs-gewag'],
              folge: 'Kommt bei einem Mieterwechsel eine neue Wohnungstür, lässt sich ihr Zylinder meist in die bestehende Hausschließanlage einfügen, sofern die Anlage erweiterbar ist. Bestellen kann ihn nur, wer die Sicherungskarte dieser Anlage vorlegt.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-remscheid',
      titel: 'Bestellweg für Remscheid: Halbzylinder fürs Depot und Schlüssel für den festen Ring',
      lead: 'Nur wer die Sicherungskarte der Anlage vorlegt, bekommt bei uns Nachschlüssel oder weitere Zylinder dazu. So bleibt die Bestellung beim Eigentümer der Schließanlage.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-remscheid',
      titel: 'Von der Werkbank ins Bergische Land: Lieferung von Zylindern und Schlüsseln nach Remscheid',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'rs-tab',
      titel: 'Merkblatt Feuerwehr Remscheid: Technische Anschaltbedingungen für Brandmeldeanlagen',
      herausgeber: 'Stadt Remscheid, Fachdienst Gefahrenvorbeugung der Feuerwehr',
      url: `${FW}/46955/Merkblatt-Technische-Anschaltbedingungen-fuer-Brandmeldeanlagen.pdf`,
      stand: 'Stand 02/2021, Verfassungsdatum 06.11.2024',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Remscheid',
    },
    {
      id: 'rs-objektfunk',
      titel: 'Anforderungen an Objektfunkanlagen',
      herausgeber: 'Stadt Remscheid, Feuerwehr',
      url: `${FW}/47851/Anforderungen-an-Objektfunkanlagen_V-1_6.pdf`,
      stand: 'Version V1.6, 06/2024',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Remscheid',
    },
    {
      id: 'rs-plaene',
      titel: 'Merkblatt Feuerwehr Remscheid: Gestaltungsrichtlinie für Feuerwehrpläne',
      herausgeber: 'Stadt Remscheid, Fachdienst Gefahrenvorbeugung der Feuerwehr',
      url: `${FW}/46950/Merkblatt-Gestaltungsrichtlinie-fuer-Feuerwehrplaene.pdf`,
      stand: 'Verfassungsdatum 13.11.2024, Anhang „Kennzeichnung von Zugängen für die Feuerwehr“ vom 05.12.2024',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Remscheid',
    },
    {
      id: 'rs-leitfaden',
      titel: 'Merkblatt Feuerwehr Remscheid: Leitfaden für Ersteller von Feuerwehrplänen',
      herausgeber: 'Stadt Remscheid, Fachdienst Gefahrenvorbeugung der Feuerwehr',
      url: `${FW}/53483/Merkblatt-Checkliste-fuer-ersteller-von-Feuerwehrplaenen.pdf`,
      stand: 'Verfassungsdatum im Kopf 23.11.2026, am Ende 23.11.2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Remscheid',
    },
    {
      id: 'rs-flaechen',
      titel: 'Merkblatt Feuerwehr Remscheid: Richtlinien über Flächen für die Feuerwehr',
      herausgeber: 'Stadt Remscheid, Fachdienst Gefahrenvorbeugung der Feuerwehr',
      url: `${FW}/46953/Merkblatt-Richtlinien-ueber-Flaechen-fuer-die-Feuerwehr-Remscheid.pdf`,
      stand: 'Verfassungsdatum 06.11.2024',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Remscheid',
    },
    {
      id: 'rs-lennep',
      titel: 'Satzung zum Schutz und zur erhaltenden Erneuerung für den Stadtkern von Remscheid-Lennep (Gestaltungssatzung)',
      herausgeber: 'Stadt Remscheid',
      url: `${DENKMAL}/Gestaltungssatzung-Lennep.pdf`,
      stand: 'vom 23.03.1982, Änderungen zuletzt durch Satzung vom 02.01.2002',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadtkern Lennep',
    },
    {
      id: 'rs-luett',
      titel: 'Gestaltungssatzung für den historischen Ortskern Remscheid-Lüttringhausen',
      herausgeber: 'Stadt Remscheid',
      url: `${DENKMAL}/Gestaltungssatzung-Luettringhausen.pdf`,
      stand: 'Ratsbeschluss 02.04.2001, in Kraft seit 16.05.2001',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Ortskern Lüttringhausen',
    },
    {
      id: 'rs-dbs-luett',
      titel: 'Denkmalbereichssatzung für den historischen Ortskern Remscheid-Lüttringhausen',
      herausgeber: 'Stadt Remscheid',
      url: 'https://www.remscheid.de/vv/medien/dokumente-import-vom-altsystem/medienpool.dokumente.050.ortsrecht/0.03_6062_Denkmalbereichssatzung_Ortskern_Luettringhausen.pdf',
      stand: 'vom 27.02.2003, in Kraft seit 11.03.2003, zuletzt geändert durch Satzung vom 06.03.2015',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Ortskern Lüttringhausen',
    },
    {
      id: 'rs-denkmal',
      titel: 'Denkmalbereiche',
      herausgeber: 'Stadt Remscheid',
      url: 'https://www.remscheid.de/wirtschaft-stadtentwickung/baudenkmaeler/denkmalbereiche.php',
      abgerufen: '2026-12-13',
      art: 'seite',
      gebiet: 'Stadt Remscheid',
    },
    {
      id: 'rs-gebuehren',
      titel: 'Satzung über die Erhebung von Gebühren für die Durchführung der Brandverhütungsschau und Entgelte für sonstige brandschutztechnische Leistungen in der Stadt Remscheid',
      herausgeber: 'Stadt Remscheid',
      url: 'https://www.remscheid.de/politik-verwaltung/ortsrecht/download-pool/0.03_373_Brandverhuetungsschau_Gebuehren.pdf',
      stand: 'vom 20.06.2023, in Kraft seit 01.07.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Remscheid',
    },
    {
      id: 'rs-kosten',
      titel: 'Satzung über den Kostenersatz und Entgelte für Leistungen der Feuerwehr der Stadt Remscheid, mit Kostentarif',
      herausgeber: 'Stadt Remscheid',
      url: 'https://www.remscheid.de/neuigkeiten-wissenswertes/amtsblatt/download-pool/Amtsblatt-Sonderausgabe-vom-21.Juni-2023.pdf',
      stand: 'vom 20.06.2023, Amtsblatt Sonderausgabe vom 21.06.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Remscheid',
    },
    {
      id: 'rs-gewag',
      titel: 'Beteiligungsbericht 2024, Abschnitt GEWAG Wohnungsaktiengesellschaft Remscheid',
      herausgeber: 'Stadt Remscheid',
      url: 'https://www.remscheid.de/politik-verwaltung/finanzen/staedtische-beteiligungen/index.php.media/51280/Beteiligungsbericht_2024.pdf',
      stand: 'Geschäftsjahr 2024, S. 158 bis 160',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Remscheid',
    },
  ],
};
