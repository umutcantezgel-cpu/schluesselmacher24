import type { AccordionItem } from '@/components/ui/accordion';

/**
 * Fragen der Seite /gleichschliessende-zylinder; gilt, solange in der Datenschicht keine Fragen gepflegt sind.
 * Eigene Datei, weil eine Seitendatei in Next.js nur festgelegte Namen exportieren darf; die Startseite
 * zeigt einzelne dieser Fragen wörtlich (Dokument 08, Abschnitt 15).
 */
export const GLEICHSCHLIESSUNG_FAQ: AccordionItem[] = [
  {
    question: 'Was bedeutet „gleichschließend“ genau?',
    answer:
      'Alle bestellten Zylinder bekommen dieselbe Schließung. Ein Schlüssel sperrt dann jede '
      + 'dieser Türen. Bauform und Maße dürfen sich von Tür zu Tür unterscheiden.',
  },
  {
    question: 'Passen die neuen Zylinder in meine vorhandenen Türen?',
    answer:
      'Das hängt von den Maßen ab. Messen Sie jeden vorhandenen Zylinder einzeln aus. Im '
      + 'Konfigurator geben Sie die Maße für jede Tür getrennt an. Türen im selben Haus haben oft '
      + 'unterschiedliche Maße.',
  },
  {
    question: 'Kann ich Doppelzylinder, Knaufzylinder und Halbzylinder mischen?',
    answer:
      'Ja. Die Bauform wählen Sie für jede Tür getrennt. Für die Gleichschließung zählt nicht die '
      + 'Bauform. Wichtig ist, dass alle Zylinder aus derselben Bestellung stammen.',
  },
  {
    question: 'Wie viele Schlüssel bekomme ich?',
    answer:
      'Die Zahl der Schlüssel legen Sie im zweiten Schritt des Konfigurators fest. Einige sind im '
      + 'Preis enthalten, jeder weitere wird einzeln berechnet. Jeder dieser Schlüssel sperrt alle '
      + 'Zylinder der Bestellung.',
  },
  {
    question: 'Kann ich später weitere Zylinder mit derselben Schließung nachbestellen?',
    answer:
      'Ja, wenn wir Ihre Schließung hinterlegen. Das wählen Sie im Konfigurator als Option aus. '
      + 'Ohne Hinterlegung können wir später nicht in jedem Fall passende Zylinder nachfertigen.',
  },
  {
    question: 'Wann brauche ich statt einer Gleichschließung eine Schließanlage?',
    answer:
      'Sobald nicht mehr jede Person überall hinein soll. Bei einer Gleichschließung öffnet jeder '
      + 'Schlüssel jede Tür. Wenn Sie festlegen möchten, wer welche Tür öffnet, brauchen Sie eine '
      + 'Schließanlage.',
  },
];
