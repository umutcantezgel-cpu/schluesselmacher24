import { Profillinie } from '@/components/visual/profillinie';

/*
 * Eingangsvorhang der Startseite (A-176, Nutzerwunsch 14.12.2026): bei jedem Einstieg von außen deckt die
 * dunkle Fläche den Bildschirm (ohne Speicher lässt sich ein erster Besuch nicht erkennen). Die Wortmarke steigt
 * aus der Maske, darunter zeichnet sich das Schlüsselprofil, dann hebt sich der Vorhang (1,05 s bis 1,9 s) und gibt
 * den Hero frei, dessen Ladebewegung während des Hebens beginnt (ab 1,3 s).
 * Gesteuert nur über CSS und die Klasse `sm24-intro`, die `INTROSKRIPT` vor dem ersten Rendern setzt: ohne
 * Klasse (Neu laden, Zurück, Sprung von einer eigenen Seite mit Herkunftsangabe, „ruhig“, ohne JavaScript) bleibt er unsichtbar und kostet nichts.
 * Eine Berührung, eine Taste oder Scrollen nimmt ihn sofort weg. Rein dekorativ: `aria-hidden`, keine Links,
 * kein Fokus; der Inhalt darunter steht vollständig im HTML und wird nicht verzögert geladen.
 */
export function EingangVorhang() {
  return (
    <div aria-hidden="true" className="sm24-vorhang flaeche-dunkel">
      <div className="sm24-vorhang-inhalt flex flex-col items-center px-6">
        <span className="sm24-maske">
          <span className="sm24-vorhang-marke block whitespace-nowrap font-display font-bold tracking-tight text-foreground">
            SCHLÜSSELMACHER<span className="text-wortmarke-24">24</span>
          </span>
        </span>
        <Profillinie text="SCHLÜSSELMACHER24" groesse="gross" einschnitte={6} delay={0.32} className="mt-4 text-accent" />
      </div>
    </div>
  );
}
