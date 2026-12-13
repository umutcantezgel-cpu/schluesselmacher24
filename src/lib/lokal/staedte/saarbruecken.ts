/*
 * Hub Saarbrücken (Welle 9 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-saarbruecken.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Saarbrücken: Die Feuerwehr regelt in ihren Anschlussbedingungen und in der Depotvereinbarung genau,
 * was ins Schlüsseldepot gehört, wer die Schließung „Feuerwehr Saarbrücken“ liefert und welche Fristen gelten. Das
 * füllt drei Abschnitte: Depotinhalt als Regeln, Lieferweg der Feuerwehrschließung mit den übrigen Einbauorten, eine
 * Fristentabelle mit den Pflichten aus der Vereinbarung. Danach zwei städtische Satzungen, die Eingänge und Zäune
 * berühren (Vorgärten St. Arnual, Erhaltungssatzung Eisenbahnstraße). Das Landesrecht des Saarlands war nicht im
 * amtlichen Wortlaut lesbar; die Seite sagt das. Keine Bestandszahlen, weil die städtische Wohnungsgesellschaft nur
 * mit einem Stand von 2017 belegt ist. Keine Umlandzeichnung. Herstellernamen aus den Anschlussbedingungen bleiben weg.
 */

import type { StadtHub } from '../typen';

