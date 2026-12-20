import { RAETSEL, type RaetselId } from '@/lib/werkstatt/plan';
import { raetselDaten } from '@/lib/werkstatt/raetsel';

import { RaetselBrett } from './raetsel-brett';
import { huelle, StandFigur, TEIL_FIGUREN } from './teile';

/**
 * Werkstatt-Rätsel einer Übersichtsseite (A-190), für `PageHeader` (`raetsel`): Daten aus dem Lexikon und die Figur
 * entstehen auf dem Server, das Brett spielt im Browser.
 */
export function WerkstattRaetsel({ id }: { id: RaetselId }) {
  const daten = raetselDaten(id);
  const figur = TEIL_FIGUREN[RAETSEL[id].teil];
  const { b, h } = huelle(figur);
  return (
    <RaetselBrett
      daten={daten}
      masse={{ b, h }}
      figur={<StandFigur figur={figur} label={`Teil auf dem Brett: ${daten.merkmale}`} className="sm24-buehne-figur" />}
    />
  );
}
