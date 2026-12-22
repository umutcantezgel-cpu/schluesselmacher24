import type { AccordionItem } from '@/components/ui/accordion';
import { LIEFERZEIT_LANG } from '@/lib/projektanfrage/schliessanlage-daten';

/**
 * Fragen der Seite /schliessanlagen; gilt, solange in der Datenschicht keine Fragen gepflegt sind.
 * Eigene Datei, weil eine Seitendatei in Next.js nur festgelegte Namen exportieren darf; die Startseite
 * zeigt einzelne dieser Fragen wörtlich (Dokument 08, Abschnitt 15).
 */
export const SCHLIESSANLAGEN_FAQ: AccordionItem[] = [
  {
    question: 'Muss ich Abkürzungen wie HS und GHS kennen, bevor ich anfrage?',
    answer:
      'Nein. Im Konfigurator beschreiben Sie Ihr Objekt und wer welche Tür öffnen soll. Daraus '
      + 'machen wir einen Vorschlag für das passende System und besprechen ihn mit Ihnen.',
  },
  {
    question: 'Was ist der Unterschied zwischen einer Gleichschließung und einer Schließanlage?',
    answer:
      'Bei einer Gleichschließung öffnet jeder Schlüssel jede Tür. Eine Schließanlage legt fest, '
      + 'wer welche Tür öffnen darf. Dafür hat sie Stufen, vom Nutzerschlüssel bis zum '
      + 'Hauptschlüssel.',
  },
  {
    question: 'Kann ich eine Anlage später erweitern?',
    answer:
      'Ja. Die Schließanlage kann immer nach System bis zu einem gewissen Grad erweitert werden. '
      + 'Sagen Sie uns im Konfigurator, was Sie in den nächsten Jahren vorhaben, dann planen wir '
      + 'Reserven ein.',
  },
  {
    question: 'Ich habe schon eine Anlage. Können Sie sie ergänzen?',
    answer:
      'Das hängt vom vorhandenen System und vom Nachweis ab. Geben Sie im Konfigurator Hersteller, '
      + 'System und Sicherungskarte an, soweit Sie sie kennen. Laden Sie Ihren alten Schließplan '
      + 'hoch, wenn Sie ihn haben. Wir prüfen dann, was möglich ist.',
  },
  {
    question: 'Wie kommt der Preis zustande?',
    answer:
      'Eine Schließanlage wird nach Ihrem Schließplan gefertigt. Preis und Aufwand hängen von der '
      + 'Zahl der Schließstellen, Schlüssel und Ebenen ab. Deshalb nennen wir einen Betrag erst '
      + 'nach der Erfassung und nicht vorab auf der Seite. Die Sicherungskarte ist ohne Aufpreis dabei.',
  },
  {
    question: 'Wie lange dauert es bis zur Lieferung?',
    answer: LIEFERZEIT_LANG,
  },
  {
    question: 'Brauchen alle Türen denselben Zylinder?',
    answer:
      'Nein. In einer Anlage können Zylinder verschieden ausgestattet sein. Außentüren bekommen '
      + 'zum Beispiel mehr Schutz gegen Aufbohren und Ziehen, Innentüren eine einfachere '
      + 'Ausführung. Welche Tür was braucht, halten wir im Schließplan fest.',
  },
  {
    question: 'Was passiert, wenn ein Hauptschlüssel verloren geht?',
    answer:
      'Ein Hauptschlüssel öffnet viele Türen. Bei einer rein mechanischen Anlage müssen deshalb '
      + 'meist die betroffenen Zylinder getauscht oder umgestellt werden. Gehen an einer Tür oft '
      + 'Schlüssel verloren, kann dort eine elektronische Lösung sinnvoll sein. Eine verlorene '
      + 'Karte oder ein verlorener Transponder lässt sich dort sperren.',
  },
  {
    question: 'Wer darf Nachschlüssel bestellen?',
    answer:
      'Bei Anlagen mit Sicherungskarte nur, wer die Karte vorlegt. Ob das Schlüsselprofil, also '
      + 'die Form des Schlüssels, zusätzlich geschützt ist und wie lange, hängt vom Hersteller und '
      + 'vom System ab. Bewahren Sie die Karte getrennt von den Schlüsseln auf.',
  },
  {
    question: 'Was gilt an Flucht- und Rettungswegen?',
    answer:
      'Türen in Flucht- und Rettungswegen müssen sich in Fluchtrichtung jederzeit ohne Schlüssel '
      + 'öffnen lassen. Für Notausgänge gilt DIN EN 179, für Paniktüren DIN EN 1125. Dafür gibt es '
      + 'eigene Verschlüsse und passende Zylinder. Kennzeichnen Sie solche Türen im Konfigurator. '
      + 'Dann berücksichtigen wir sie im Schließplan.',
  },
  {
    question: 'Wie pflege ich die Zylinder?',
    answer:
      'Verwenden Sie kein Öl und kein Kriechöl. Beides verharzt und zieht Schmutz an. Geeignet ist '
      + 'ein Pflegespray für Schließzylinder nach Angabe des Herstellers.',
  },
];
