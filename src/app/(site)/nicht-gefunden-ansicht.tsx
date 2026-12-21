'use client';

/*
 * Als Client-Komponente steht die Ansicht samt Bild nur einmal im Bündel von `error.tsx`
 * und nicht in den Seitendaten jeder Seite (E7-L-39). Vorgerendert wird sie weiterhin.
 * `not-found.tsx` bleibt Serverkomponente, damit es Metadaten exportieren darf.
 */
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { FehlerAnsicht } from '@/components/layout/fehler-ansicht';

export function NichtGefundenAnsicht() {
  return (
    <FehlerAnsicht
      eyebrow="Fehler 404"
      title="Diese Seite gibt es nicht."
      lead="Die Adresse ist falsch geschrieben oder die Seite wurde verschoben. Unten finden Sie alle Bereiche im Überblick."
      aktionen={
        <>
          <ButtonLink href="/" pfeil>
            Zur Startseite
          </ButtonLink>
          <PfeilLink href="/service-und-termin/kontakt" variante="sektion">
            Kontakt aufnehmen
          </PfeilLink>
          <PfeilLink href="/informationsportal/schluesselarten-erkennen" variante="sektion">
            Oder eine Runde am Schlüsselbrett
          </PfeilLink>
        </>
      }
    />
  );
}
