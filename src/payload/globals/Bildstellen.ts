import type { ArrayField, GlobalConfig } from 'payload';

import { BILDSTELLEN, bildstellenBeschriftung } from '../../lib/data/bildstellen-liste';
import { doppelteBildstellen } from '../../lib/data/bildstellen';
import { istTeam } from '../access/rollen';
import { nachGlobalAenderung } from '../hooks/revalidate';

/* ==========================================================================
   Global „Bildstellen“ (Paket FA-INHALT-04, Teil A): eigene Fotos für die Bildstellen, deren Motiv fest im
   Code steht. Je Zeile eine Stelle aus der festen Liste und ein Foto aus der Medienablage; die Seite zeigt
   das Foto statt der Zeichnung. Ohne Zeile bleibt die Zeichnung. Neue Stellen legt der Entwickler an
   (src/lib/data/bildstellen-liste.ts). Lesen: src/lib/data/bildstellen.ts.
   ========================================================================== */

const NAMEN = new Map<string, string>(BILDSTELLEN.map((b) => [b.schluessel, bildstellenBeschriftung(b)]));

/**
 * Jede Stelle nur einmal. Diese Prüfung ersetzt Payloads Standardprüfung der Zeilenzahl; `maxRows` blendet im
 * Admin nur den Knopf zum Hinzufügen aus. Auf dem Server begrenzen Pflichtauswahl, fester Wertevorrat und
 * „nur einmal“ die Zeilen auf die Zahl der Stellen.
 */
function nurEinmal(zeilen: unknown): true | string {
  const doppelt = doppelteBildstellen(zeilen);
  if (!doppelt.length) return true;
  return `Jede Bildstelle darf es nur einmal geben. Doppelt: ${doppelt.map((s) => NAMEN.get(s) ?? s).join('; ')}. Bitte eine der Zeilen entfernen.`;
}

const fotos: ArrayField = {
  name: 'fotos',
  type: 'array',
  label: 'Fotos',
  labels: { singular: 'Foto', plural: 'Fotos' },
  maxRows: BILDSTELLEN.length,
  admin: {
    description:
      'Eine Zeile je Bildstelle: Stelle wählen, Foto aus den Medien wählen oder neu hochladen. Die Seite zeigt das Foto, '
      + 'zugeschnitten auf das Format der Stelle. Ohne Zeile zeigt die Stelle ihre Zeichnung. Ein Foto erscheint nur mit '
      + 'Bildbeschreibung (Alternativtext) aus den Medien.',
  },
  validate: nurEinmal,
  fields: [
    {
      name: 'stelle',
      type: 'select',
      label: 'Bildstelle',
      required: true,
      options: BILDSTELLEN.map((b) => ({ label: bildstellenBeschriftung(b), value: b.schluessel })),
      admin: { description: 'Seite, Lage auf der Seite, gewünschtes Motiv und Format.' },
    },
    {
      name: 'bild',
      type: 'upload',
      relationTo: 'medien',
      label: 'Foto',
      required: true,
      admin: { description: 'Nur eigene Fotos oder Fotos mit Nutzungsrecht. Querformat, ruhiger Hintergrund.' },
    },
  ],
};

/** Fotos für die fest gezeichneten Bildstellen, ohne Entwickler pflegbar. */
export const Bildstellen: GlobalConfig = {
  slug: 'bildstellen',
  label: 'Bildstellen',
  admin: {
    group: 'Inhalte',
    description:
      'Eigene Fotos für Stellen, an denen die Seite heute eine Zeichnung zeigt. Fotos zu Produkten, Ratgebern, '
      + 'Leistungsseiten, Tutorials, Marken und Modellen pflegen Sie direkt dort.',
  },
  access: { read: istTeam, update: istTeam },
  hooks: { afterChange: [nachGlobalAenderung] },
  fields: [fotos],
};
