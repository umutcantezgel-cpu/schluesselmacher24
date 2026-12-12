/*
 * Hub Wiesbaden (Welle 1 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-wiesbaden.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Wiesbaden: Anschlussbedingungen der Feuerwehr Wiesbaden sind öffentlich nicht auffindbar. Die Stadt
 * beschreibt dafür ausführlich, wann Arbeiten an Kulturdenkmälern eine Genehmigung brauchen, und nennt Türen
 * ausdrücklich. In Wiesbaden stehen ganze Stadtteile als Gesamtanlage unter Schutz. Deshalb vorn Gesamtanlage und
 * Antrag mit Schritten, dann die hessischen Türregeln für Versammlungsstätten, belegte Bestände, Bestellung, Umland.
 */

import type { StadtHub } from '../typen';

export const WIESBADEN: StadtHub = {
  slug: 'wiesbaden',
  gemeindeschluessel: '06414000',
  stand: '2026-12-12',
  titel: 'Schlösser und Schließanlagen für Wiesbaden, auch an Kulturdenkmälern',
  kurzantwort:
    'In Wiesbaden stehen die Innenstadt, die Kuranlagen und die Villengebiete als Gesamtanlagen unter Denkmalschutz, und an Kulturdenkmälern braucht nach Angabe der Stadt schon das Erneuern einer Tür eine denkmalrechtliche Genehmigung. Wie der Antrag läuft, steht auf dieser Seite, Zylinder, Schlösser und Schließanlagen liefern wir aus unserer Werkstatt in {werkstatt} per Versand.',
  informationsgewinn: [
    'Der Wiesbadener Antrag auf denkmalrechtliche Genehmigung in Schritten: Beratung, Frist, Unterlagen, Farben in den Plänen, Genehmigung nach Fristablauf, mit Quelle der Stadt.',
    'Was eine Gesamtanlage nach Hessischem Denkmalschutzgesetz ist und welche Wiesbadener Gebiete die Stadt als Beispiel nennt.',
    'Die Türregeln der Hessischen Versammlungsstättenrichtlinie mit Fundstelle und ihrer Folge für Schlösser in Rettungswegen.',
    'Was sich mit dem neuen Hessischen Denkmalschutzgesetz ab 1. Januar 2027 für Türen in Gesamtanlagen und für die Fristen ändert, nach Ministerium und amtlicher Synopse.',
    'Belegte Zahlen zu Wiesbadener Wohnhäusern und zur GWW mit ihrer Folge für Zylinder und Schließanlagen.',
  ],
  kopfzeichnung: 'umland',
  umland: {
    radiusKm: 25,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'gesamtanlagen',
      titel: 'Denkmalschutz in Wiesbaden: ganze Stadtteile als Gesamtanlage',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Gesamtanlagen sind flächenhafte Kulturdenkmäler aus vielen baulichen Anlagen mit ihren Grün-, Frei- und Wasserflächen. Als Beispiele in Wiesbaden nennt die Stadt die Innenstadt, die Kuranlagen, die Villengebiete und die historischen Ortskerne der meisten Vororte.',
              belege: ['wi-genehmigung'],
            },
            {
              text: 'Beeinträchtigt eine Arbeit die Gesamtanlage nur unerheblich oder nur vorübergehend, in der Substanz wie in der Wirkung, muss die Behörde sie genehmigen (§ 18 Abs. 4 HDSchG in der Fassung von 2016).',
              belege: ['he-hdschg'],
            },
            {
              text: 'Ob ein Gebäude unter das Denkmalschutzgesetz fällt, erfahren Sie beim Landesamt für Denkmalpflege Hessen oder bei der Unteren Denkmalschutzbehörde. In Wiesbaden ist das die Abteilung Denkmalschutz und Denkmalpflege der Bauaufsicht.',
              belege: ['wi-genehmigung', 'wi-zustaendig'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Für Schließtechnik heißt das: Auch ein Haus, das nicht als einzelnes Denkmal bekannt ist, kann Teil einer Gesamtanlage sein. Fragen Sie vor jeder Arbeit an der Haustür nach, auch wenn nur ein Zylinder oder ein Beschlag neu kommen soll.',
        },
        {
          art: 'zwischentitel',
          text: 'Neues Denkmalschutzgesetz ab 1. Januar 2027',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Der Hessische Landtag hat am 10. Juni 2026 ein neues Denkmalschutzgesetz beschlossen. Das zuständige Ministerium nennt den 1. Januar 2027 als geplanten Beginn.',
              belege: ['he-hdschg-faq'],
            },
            {
              text: 'Nach der neuen Fassung brauchen Arbeiten in einer Gesamtanlage keine Genehmigung mehr, wenn sie weder das äußere Erscheinungsbild noch die für den Erhalt nötige Substanz berühren. Als Beispiel nennt die Begründung den Tausch von Innentüren. Zum äußeren Erscheinungsbild zählt danach die ganze Außenseite des Hauses, nicht nur die Fassade zur Straße.',
              belege: ['he-hdschg-synopse'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für eine Wohnungstür im Treppenhaus eines Hauses, das nur als Teil der Gesamtanlage geschützt ist, kann die Genehmigung ab 2027 entfallen. Die Haustür bleibt Teil der Außenseite. Die neue Ausnahme gilt nach ihrem Wortlaut nur für Maßnahmen in Gesamtanlagen. Bei einzeln geschützten Kulturdenkmälern fragen Sie weiter vorher nach.',
        },
      ],
    },
    {
      id: 'tuer-am-denkmal',
      titel: 'Tür und Schloss am Kulturdenkmal: der Antrag in Wiesbaden',
      lead: 'Die Angaben in diesem Abschnitt stammen von den Seiten der Stadt zur denkmalrechtlichen Genehmigung und zur Beratung.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Als Beispiel für eine genehmigungspflichtige Arbeit nennt die Stadt das Erneuern oder Reparieren von Fenstern, Türen, Wandverkleidungen und Dacheindeckungen. Die Genehmigung kann auch nötig sein, wenn keine Baugenehmigung gebraucht wird, etwa bei Arbeiten im Inneren.',
              belege: ['wi-genehmigung'],
            },
            {
              text: 'Begonnen wird erst, wenn die Genehmigung vorliegt. Wer ohne sie arbeitet, muss nach Angabe der Stadt mit einem Bußgeld rechnen.',
              belege: ['wi-genehmigung'],
            },
          ],
        },
        {
          art: 'schritte',
          titel: 'So läuft der Antrag',
          schritte: [
            {
              titel: 'Beraten lassen',
              text: 'Die Untere Denkmalschutzbehörde berät am Telefon, per Videokonferenz und nach Terminanmeldung in ihren Büros.',
              belege: ['wi-beratung'],
            },
            {
              titel: 'Früh beantragen',
              text: 'Der Antrag soll spätestens drei Monate vor Beginn der Arbeiten bei der Unteren Denkmalschutzbehörde liegen.',
              belege: ['wi-genehmigung'],
            },
            {
              titel: 'Unterlagen beilegen',
              text: 'Dazu gehören ein Übersichts- oder Liegenschaftsplan, aktuelle Fotos, auch von den betroffenen Bauteilen, eine Beschreibung des Ist-Zustands mit Konstruktion, Materialien und Ausstattung und eine Beschreibung der geplanten Arbeit, gegebenenfalls anhand von Angeboten von Fachunternehmen. Stellt nicht die Eigentümerin oder der Eigentümer den Antrag, kommt eine Vollmacht dazu.',
              belege: ['wi-genehmigung'],
            },
            {
              titel: 'Pläne einfärben',
              text: 'In den Plänen werden Abbrüche und auszubauende Teile gelb, neue Teile rot gekennzeichnet.',
              belege: ['wi-genehmigung'],
            },
            {
              titel: 'Frist kennen',
              text: 'Sind die Unterlagen vollständig, bestätigt die Behörde das schriftlich. Entscheidet sie danach nicht innerhalb von drei Monaten, gilt die Genehmigung als erteilt, außer die Frist wird aus wichtigem Grund um bis zu drei Monate verlängert. Nach dem neuen Gesetz, geplant ab 1. Januar 2027, prüft die Behörde die Vollständigkeit binnen eines Monats und kann die Frist nur noch um bis zu zwei Monate verlängern.',
              belege: ['wi-genehmigung', 'he-hdschg-faq'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Angebot für die Schließtechnik kann den geplanten Zustand beschreiben. Es sollte zeigen, ob nur Zylinder in vorhandene Schlösser kommen oder ob Schlösser, Beschläge und Türblätter getauscht werden. Ein solches Angebot können Sie bei uns über eine Anfrage anfordern.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder',
          text: 'Profilzylinder und Spezialzylinder',
          erklaerung: 'Zylinderarten und Maße im Überblick. Den Tausch vor Ort, den die Seite auch beschreibt, bieten wir in Wiesbaden nicht an.',
        },
      ],
    },
    {
      id: 'versammlungsstaetten',
      titel: 'Türen in Versammlungsstätten nach hessischer Richtlinie',
      lead: 'Hessen regelt Versammlungsstätten mit einer Richtlinie, die als Anhang HE 10 zur Verwaltungsvorschrift Technische Baubestimmungen gehört.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 9 Abs. 3 H-VStättR',
              geltung: 'Türen in Rettungswegen',
              text: 'Sie schlagen in Fluchtrichtung auf und haben keine Schwellen. Solange Menschen in der Versammlungsstätte sind, müssen sie sich jederzeit von innen leicht und in voller Breite öffnen lassen.',
              belege: ['he-vstaettr'],
            },
            {
              fundstelle: '§ 9 Abs. 4 H-VStättR',
              geltung: 'Schiebe- und Pendeltüren',
              text: 'Schiebetüren sind in Rettungswegen unzulässig, außer automatische Schiebetüren, die den Rettungsweg nicht beeinträchtigen. Pendeltüren brauchen dort eine Vorrichtung gegen das Durchpendeln.',
              belege: ['he-vstaettr'],
            },
            {
              fundstelle: '§ 9 Abs. 5 H-VStättR',
              geltung: 'Selbstschließende Türen',
              text: 'Sie dürfen offen gehalten werden, wenn sie bei Rauch selbsttätig schließen, und müssen sich auch von Hand schließen lassen.',
              belege: ['he-vstaettr'],
            },
            {
              fundstelle: '§ 9 Abs. 6 H-VStättR',
              geltung: 'Drehkreuze und Zählvorrichtungen',
              text: 'In Rettungswegen sind sie unzulässig, außer sie lassen sich im Gefahrenfall von innen leicht und in voller Breite öffnen.',
              belege: ['he-vstaettr'],
            },
          ],
          hinweis: 'In eigenen Worten zusammengefasst, nach der Fassung in der Verwaltungsvorschrift mit Einführungserlass vom 10. November 2025. Die Richtlinie beruht auf der Musterverordnung von 2005 mit der Änderung vom Juli 2014.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Schloss in einer solchen Tür darf das Öffnen von innen nie behindern, solange Besucher im Haus sind. Entweder wird erst abgeschlossen, wenn alle draußen sind, oder die Tür bekommt ein Schloss mit Panikfunktion.',
        },
      ],
    },
    {
      id: 'wiesbaden-bestaende',
      titel: 'Wohnhäuser in Wiesbaden',
      lead: 'Zwei Zahlen zum Wohnungsbestand, von der Stadt und von der GWW, nach eigener Angabe größter lokaler Wohnungsanbieter, jeweils mit Stand.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '153.353',
              einheit: 'Wohnungen Ende 2024',
              text: 'In 39.721 Wohngebäuden. 62 Prozent der Gebäude sind Ein- und Zweifamilienhäuser.',
              belege: ['wi-bauen-wohnen'],
              folge: 'Im Ein- und Zweifamilienhaus genügen meist gleichschließende Zylinder für Haustür, Keller und Nebentür. Eine Schließanlage mit Hierarchie braucht es dort selten.',
            },
            {
              art: 'gww',
              zahl: 'rund 14.000',
              einheit: 'Wohnungen der GWW',
              text: 'Nach eigener Angabe im Nachhaltigkeitsbericht 2024, als größter lokaler Wohnungsanbieter der Stadt.',
              belege: ['gww-bericht'],
              folge: 'Wer Mietwohnungen verwaltet, gibt bei jedem Mieterwechsel Schlüssel zurück und neu aus. Mit Sicherungskarte bleibt die Nachbestellung bei der Verwaltung, nicht bei einzelnen Mietern.',
            },
          ],
        },
      ],
    },
    {
      id: 'bestellen-und-liefern',
      titel: 'Bestellen und liefern lassen nach Wiesbaden',
      lead: 'Jeder Weg endet im Shop oder in einer vollständigen Anfrage, bei Schlüsseln mit dem Nachweis, den wir vorher brauchen.',
      teile: [{ art: 'wege' }, { art: 'werkstatt' }, { art: 'versandarten' }],
    },
    {
      id: 'nachbarorte',
      titel: 'Wiesbaden und seine Nachbarorte',
      lead: 'Größere Orte im Umkreis mit Luftlinie nach Wiesbaden und zur Werkstatt. Für sie gelten dieselben Bestellwege.',
      teile: [{ art: 'umlandtabelle' }],
    },
  ],
  belege: [
    {
      id: 'wi-genehmigung',
      titel: 'Denkmalrechtliche Genehmigung',
      herausgeber: 'Landeshauptstadt Wiesbaden, Bauaufsicht',
      url: 'https://www.wiesbaden.de/leben-in-wiesbaden/wohnen-bauen/bauaufsicht/denkmalschutz/denkmalrechtliche-genehmigung',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'wi-beratung',
      titel: 'Beratung und Service (Denkmalschutz)',
      herausgeber: 'Landeshauptstadt Wiesbaden, Bauaufsicht',
      url: 'https://www.wiesbaden.de/leben-in-wiesbaden/wohnen-bauen/bauaufsicht/denkmalschutz/beratung-service',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'wi-zustaendig',
      titel: 'Denkmalschutz und Denkmalpflege',
      herausgeber: 'Landeshauptstadt Wiesbaden',
      url: 'https://www.wiesbaden.de/vv/oe/05/63/dir-284/denkmalschutz',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'he-hdschg',
      titel: 'Hessisches Denkmalschutzgesetz (HDSchG) vom 28. November 2016',
      herausgeber: 'Gesetz- und Verordnungsblatt für das Land Hessen 2016, S. 211',
      url: 'https://starweb.hessen.de/cache/GVBL/2016/00018.pdf',
      stand: 'GVBl. vom 5. Dezember 2016',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Hessen',
    },
    {
      id: 'he-hdschg-faq',
      titel: 'Fragen und Antworten zum neuen Hessischen Denkmalschutzgesetz',
      herausgeber: 'Hessisches Ministerium für Wissenschaft und Forschung, Kunst und Kultur',
      url: 'https://wissenschaft.hessen.de/kultur-erleben/denkmalschutz-und-denkmalpflege/faq-hessisches-denkmalschutzgesetz',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'he-hdschg-synopse',
      titel: 'Novellierung des Hessischen Denkmalschutzgesetzes, Synopse und Begründung',
      herausgeber: 'Hessisches Ministerium für Wissenschaft und Forschung, Kunst und Kultur',
      url: 'https://wissenschaft.hessen.de/sites/wissenschaft.hessen.de/files/2026-09/synopse_hdschg_aenderungsgesetz_mit_aenderungsantrag_stand_31.08.26.pdf',
      stand: '31.08.2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'he-vstaettr',
      titel: 'Hessische Verwaltungsvorschrift Technische Baubestimmungen (H-VV TB), Anhang HE 10: Hessische Versammlungsstättenrichtlinie (H-VStättR)',
      herausgeber: 'Hessisches Ministerium für Wirtschaft, Energie, Verkehr, Wohnen und ländlichen Raum',
      url: 'https://wirtschaft.hessen.de/sites/wirtschaft.hessen.de/files/2025-04/h-vv_tb_2024_1_index_2.pdf',
      stand: 'Einführungserlass vom 10. November 2025',
      abgerufen: '2026-12-12',
      art: 'richtlinie',
      gebiet: 'Hessen',
    },
    {
      id: 'wi-bauen-wohnen',
      titel: 'Bauen und Wohnen (Daten und Fakten)',
      herausgeber: 'Landeshauptstadt Wiesbaden',
      url: 'https://www.wiesbaden.de/leben-in-wiesbaden/stadtportraet/daten-fakten/jb-bauen_und_wohnen',
      stand: '31.12.2024',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
    {
      id: 'gww-bericht',
      titel: 'Nachhaltigkeitsbericht 2024',
      herausgeber: 'GWW Wiesbadener Wohnbaugesellschaft',
      url: 'https://www.gww-wiesbaden.de/images/Nachhaltigkeit/GWW_Nachhaltigkeitsbericht_2024.pdf',
      stand: '2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
  ],
};
