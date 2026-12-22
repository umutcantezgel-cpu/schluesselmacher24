/**
 * Eine nachgereichte Datei ließ sich dem Vorgang nicht zuordnen (E-07): falscher, abgelaufener oder schon
 * verbrauchter Upload-Schlüssel. Eigene Datei wie `anlage-abgelehnt.ts`, damit Tests mit einer Attrappe von
 * `@/lib/data` sie erkennen.
 */
export class DateienNichtZugeordnetFehler extends Error {
  constructor() {
    super('Nicht jede Datei ließ sich dem Vorgang zuordnen.');
    this.name = 'DateienNichtZugeordnetFehler';
  }
}
