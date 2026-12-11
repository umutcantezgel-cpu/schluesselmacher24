import type { AccordionItem } from '@/components/ui/accordion';

/**
 * Fragen der Seite /autoschluessel; gilt, solange in der Datenschicht keine Fragen gepflegt sind.
 * Eigene Datei, weil eine Seitendatei in Next.js nur festgelegte Namen exportieren darf; die Startseite
 * zeigt einzelne dieser Fragen wörtlich (Dokument 08, Abschnitt 15).
 */
export const AUTOSCHLUESSEL_FAQ: AccordionItem[] = [
  {
    question: 'Muss mein Fahrzeug für einen neuen Autoschlüssel vor Ort sein?',
    answer:
      'Wenn wir nur den Bart fräsen, muss Ihr Fahrzeug oft nicht da sein. Muss der Schlüssel '
      + 'elektronisch angelernt werden, brauchen wir das Fahrzeug. Ob das für Ihr Fahrzeug gilt, sehen Sie auf der Modellseite und im Ablauf.',
  },
  {
    question: 'Was kostet ein neuer Autoschlüssel?',
    answer:
      'Das hängt vom Fahrzeug und von der Schlüsselart ab. Nach der Wahl Ihres Fahrzeugs sehen Sie '
      + 'einen festen Preis oder einen Preisrahmen. Manche Fälle prüfen wir zuerst von Hand. Erst '
      + 'danach buchen Sie einen Termin.',
  },
  {
    question: 'Warum brauchen Sie Fotos von meinem Schlüssel?',
    answer:
      'Auf den Fotos sehen wir, welches Gehäuse, welcher Rohling und welche Elektronik verbaut sind. '
      + 'Der Rohling ist der Schlüssel vor dem Fräsen. Drei Fotos aus verschiedenen Richtungen reichen meist aus. So sparen wir Rückfragen, und beim '
      + 'Termin fehlt seltener etwas. Sind alle Schlüssel verloren, entfallen die Fotos.',
  },
  {
    question: 'Kann ich meinen Schlüssel einschicken?',
    answer:
      'Für Arbeiten nur am Bart geht das oft. Muss der Schlüssel am Fahrzeug angelernt werden, hilft '
      + 'der Versand nicht. Dann brauchen Sie einen Termin mit Fahrzeug.',
  },
  {
    question: 'Wofür ist die Anzahlung?',
    answer:
      'Die Anzahlung sichert Ihren Termin und die Beschaffung des passenden Schlüssels. Sie wird '
      + 'vollständig auf den Gesamtpreis angerechnet.',
  },
  {
    question: 'Mein Schlüssel ist im Fahrzeug eingeschlossen. Was kann ich tun?',
    answer:
      'Dafür gibt es die Fahrzeugöffnung als eigene Leistung. Halten Sie einen Nachweis bereit, dass '
      + 'Sie über das Fahrzeug verfügen dürfen: Ihren Ausweis und den Fahrzeugschein. Steht das '
      + 'Fahrzeug nicht auf Ihren Namen, brauchen wir zusätzlich eine Vollmacht oder Bestätigung des Halters.',
  },
];
