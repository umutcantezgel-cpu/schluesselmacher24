/*
 * Hub Potsdam (Welle 8 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-potsdam.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Potsdam: Die Gestaltungssatzung Babelsberg Nord regelt Haustüren, Tore, Farben, Briefkästen und
 * Einfriedungen genauer als jede andere Quelle dieser Welle. Das steht vorn. Danach der Weg zur denkmalrechtlichen
 * Erlaubnis nach dem Hinweisblatt der Stadt, mit Pufferzone des Welterbes und Erhaltungssatzungen, dann der Bestand der
 * ProPotsdam mit Plattenbauanteil und Mieterwechseln. Die Anschlussbedingungen der Feuerwehr lagen nur als Suchtreffer
 * vor, die Brandenburgische Bauordnung nur in einer älteren Fassung. Beides fehlt deshalb, die Seite sagt es offen.
 * Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const POTSDAM: StadtHub = {
  slug: 'potsdam',
  gemeindeschluessel: '12054000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Potsdam: Haustür und Tor in Babelsberg Nord, Denkmalerlaubnis, Plattenbau',
  kurzantwort:
    'In Babelsberg Nord bleiben Haustüren und Tore aus dem Bestand erhalten, Ersatz kommt nur in Holz oder Stahl und in einem Farbton aus der Liste der Satzung. Zylinder und Schlüssel für Ihre Anlage schicken wir aus {werkstatt} nach Potsdam, Nachschlüssel einer vorhandenen Anlage nur gegen Vorlage der Sicherungskarte.',
  informationsgewinn: [
    'Was die Gestaltungssatzung Babelsberg Nord für Haustüren und Tore verlangt: Erhalt, Ersatz in Holz oder Stahl, Leibungstiefe, Glas und Farbtöne nach NCS.',
    'Dass Briefkästen und Klingelanlagen in Babelsberg Nord bündig in Holzlattenzäune und Mauern dürfen, in schmiedeeiserne Zäune aber nicht, und wie Einfriedungen und Tore aussehen müssen.',
    'Dass die Satzung auch ohne Baugenehmigung gilt, Abweichungen aus Gründen des Brandschutzes oder der Barrierefreiheit genehmigt werden und Verstöße bis 500.000 Euro kosten können.',
    'Wann in Potsdam eine denkmalrechtliche Erlaubnis nötig ist, wann sie zu erteilen ist und welche Rolle Pufferzone, Erhaltungs- und Sanierungssatzungen spielen.',
    'Wie viele Wohnungen die ProPotsdam hat, wie viele davon in Plattenbauten stehen und wie oft die Mieter wechseln.',
    'Welche Potsdamer Vorgaben wir nicht im Wortlaut lesen konnten und wo Sie deshalb selbst nachfragen sollten.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'babelsberg-nord',
      titel: 'Haustüren und Tore in Babelsberg Nord: Holz oder Stahl, Farbe nach Liste',
      lead: 'Für den Teil von Babelsberg nördlich der Bahnlinie hat die Stadtverordnetenversammlung am 05.05.2021 eine Gestaltungssatzung beschlossen. Sie betrifft auch Eingänge, Tore und Zäune.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 1 Gestaltungssatzung Babelsberg Nord',
              geltung: 'Gebiet',
              text: 'Die Satzung nennt die Straßen einzeln, darunter Alt Nowawes, Lutherstraße, Weberplatz und Plantagenstraße, teils nur mit bestimmten Hausnummern. Im Zweifel gilt die Karte, die zur Satzung gehört.',
              belege: ['pd-babelsberg'],
            },
            {
              fundstelle: '§ 2 Abs. 3',
              geltung: 'auch ohne Bauantrag',
              text: 'Die Festsetzungen gelten unabhängig davon, ob ein Baugenehmigungsverfahren durchzuführen ist.',
              belege: ['pd-babelsberg'],
            },
            {
              fundstelle: '§ 5 Abs. 14',
              geltung: 'Haustüren und Tore',
              text: 'Tore und Hauseingangstüren aus dem Bestand bleiben erhalten. Werden sie erneuert oder ersetzt, gleicht man sie dem bisherigen Erscheinungsbild an und führt sie in Holz oder Stahl aus, mit mindestens 0,10 m Leibungstiefe.',
              belege: ['pd-babelsberg'],
            },
            {
              fundstelle: '§ 5 Abs. 15',
              geltung: 'Glas in der Tür',
              text: 'Gewölbtes, farbiges oder Ornamentglas ist an Toren und Hauseingangstüren nicht zulässig. Ausgenommen sind solche Gläser aus der Bauzeit, die erhalten oder nachgewiesen sind.',
              belege: ['pd-babelsberg'],
            },
            {
              fundstelle: '§ 5 Abs. 23',
              geltung: 'Farbe',
              text: 'Türen und Tore bekommen einen Farbton aus einer Liste nach dem Natural Color System, mit Braun-, Grau- und Grüntönen sowie gebrochenem Weiß. An Einzeldenkmalen und im Denkmalbereich sind Farben aus einer restauratorischen Befunduntersuchung möglich.',
              belege: ['pd-babelsberg'],
            },
            {
              fundstelle: '§ 8 Abs. 4 bis 6',
              geltung: 'Zaun, Hoftor, Briefkasten',
              text: 'Zur Straße hin sind blickdichte Holzlattenzäune und Holzlattentore, Mauern mit Holzlattentoren oder Metallgitter auf einem Sockel zulässig. Briefkästen und Klingelanlagen dürfen bündig in Holzlattenzäune und Mauern, in schmiedeeiserne Zäune nicht. Holzlattenzäune und Mauern sind bis 1,80 m hoch, metallene Einfriedungen im Mittel bis 1,40 m.',
              belege: ['pd-babelsberg'],
            },
          ],
          hinweis: 'Satzungstext nach der ausgefertigten Fassung auf der Seite der Landeshauptstadt Potsdam. Schlösser, Zylinder und Beschläge regelt die Satzung nicht.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Abweichungen von den Gestaltungsregeln, auch zu Türen und Einfriedungen, sind schriftlich zu beantragen und zu begründen. Genehmigt werden sie, wenn Brandschutz, Barrierefreiheit oder andere rechtliche Anforderungen sie verlangen, und ebenso bei einer städtebaulich gleichwertigen, ortstypischen Lösung.',
              belege: ['pd-babelsberg'],
            },
            {
              text: 'Wer vorsätzlich oder fahrlässig Türen entgegen der Satzung erneuert, ändert oder beseitigt, handelt ordnungswidrig. Die Geldbuße kann nach der Bauordnung des Landes bis zu 500.000 Euro betragen.',
              belege: ['pd-babelsberg'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Auch eine einbruchhemmende Haustür ist in Babelsberg Nord aus Holz oder Stahl, folgt dem alten Erscheinungsbild und hat einen Farbton aus der Liste. Planen Sie die Schließtechnik deshalb mit der Tür zusammen, denn die Satzung regelt das Türblatt genau, Zylinder und Schloss aber nicht.',
        },
      ],
    },
    {
      id: 'denkmalerlaubnis-potsdam',
      titel: 'Denkmalrechtliche Erlaubnis in Potsdam: vor der Arbeit, im Einzelfall',
      lead: 'Wie die Untere Denkmalschutzbehörde der Landeshauptstadt entscheidet, beschreibt die Stadt in einem Hinweisblatt. Es behandelt Solaranlagen, die Grundsätze zur Erlaubnis gelten aber für jedes Denkmal.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Eine denkmalrechtliche Erlaubnis braucht, wer ein Denkmal in seiner Substanz oder seinem Erscheinungsbild verändert oder beeinträchtigt, so § 9 Abs. 1 des Brandenburgischen Denkmalschutzgesetzes. Die Erlaubnis erteilt die Untere Denkmalschutzbehörde der Landeshauptstadt.',
              belege: ['pd-hinweise'],
            },
            {
              text: 'Die Behörde wägt öffentliche Belange, die Belange des Eigentümers und des Denkmalschutzes ab. Sind nur unerhebliche Beeinträchtigungen zu erwarten, ist die Erlaubnis zu erteilen. Überwiegt der Denkmalschutz, wird die Maßnahme abgelehnt.',
              belege: ['pd-hinweise'],
            },
            {
              text: 'Allgemeingültige Regeln gibt es dafür nach der Stadt nicht, geprüft wird jeder Fall einzeln. Sie rät, früh mit der Behörde zu sprechen.',
              belege: ['pd-hinweise'],
            },
            {
              text: 'Um den Denkmalbereich Berlin-Potsdamer Kulturlandschaft, das Welterbe, liegt eine Pufferzone als erweiterter Umgebungsschutz. Ob ein Vorhaben dort die geschützte Umgebung verändert, beurteilt die Behörde. Ist das so, braucht es nach § 9 Abs. 1 Nr. 4 des Gesetzes eine Erlaubnis.',
              belege: ['pd-hinweise'],
            },
            {
              text: 'Liegt ein Haus im Gebiet einer Erhaltungssatzung oder einer Sanierungssatzung, kommt eine eigene Genehmigungspflicht hinzu. Auskunft gibt vorab der Bereich Stadterneuerung.',
              belege: ['pd-hinweise'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ob ein neuer Zylinder, ein Schloss mit sichtbarem Beschlag oder ein Leser an der Fassade das Erscheinungsbild eines Denkmals verändert, entscheidet die Behörde im Einzelfall. Ist Ihr Haus ein Denkmal, fragen Sie deshalb vor der Bestellung.',
        },
      ],
    },
    {
      id: 'propotsdam',
      titel: 'ProPotsdam: viele Plattenbauten, gut tausend Mieterwechsel im Jahr',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus den Kennzahlen 2024 der städtischen ProPotsdam GmbH. Unsere eigenen Bestellungen sind darin nicht enthalten.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '18.140',
              einheit: 'Wohnungen der ProPotsdam im Jahr 2024',
              text: '3.499 Wohnungen haben geförderte Mietpreis- und Belegungsbindungen, das sind 19,29 Prozent.',
              belege: ['pd-propotsdam'],
            },
            {
              art: 'platte',
              zahl: '13.258',
              einheit: 'Wohnungen in Plattenbauten der Jahre 1958 bis 1991',
              text: 'Das sind 73,09 Prozent des Bestands. Neubauten ab 1991 machen 13,89 Prozent aus, Altbauten bis 1918 nur 2,27 Prozent.',
              belege: ['pd-propotsdam'],
              folge: 'Ein Plattenbau hat viele gleiche Eingänge mit vielen Parteien. Eine Zentralschlossanlage lässt jeden Wohnungsschlüssel auch Haustür und Keller schließen, ohne dass eine Partei in die Wohnung der anderen kommt.',
            },
            {
              art: 'mieterwechsel',
              zahl: '1.092',
              einheit: 'Neu- und Wiedervermietungen im Jahr 2024',
              text: 'Die Mieterfluktuation lag damit bei 5,2 Prozent.',
              belege: ['pd-propotsdam'],
              folge: 'Bei jedem Auszug zählt, ob alle Schlüssel zurückkommen. Für einen Ersatzzylinder der Anlage legen Sie uns die Sicherungskarte vor, so entsteht kein Schlüssel ohne Ihr Wissen.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-potsdam',
      titel: 'Zylinder und Schlüssel für Potsdam anfragen',
      lead: 'Schließanlagen und gleichschließende Zylinder stellen wir nach Ihrem Schließplan zusammen. Gehört die Tür schon zu einer Anlage, zeigen Sie uns die Sicherungskarte, bevor wir einen weiteren Schlüssel oder Zylinder dafür bauen.',
      teile: [
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Die Anschlussbedingungen der Feuerwehr Potsdam für Brandmeldeanlagen konnten wir nicht im Wortlaut lesen, deshalb steht hier nichts zum Feuerwehrschlüsseldepot. Fragen Sie vor der Bestellung von Depotzylindern bei der Feuerwehr nach der geltenden Fassung.',
        },
        { art: 'wege' },
        { art: 'ablauf' },
      ],
    },
    {
      id: 'versand-potsdam',
      titel: 'Postweg nach Potsdam',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'pd-babelsberg',
      titel: 'Gestaltungssatzung „Babelsberg Nord“ der Landeshauptstadt Potsdam',
      herausgeber: 'Landeshauptstadt Potsdam',
      url: 'https://www.potsdam.de/system/files/documents/gestaltung-babelsberg-nord-ausgefertigt.pdf',
      stand: 'beschlossen am 05.05.2021',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Babelsberg Nord, nördlich der Bahnlinie, Landeshauptstadt Potsdam',
    },
    {
      id: 'pd-hinweise',
      titel: 'Allgemeine Hinweise zur Genehmigungsbedürftigkeit und Zulässigkeit von Solaranlagen',
      herausgeber: 'Landeshauptstadt Potsdam',
      url: 'https://www.potsdam.de/system/files/documents/Allgemeine_Hinweise_zur_Genehmigungsbeduerftigkeit.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'pd-propotsdam',
      titel: 'Corporate Social Responsibility Kennzahlen 2024',
      herausgeber: 'ProPotsdam GmbH',
      url: 'https://www.propotsdam.de/fileadmin/user_upload/12_ProPotsdam-CSR-Bericht-2024.pdf',
      stand: 'Berichtsjahr 2024',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
