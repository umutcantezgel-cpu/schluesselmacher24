/*
 * Hub Potsdam (Welle 8 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-potsdam.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Potsdam: Vorn steht das Denkmalrecht, weil es in der Welterbestadt jede Haustür betreffen kann. Das
 * Brandenburgische Denkmalschutzgesetz verlangt die Erlaubnis schon für das Instandsetzen, das Hinweisblatt der Stadt
 * zeigt, wie sie prüft. Danach die Gestaltungssatzung Babelsberg Nord, die Haustüren, Tore, Farben, Briefkästen und
 * Zäune regelt, dann der Bestand der ProPotsdam mit Plattenbauanteil und Neuvermietungen. Die Anschlussbedingungen der
 * Feuerwehr lagen nur als Suchtreffer vor; der Hinweis darauf steht am Ende des Auftragsabschnitts. Keine
 * Umlandzeichnung. Überarbeitet nach der Gegenprüfung vom 13.12.2026.
 */

import type { StadtHub } from '../typen';

export const POTSDAM: StadtHub = {
  slug: 'potsdam',
  gemeindeschluessel: '12054000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Potsdam, wo schon das Instandsetzen eines Denkmals eine Erlaubnis braucht',
  kurzantwort:
    'Ist Ihr Haus in Potsdam ein Denkmal, braucht nach Landesrecht schon das Instandsetzen eine Erlaubnis, ob es in der Denkmalliste steht oder nicht. Ihre Schließanlage entsteht in {werkstatt} nach Ihrem Schließplan, weitere Schlüssel dafür nur gegen die Sicherungskarte, den Nachweis, der zur Anlage gehört.',
  informationsgewinn: [
    'Dass nach § 9 Abs. 1 BbgDSchG schon das Instandsetzen eines Denkmals erlaubnispflichtig ist, der Schutz nicht vom Eintrag in die Denkmalliste abhängt und eine Baugenehmigung die Erlaubnis einschließt.',
    'Wie die Untere Denkmalschutzbehörde Potsdam nach ihrem Hinweisblatt abwägt und was die Pufferzone um die Welterbestätte bedeutet.',
    'Was die Gestaltungssatzung Babelsberg Nord für Haustüren und Tore verlangt: Erhalt, Ersatz in Holz oder Stahl, Leibungstiefe, Glas und Farbtöne nach NCS.',
    'Welche Zäune, Hoftore und Vorgarteneinfriedungen in Babelsberg Nord zulässig sind und wo Briefkästen und Klingeln sitzen dürfen.',
    'Wie viele Wohnungen die ProPotsdam hat, wie viele davon in Plattenbauten stehen und wie oft neu vermietet wird.',
    'Welche Potsdamer Vorgaben wir nicht im Wortlaut lesen konnten und wo Sie deshalb selbst nachfragen sollten.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'denkmal-potsdam',
      titel: 'Denkmal in Potsdam: Erlaubnis schon für das Instandsetzen',
      lead: 'Zuerst das Landesgesetz, danach die Praxis der Stadt, so wie sie ihr Hinweisblatt beschreibt.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 9 Abs. 1 BbgDSchG',
              geltung: 'am Denkmal',
              text: 'Eine Erlaubnis braucht, wer ein Denkmal instand setzen, in seiner Substanz, seinem Erscheinungsbild oder in sonstiger Weise verändern will.',
              belege: ['bb-dschg'],
            },
            {
              fundstelle: '§ 9 Abs. 1 und § 2 Abs. 3 BbgDSchG',
              geltung: 'in der Umgebung',
              text: 'Ebenso, wer durch neue oder veränderte Anlagen die Umgebung eines Denkmals verändern will. Geschützt ist die nähere Umgebung, soweit sie für Erhalt, Erscheinungsbild oder städtebauliche Bedeutung des Denkmals erheblich ist.',
              belege: ['bb-dschg'],
            },
            {
              fundstelle: '§ 3 Abs. 1 BbgDSchG',
              geltung: 'Denkmalliste',
              text: 'Der Schutz hängt nicht davon ab, ob das Denkmal in die Denkmalliste eingetragen ist.',
              belege: ['bb-dschg'],
            },
            {
              fundstelle: '§ 16 Abs. 1 BbgDSchG',
              geltung: 'wer entscheidet',
              text: 'Untere Denkmalschutzbehörde, also die Stelle, die über die Erlaubnis entscheidet, ist in Potsdam die Landeshauptstadt selbst.',
              belege: ['bb-dschg', 'pd-hinweise'],
            },
            {
              fundstelle: '§ 19 Abs. 1 BbgDSchG',
              geltung: 'Antrag',
              text: 'Den Antrag reichen Sie schriftlich oder elektronisch ein, mit den Unterlagen, die zur Beurteilung nötig sind, etwa Pläne und Fotografien.',
              belege: ['bb-dschg'],
            },
            {
              fundstelle: '§ 20 Abs. 1 BbgDSchG',
              geltung: 'mit Bauantrag',
              text: 'Braucht ein Vorhaben ohnehin eine Baugenehmigung, schließt sie die denkmalrechtliche Erlaubnis ein. Die Bauaufsicht entscheidet dann und beteiligt die Denkmalschutzbehörde.',
              belege: ['bb-dschg'],
            },
          ],
          hinweis: 'Brandenburgisches Denkmalschutzgesetz vom 24.05.2004, zuletzt geändert am 05.03.2024, nach der Landesrechtssammlung.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach dem Hinweisblatt der Stadt wägt die Behörde öffentliche Belange, die des Eigentümers und die des Denkmalschutzes gegeneinander ab. Erwartet sie nur unerhebliche Beeinträchtigungen, ist die Erlaubnis zu erteilen. Überwiegt der Denkmalschutz, lehnt sie die Maßnahme ab.',
              belege: ['pd-hinweise'],
            },
            {
              text: 'Allgemeingültige Regeln gibt es dafür nach Angabe der Stadt nicht, geprüft wird jeder Fall einzeln. Sie rät, früh mit der Behörde zu sprechen.',
              belege: ['pd-hinweise'],
            },
            {
              text: 'Um den Denkmalbereich Berlin-Potsdamer Kulturlandschaft, der die UNESCO-Welterbestätte erhalten soll, liegt eine Pufferzone. In diesem Gebiet prüft die Behörde auch Vorhaben in größerem Abstand darauf, ob sie die geschützte Umgebung verändern. Das Hinweisblatt beschreibt diese Prüfung für Solaranlagen.',
              belege: ['pd-hinweise'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Weil das Gesetz schon das Instandsetzen erfasst, kann auch ein Tausch ohne sichtbare Änderung erlaubnispflichtig sein. Ob ein neuer Zylinder, ein anderes Schloss oder ein Leser an der Fassade darunter fällt, klärt die Behörde im Einzelfall. Stellen Sie ihr diese Frage bei einem Potsdamer Denkmal, bevor Sie Zylinder oder Schloss bestellen.',
        },
      ],
    },
    {
      id: 'babelsberg-nord',
      titel: 'Haustüren und Tore in Babelsberg Nord: Holz oder Stahl, Farbe nach Liste',
      lead: 'Für den Teil von Babelsberg nördlich der Bahnlinie gibt es eine eigene Gestaltungssatzung. Sie regelt auch Eingänge, Tore und Zäune.',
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
              text: 'Tore und Hauseingangstüren aus dem Bestand bleiben erhalten. Werden sie erneuert oder ersetzt, gleicht man sie dem bisherigen Erscheinungsbild an und führt sie in Holz oder Stahl aus. Die Leibungstiefe beträgt mindestens 0,10 m, die Tür sitzt also so weit hinter der Außenfläche der Wand.',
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
              text: 'Türen und Tore bekommen einen Farbton aus einer Liste nach dem Natural Color System, einem genormten Farbcode. Die Liste enthält Braun-, Grau- und Grüntöne sowie gebrochenes Weiß. An Einzeldenkmalen und im Denkmalbereich sind auch Farben aus einer restauratorischen Befunduntersuchung möglich.',
              belege: ['pd-babelsberg'],
            },
            {
              fundstelle: '§ 8 Abs. 5 und 7',
              geltung: 'Zaun und Hoftor',
              text: 'Zur Straße hin sind blickdichte Holzlattenzäune und Holzlattentore, Mauern mit Holzlattentoren oder Metallgitter auf einem Sockel aus Klinker oder Beton vorgesehen. Stacheldraht, Maschendraht und Stabmattenzäune sind als sichtbare Grenze nicht zulässig. Vorgärten bekommen offene Zäune, also Metallgitter auf einem Sockel.',
              belege: ['pd-babelsberg'],
            },
            {
              fundstelle: '§ 8 Abs. 4 und 6',
              geltung: 'Briefkasten und Höhe',
              text: 'Briefkästen und Klingelanlagen dürfen bündig in Holzlattenzäune und Mauern, in schmiedeeiserne Zäune nicht. Holzlattenzäune und Mauern sind bis 1,80 m hoch, metallene Einfriedungen im Mittel bis 1,40 m. Wird eine Einfriedung aus der Bauzeit nachgebaut, gelten diese Höhen nicht.',
              belege: ['pd-babelsberg'],
            },
          ],
          hinweis: 'Satzungstext nach der ausgefertigten Fassung auf der Seite der Landeshauptstadt Potsdam. Zu Schloss, Zylinder und Beschlag enthält sie kein Wort.',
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
          text: 'Unser Rat: Auch für eine einbruchhemmende Haustür gelten in Babelsberg Nord Holz oder Stahl, das alte Erscheinungsbild und die Farbliste. Fragen Sie den Türenhersteller deshalb gezielt nach solchen Modellen. Zylinder und Schloss wählen Sie danach frei, denn dazu schweigt die Satzung.',
        },
      ],
    },
    {
      id: 'propotsdam',
      titel: 'ProPotsdam: viel Plattenbau, gut tausend Neu- und Wiedervermietungen',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus den Kennzahlen 2024 der ProPotsdam GmbH, nach eigener Angabe das größte Wohnungsunternehmen der Stadt. Es sind Angaben der ProPotsdam, nicht unsere.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '18.140',
              einheit: 'Wohnungen der ProPotsdam im Jahr 2024',
              text: '3.499 Wohnungen haben geförderte Mietpreis- und Belegungsbindungen, das sind 19,29 Prozent. Für sie gelten Grenzen bei der Miete und Vorgaben, wer einziehen darf.',
              belege: ['pd-propotsdam'],
            },
            {
              art: 'platte',
              zahl: '13.258',
              einheit: 'Wohnungen in Plattenbauten der Jahre 1958 bis 1991',
              text: 'Das sind 73,09 Prozent des Bestands. Neubauten ab 1991 machen 13,89 Prozent aus, Altbauten bis 1918 nur 2,27 Prozent.',
              belege: ['pd-propotsdam'],
              folge: 'In den Plattenbauten der ProPotsdam teilen sich viele Parteien Haustür und Keller. Eine Zentralschlossanlage lässt den Wohnungsschlüssel auch diese Türen schließen, ohne dass er eine fremde Wohnung öffnet.',
            },
            {
              art: 'mieterwechsel',
              zahl: '1.092',
              einheit: 'Neu- und Wiedervermietungen im Jahr 2024',
              text: 'Die Mieterfluktuation, also den Anteil der Wohnungen mit Mieterwechsel, gibt die ProPotsdam für 2024 mit 5,2 Prozent an.',
              belege: ['pd-propotsdam'],
              folge: 'Fehlt nach einem Auszug ein Schlüssel, öffnet er in einer Zentralschlossanlage weiter Haustür und Keller. Sehen Sie im Schließplan nach, welche Türen er schließt, und fragen Sie für diese Türen mit der Sicherungskarte bei uns an. Wird ein Zylinder dort getauscht, brauchen alle, die die Tür nutzen, neue Schlüssel.',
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
        { art: 'wege' },
        { art: 'ablauf' },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Die Anschlussbedingungen der Feuerwehr Potsdam für Brandmeldeanlagen konnten wir nicht im Wortlaut lesen. Zum Feuerwehrschlüsseldepot, dem Schlüsseltresor für die Feuerwehr außen am Gebäude, steht hier deshalb nichts. Bevor Sie Zylinder für ein solches Depot bestellen, fragen Sie die Feuerwehr nach der geltenden Fassung.',
        },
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
      id: 'bb-dschg',
      titel: 'Gesetz über den Schutz und die Pflege der Denkmale im Land Brandenburg (BbgDSchG)',
      herausgeber: 'Land Brandenburg, Landesrechtssammlung BRAVORS',
      url: 'https://bravors.brandenburg.de/gesetze/bbgdschg',
      stand: 'vom 24.05.2004, zuletzt geändert am 05.03.2024',
      abgerufen: '2026-12-13',
      art: 'gesetz',
      gebiet: 'Land Brandenburg',
    },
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
