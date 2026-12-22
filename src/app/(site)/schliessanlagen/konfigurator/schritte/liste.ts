import type { FlowStep } from '@/lib/flow/use-flow';

/** Schritte des Projektkonfigurators (REQ-43); dieselbe Reihenfolge prüft der Server (`PRUEFSCHRITTE`). */
export const STEPS: FlowStep[] = [
  {
    id: 'kundentyp',
    short: 'Kundentyp',
    title: 'Wer plant das Projekt?',
    hint: 'Zwei kurze Fragen: für wen die Anlage ist und welche Marke Sie wünschen.',
  },
  {
    id: 'objekt',
    short: 'Objekt',
    title: 'Ihr Objekt',
    hint: 'Grobe Zahlen genügen. Sie können später noch korrigieren.',
  },
  {
    id: 'bestand',
    short: 'Bestand',
    title: 'Bestehende Anlage',
    hint: 'Wenn schon eine Anlage vorhanden ist, prüfen wir zuerst, ob sie erweitert werden kann.',
  },
  {
    id: 'erweiterung',
    short: 'Erweiterung',
    title: 'Erweiterung in der Zukunft',
    hint: 'Die Schließanlage kann immer nach System bis zu einem gewissen Grad erweitert werden.',
  },
  {
    id: 'tueren',
    short: 'Türen',
    title: 'Türen und Schließstellen',
    hint: 'Eine Zeile je Tür. Gleiche Türen können Sie über die Anzahl zusammenfassen.',
  },
  {
    id: 'berechtigungen',
    short: 'Schlüssel',
    title: 'Wer öffnet welche Türen?',
    hint: 'Legen Sie für jede Gruppe einen Schlüssel an und haken Sie die Türen an. Namen von Personen brauchen wir nicht.',
  },
  {
    id: 'dokumente',
    short: 'Unterlagen',
    title: 'Unterlagen hochladen',
    hint: 'Alles freiwillig. Jede Unterlage verkürzt die Rückfragen.',
  },
  {
    id: 'service',
    short: 'Service',
    title: 'Montage, Beratung und Zeitraum',
    hint: 'Damit wir wissen, wie viel Sie selbst übernehmen möchten.',
  },
  {
    id: 'abschluss',
    short: 'Abschluss',
    title: 'Schließplan, Kontakt und Zusammenfassung',
    hint: 'Bitte prüfen Sie Ihre Angaben, bevor Sie das Projekt absenden.',
  },
];
