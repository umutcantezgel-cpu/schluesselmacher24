'use client';

import { ERSATZSCHLOSS, schlossKonflikt, schlossTyp, systemName } from '@/lib/projektanfrage/schliessanlage-abus';
import { tuerName } from '@/lib/projektanfrage/schliessanlage-plan';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

import type { Ablauf } from './bausteine';

/**
 * Schloss passt nicht mehr zum Modell (A-202, Vorgabe Seite 8): Wir schlagen das 86TI/45 als Set vor, tauschen aber
 * nichts still aus. Steht im ersten Schritt und bei den Türen, bis der Kunde jede Position selbst entschieden hat.
 */
export function SchlossErsatz({ flow }: { flow: Ablauf }) {
  const d = flow.data;
  const betroffen = d.doors.flatMap((door, index) => {
    const schloss = schlossKonflikt(door, d);
    return schloss ? [{ door, index, schloss }] : [];
  });
  const setzeForm = (uid: string, type: string) =>
    flow.update({ doors: d.doors.map((door) => (door.uid === uid ? { ...door, type, details: undefined } : door)) });

  return betroffen.map(({ door, index, schloss }) => (
    <Alert key={door.uid} tone="warning" title={`${tuerName(door, index)}: anderes Schloss nötig`} role="status">
      <p>
        {schloss.name} gibt es nicht für {systemName(d)}. Passend ist das {ERSATZSCHLOSS.name} als Set mit Halbzylinder
        30/10 mm, Preis auf Anfrage.
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <Button type="button" onClick={() => setzeForm(door.uid, schlossTyp(ERSATZSCHLOSS.id))}>
          86TI/45 anfragen
        </Button>
        <Button type="button" variant="outline" onClick={() => setzeForm(door.uid, '')}>
          Ohne Schloss weiterplanen
        </Button>
      </div>
    </Alert>
  ));
}