export const SAARBRUECKEN: StadtHub = {
  slug: 'saarbruecken',
  gemeindeschluessel: '10041100',
  stand: '2026-12-13',
  titel: 'Objektschlüssel für das Feuerwehrdepot in Saarbrücken: zwei Schlüsselsätze, Feuerwehrschließung und Vereinbarung',
  kurzantwort:
    'Im Feuerwehrschlüsseldepot liegen in Saarbrücken in der Regel zwei gleichwertige Schlüsselsätze zu höchstens drei Schlüsseln, jeder Satz untrennbar verbunden. Eine Schließanlage mit diesen Objektschlüsseln bauen wir in {werkstatt}, Nachschlüssel für eine vorhandene Anlage nur gegen ihre Sicherungskarte, den Nachweis zur Anlage.',
  informationsgewinn: [
    'Was die TAB Saarbrücken für das Feuerwehrschlüsseldepot verlangt: Klasse 3, zwei Schlüsselsätze in zwei Halbzylindern, höchstens drei Schlüssel je Satz, untrennbar verbunden, Transponder nur mit Schadensverzicht, keine Transponderkarten.',
    'Dass der Betreiber die Schließung „Feuerwehr Saarbrücken“ nach Freigabe selbst bestellt, die Lieferung an die Feuerwehr geht und der Errichter einbaut.',
    'Wo die Feuerwehrschließung außer am Depot sitzt: Freischaltelement, FIZ, Leiterhalter, Doppelbodenheber, Hilfswerkzeuge, und dass der Objektbeauftragte einen Schlüssel zum Leiterhalter bekommt.',
    'Welche Fristen für Abnahme, Vereinbarung, Schadensverzicht, Halbzylinder und jährliche Kontrolle gelten, und was die Depotvereinbarung bei einer Änderung der Schließanlage verlangt.',
    'Wie Vorgartenzäune und Tore in St. Arnual aussehen müssen und dass in der Eisenbahnstraße jede Änderung baulicher Anlagen eine Genehmigung braucht.',
    'Welche saarländischen Vorschriften wir nicht im Wortlaut lesen konnten.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 25,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'depot-saarbruecken',
      titel: 'Zwei Schlüsselsätze im Saarbrücker Depot, je höchstens drei Schlüssel',
      lead: 'Die Feuerwehr Saarbrücken schreibt in ihren Technischen Anschlussbedingungen für Brandmeldeanlagen (TAB) genau vor, was im Schlüsseldepot liegen darf.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffer 6 und 7 TAB Saarbrücken',
              geltung: 'Depot',
              text: 'Für die Objektschlüssel verlangt die Feuerwehr ein Feuerwehrschlüsseldepot der Klasse 3 mit VdS-Anerkennung, einen geprüften Schlüsseltresor in der Hauswand oder auf einer Säule. Wo es sitzt, wird im Planungsgespräch mit der Feuerwehr abgestimmt.',
              belege: ['sb-tab'],
            },
            {
              fundstelle: 'Ziffer 6',
              geltung: 'Schlüsselsätze',
              text: 'In der Regel liegen darin zwei gleichwertige Schlüsselsätze. Jeder Satz ist einzeln in einem eigenen Halbzylinder gesichert, einem Zylinder, der nur von einer Seite schließt.',
              belege: ['sb-tab'],
            },
            {
              fundstelle: 'Ziffer 6',
              geltung: 'Zahl und Plombe',
              text: 'Mehr als drei Schlüssel je Satz sind nicht erlaubt. Sie sind untrennbar miteinander verbunden, zum Beispiel mit einer Plombe.',
              belege: ['sb-tab'],
            },
            {
              fundstelle: 'Ziffer 6',
              geltung: 'mehr Schlüssel',
              text: 'Reichen drei Schlüssel nicht, kann die Feuerwehr zusätzlich einen Feuerwehr-Schlüsselschrank verlangen. Anzahl und Art der Schlüssel legt das Planungsgespräch fest.',
              belege: ['sb-tab'],
            },
            {
              fundstelle: 'Ziffer 6',
              geltung: 'Transponder',
              text: 'Elektronische Schlüssel und Transponder nimmt die Feuerwehr an, wenn der Betreiber zusätzlich eine Schadensverzichtserklärung unterschreibt. Transponderkarten sind im Depot nicht vorgesehen. Häuser mit solchen Zugängen, etwa Hotels, stimmen den Zugang gesondert mit der Feuerwehr ab.',
              belege: ['sb-tab'],
            },
            {
              fundstelle: 'Ziffer 6, Anlage 3 Nr. 4 und 5',
              geltung: 'Schloss des Depots',
              text: 'Das Depot selbst schließt ein Kastenumstellschloss mit der Schließung „Feuerwehr Saarbrücken“ und einem Doppelbartschlüssel. Im ganzen Stadtgebiet ist es dasselbe Schloss, es geht in das Eigentum der Feuerwehr über, und der Betreiber sichert zu, keinen Schlüssel dazu zu besitzen.',
              belege: ['sb-tab', 'sb-vereinbarung'],
            },
          ],
          hinweis: 'TAB Saarbrücken in der Version 1.1 vom 19.02.2025. Die Regeln zu Schlüsselsätzen und Transpondern stehen gleichlautend schon in der Version 1.0.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Transponder und elektronische Zylinder aus unserem Sortiment. Was die Seite über Einrichtung und Montage vor Ort sagt, gilt für Saarbrücken nicht, dort arbeiten wir nicht am Gebäude. Ob ein Transponder ins Depot darf, klären Sie vorher mit der Feuerwehr.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Je mehr Türen ein einzelner Schlüssel Ihrer Anlage öffnet, desto eher kommen Sie mit der erlaubten Zahl je Satz aus. Planen Sie im Schließplan deshalb einen Schlüssel für die Feuerwehr, der alle Wege zur Brandmeldezentrale und zu den überwachten Räumen öffnet.',
        },
      ],
    },
    {
      id: 'schliessung-feuerwehr-saarbruecken',
      titel: 'Wer die Schließung „Feuerwehr Saarbrücken“ bestellt und wer sie einbaut',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Profilzylinder und Kastenumstellschloss mit der Schließung „Feuerwehr Saarbrücken“ bestellt der Betreiber oder Eigentümer selbst. Vorher beantragt er bei der Feuerwehr formlos und schriftlich, die im Planungsgespräch festgelegten Schließungen freizugeben.',
              belege: ['sb-tab'],
            },
            {
              text: 'Die Feuerwehr gibt die Herstellung dann bei den Firmen frei, die sie in den Anschlussbedingungen nennt. Geliefert wird an die Feuerwehr, die Rechnung geht an den Betreiber. Sie rät, die Freigabe früh zu beantragen.',
              belege: ['sb-tab'],
            },
            {
              text: 'Bei der Abnahme übergibt die Feuerwehr alle bestellten Schließungen zum Einbau, eingebaut werden sie vom Errichter der Brandmeldeanlage. Im Gegenzug erhält die Feuerwehr die Objektschlüssel für das Depot, beides hält ein Empfangsprotokoll fest.',
              belege: ['sb-tab'],
            },
          ],
        },
        { art: 'zwischentitel', text: 'Weitere Stellen mit Feuerwehrschließung' },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Das Freischaltelement ist ein Schlüsselschalter für die Feuerwehr direkt neben dem Depot, als eigene Meldergruppe an die Brandmeldeanlage angeschlossen. Darin steckt ein Profil-Halbzylinder mit der Schließung „Feuerwehr Saarbrücken“, und es muss ohne Leiter erreichbar sein.',
              belege: ['sb-tab'],
            },
            {
              text: 'Im Feuerwehr-Informationszentrum, der ersten Anlaufstelle am Hauptzugang, gehört eine Haltevorrichtung für den Profilzylinder mit Feuerwehrschließung zur Mindestausstattung.',
              belege: ['sb-tab'],
            },
            {
              text: 'Die Stehleiter zur Kontrolle von Meldern in Zwischendecken hängt in einem Leiterhalter mit Profilzylinder und Feuerwehrschließung. Der Objektbeauftragte bekommt dafür einen Schlüssel, damit er die Leiter zur jährlichen Prüfung entnehmen kann.',
              belege: ['sb-tab'],
            },
            {
              text: 'Liegt die Leiter im Informationszentrum, kann an dessen Tür eine Doppelschließung nötig sein, also ein Schloss, das der Feuerwehrschlüssel und ebenso ein Schlüssel des Objekts öffnet. Auch der Heber für Doppelböden und separat angebrachte Hilfswerkzeuge bekommen eine Feuerwehrschließung.',
              belege: ['sb-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Teil in Saarbrücken ist die Objektschließung, also Zylinder und Schlüssel Ihres Hauses, auch die beiden Sätze für das Depot. Die Schließung „Feuerwehr Saarbrücken“ bestellen Sie über die Freigabe der Feuerwehr und nicht bei uns.',
        },
      ],
    },
    {
      id: 'fristen-saarbruecken',
      titel: 'Fristen für Abnahme, Depotvereinbarung und jährliche Kontrolle',
      teile: [
        {
          art: 'tabelle',
          titel: 'Fristen bei der Feuerwehr Saarbrücken',
          spalten: ['Was', 'Frist', 'Fundstelle'],
          zeilen: [
            {
              zellen: ['Termin für die Abnahme der Brandmeldeanlage', 'mindestens 4 Wochen vorher vereinbaren', 'TAB Ziffer 17'],
              belege: ['sb-tab'],
            },
            {
              zellen: ['Depotvereinbarung im Original', '8 Wochen vor der Abnahme', 'Checkliste, Pos. 4'],
              belege: ['sb-checkliste'],
            },
            {
              zellen: ['Schadensverzichtserklärung für ein elektronisches Schließsystem', '8 Wochen vor der Abnahme', 'Checkliste, Pos. 5'],
              belege: ['sb-checkliste'],
            },
            {
              zellen: ['Halbzylinder für das Depot und Objektschlüssel', 'am Tag der Abnahme', 'Checkliste, Pos. 35 und 36'],
              belege: ['sb-checkliste'],
            },
            {
              zellen: ['Sicht- und Funktionskontrolle, auch der Objektschließungen im Depot', 'jährlich, Termin mindestens 2 Wochen vorher', 'TAB Ziffer 22'],
              belege: ['sb-tab'],
            },
            {
              zellen: ['Kündigung der Depotvereinbarung', '3 Monate zum Monatsende', 'Anlage 3 Nr. 9'],
              belege: ['sb-vereinbarung'],
            },
          ],
          fussnote: 'Die Checkliste ist Anlage 6 der TAB, Stand 11.07.2023.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für die Passgenauigkeit der Objektschlüssel im Depot ist allein der Betreiber verantwortlich. Ändert er Schließanlage oder Schlüsselsystem, muss er die Feuerwehr unverzüglich unterrichten, und der Austausch der Schlüssel wird neu protokolliert.',
              belege: ['sb-vereinbarung'],
            },
            {
              text: 'Alle Kosten für Einrichtung, Unterhalt und Änderung trägt der Betreiber. Dazu zählt auch der Tausch der einheitlichen Depotschlösser in der Stadt, wenn ein Originalschlüssel verloren geht oder Verdacht auf Missbrauch besteht.',
              belege: ['sb-vereinbarung'],
            },
            {
              text: 'Die Nutzung des Depots ist eine freiwillige Leistung der Stadt, einen Anspruch darauf hat der Betreiber nicht. Die Feuerwehr behält sich vor, Einfriedungen und Gebäude im Einsatz trotzdem gewaltsam zu öffnen.',
              belege: ['sb-vereinbarung'],
            },
            {
              text: 'Wird die Brandmeldeanlage gekündigt oder abgeschaltet, teilen Sie das der Feuerwehr formlos schriftlich mit und vereinbaren einen Termin. Dabei werden alle Schließungen der Feuerwehr ausgebaut und ihr zur Verwahrung übergeben, den Objektschlüssel erhalten Sie zurück.',
              belege: ['sb-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Bevor Sie Zylinder Ihrer Anlage tauschen, prüfen Sie, ob die Schlüssel im Depot danach noch schließen. Neue Depotschlüssel bestellen Sie so früh, dass sie beim Termin mit der Feuerwehr bereitliegen.',
        },
      ],
    },
    {
      id: 'st-arnual-eisenbahnstrasse',
      titel: 'Vorgartenzaun in St. Arnual, Eingänge in der Eisenbahnstraße',
      teile: [
        { art: 'zwischentitel', text: 'Gestaltungssatzung für Vorgärten in St. Arnual' },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für das Gründerzeitviertel in St. Arnual gilt eine Gestaltungssatzung vom 03.02.2015. Ihr Gebiet reicht von Hindenburg- und Elsässer Straße bis zur Saargemünder Straße und im Westen bis zur Präsident-Baltz-Straße. Die Gebäude selbst sichert nach ihrer Präambel die Erhaltungssatzung IV der Stadt, die Gestaltungssatzung schützt die Vorgärten.',
              belege: ['sb-arnual'],
            },
            {
              text: 'Einfriedungen zur Straße sind Metallzäune mit senkrechten Sprossen auf einem Steinsockel. Der Sockel ist höchstens 0,5 m hoch, der ganze Zaun ohne Tor höchstens 1,5 m, und Tore sollen 2 m nicht überschreiten.',
              belege: ['sb-arnual'],
            },
            {
              text: 'Steinerne Pfeiler dürfen bis 2 m hoch sein. Die Zäune bekommen historisch nachgewiesene Farben, Stellplätze und Garagen sind im Vorgarten unzulässig.',
              belege: ['sb-arnual'],
            },
            {
              text: 'Eine Abweichung kann die Stadt auf schriftlichen Antrag zulassen, wenn die Regel im Einzelfall zu einer offenbar nicht beabsichtigten Härte führt. Die Abweichung muss außerdem mit den öffentlichen Belangen und den Zielen der Satzung vereinbar sein.',
              belege: ['sb-arnual'],
            },
          ],
        },
        { art: 'zwischentitel', text: 'Erhaltungssatzung Eisenbahnstraße in Alt-Saarbrücken' },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In der Eisenbahnstraße brauchen Rückbau, Änderung, Nutzungsänderung und Errichtung baulicher Anlagen eine Genehmigung nach § 172 Baugesetzbuch. Den Antrag stellen Sie beim Stadtplanungsamt.',
              belege: ['sb-eisenbahn'],
            },
            {
              text: 'Nach der Begründung erfährt die Stadt so auch von Vorhaben, die nach der Landesbauordnung genehmigungsfrei wären. Als prägend nennt sie unter anderem besonders gestaltete Eingangsbereiche mit Außentüranlagen der Nachkriegsmoderne.',
              belege: ['sb-eisenbahn'],
            },
            {
              text: 'Wer ohne die nötige Genehmigung ändert, riskiert eine Geldbuße bis 25.000 Euro.',
              belege: ['sb-eisenbahn'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Zylinder und Schloss kommen in beiden Satzungen nicht vor. Ob der Tausch einer Eingangstür in der Eisenbahnstraße eine genehmigungspflichtige Änderung ist, sagt die Satzung nicht, fragen Sie deshalb vorher das Stadtplanungsamt.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Das saarländische Denkmalschutzgesetz und die Landesbauordnung konnten wir nicht im amtlichen Wortlaut lesen. Zur Denkmalerlaubnis und zu Türen in Rettungswegen steht hier deshalb nichts, fragen Sie dazu bei der Stadt nach.',
        },
      ],
    },
    {
      id: 'auftrag-saarbruecken',
      titel: 'Objektschließung für Saarbrücken anfragen',
      lead: 'Die beiden Depotsätze bauen wir zusammen mit Ihrer Objektschließung, nach dem Schließplan, den Sie uns schicken. Für eine Anlage, die es schon gibt, fertigen wir weitere Schlüssel erst nach Vorlage der Sicherungskarte.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-saarbruecken',
      titel: 'Zustellung nach Saarbrücken',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'sb-tab',
      titel: 'Technische Anschlussbedingungen für Brandmeldeanlagen in der Landeshauptstadt Saarbrücken (TAB Saarbrücken)',
      herausgeber: 'Landeshauptstadt Saarbrücken, Amt für Brand- und Bevölkerungsschutz',
      url: 'https://www.saarbruecken.de/media/download-67bc8f3609dd7',
      stand: 'Version 1.1, Stand 19.02.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'sb-vereinbarung',
      titel: 'Anlage 3: Vereinbarung für Feuerwehr-Schlüsseldepot (FSD 3)',
      herausgeber: 'Landeshauptstadt Saarbrücken',
      url: 'https://www.saarbruecken.de/media/download-64afa7eaea69e',
      stand: 'Stand 08.04.2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'sb-checkliste',
      titel: 'Anlage 6: Checkliste vor Abnahme BMA',
      herausgeber: 'Landeshauptstadt Saarbrücken, Vorbeugender Brand- und Gefahrenschutz',
      url: 'https://www.saarbruecken.de/media/download-64afa7eb868ef',
      stand: 'Stand 11.07.2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'sb-arnual',
      titel: 'Gestaltungssatzung für Vorgärten und Gärten in seitlichen Abstandsflächen in St. Arnual',
      herausgeber: 'Landeshauptstadt Saarbrücken',
      url: 'https://www.saarbruecken.de/media/download-5e661ef349c66',
      stand: 'vom 03.02.2015',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'St. Arnual, Gebiet nach Anlage 1 der Satzung',
    },
    {
      id: 'sb-eisenbahn',
      titel: 'Erhaltungssatzung „Eisenbahnstraße“',
      herausgeber: 'Landeshauptstadt Saarbrücken',
      url: 'https://www.saarbruecken.de/media/download-5670079c6e9bf',
      stand: 'in der Fassung vom 08.12.2015',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Eisenbahnstraße, Alt-Saarbrücken',
    },
  ],
};
