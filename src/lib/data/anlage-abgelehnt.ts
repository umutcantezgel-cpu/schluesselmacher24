/**
 * Eine an einen Ausgangsvorgang gebundene Anlage ist nicht (mehr) zulässig (B28-AUTO-01B): Unter der Sperre
 * des Ausgangsvorgangs zeigt sich etwa, dass über denselben persönlichen Link schon ein Termin gebucht ist.
 * Die Meldung ist für Kunden geschrieben; `createRecord` gibt sie unverändert weiter.
 *
 * Eigene Datei ohne Abhängigkeiten: Viele Tests ersetzen `@/lib/data` durch eine Attrappe, diese Klasse aber
 * nicht. So erkennt `createRecord` den Fehler auch dort.
 */
export class AnlageAbgelehntFehler extends Error {
  constructor(meldung: string) {
    super(meldung);
    this.name = 'AnlageAbgelehntFehler';
  }
}
