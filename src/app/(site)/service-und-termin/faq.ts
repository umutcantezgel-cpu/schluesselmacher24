import type { AccordionItem } from '@/components/ui/accordion';

/**
 * Sichtbare Fragen der Seite /service-und-termin, auch Grundlage der strukturierten Daten und der Karten des
 * KI-Beraters (A-141). Eigene Datei, weil eine Seitendatei in Next.js nur festgelegte Namen exportieren darf.
 */
export const SERVICE_FAQ: AccordionItem[] = [
  {
    question: 'Wie lange dauert es, bis eine große Schließanlage fertig ist?',
    answer: 'Das hängt stark vom Umfang ab. Zuerst kommen die Bestandsaufnahme und Ihre Freigabe des Schließplans. Wie lange Fertigung und Lieferung danach dauern, hängt vom Hersteller und vom Umfang ab. Den verbindlichen Zeitplan nennen wir mit dem Angebot. Die Montage stimmen wir so ab, dass Ihr Betrieb möglichst wenig gestört wird. Elektronische Systeme brauchen oft zusätzliche Vorbereitung an Netz und IT.'
  },
  {
    question: 'Sind elektronische Zutrittssysteme sicher vor Hackern?',
    answer: 'Völlige Sicherheit gibt es in der IT nicht. Deshalb empfehlen wir Systeme mit aktueller Verschlüsselung. Transponder, Leser und Steuergerät tauschen ihre Daten meist verschlüsselt aus. Wir achten auf ein sicher aufgebautes Netz. Außerdem empfehlen wir, die Software der Geräte regelmäßig zu aktualisieren.'
  },
  {
    question: 'Was passiert bei einem Stromausfall mit elektronischen Schlössern?',
    answer: 'Viele elektronische Teile an der Tür laufen mit Batterie oder haben einen Notstrom-Akku. Bei Zylindern mit Batterie werden Sie rechtzeitig gewarnt, wenn die Batterie schwach wird. Verkabelte Systeme lassen sich mit einer unterbrechungsfreien Stromversorgung absichern. Fluchtwege sind mechanisch so gebaut, dass man sie von innen jederzeit öffnen kann.'
  },
  {
    question: 'Kann man eine vorhandene mechanische Schließanlage elektronisch erweitern?',
    answer: 'Ja, oft geht das schrittweise, und es lohnt sich auch. Viel genutzte Außentüren bekommen zum Beispiel elektronische Zylinder oder einen Leser an der Wand. Innentüren bleiben mechanisch. Vorher prüfen wir die vorhandenen Türen und Einsteckschlösser genau. Alles muss zusammenpassen, und Zulassungen, etwa für den Brandschutz, dürfen nicht verloren gehen.'
  },
  {
    question: 'Was brauchen Sie für einen genauen Kostenvoranschlag?',
    answer: 'Wir brauchen möglichst genaue Angaben zum Objekt. Dazu gehören Zahl und Art der Türen, etwa Holz, Metall, Glas oder Brandschutztür. Wichtig sind auch die gewünschte Sicherheitsstufe, wer wohin darf und, wenn vorhanden, Grundrisse. Je mehr wir vorher wissen, desto genauer können wir planen und rechnen. Der Orientierungsrechner auf dieser Seite nennt für einzelne Serviceleistungen höchstens eine unverbindliche Spanne und ersetzt kein Angebot.'
  }
];
