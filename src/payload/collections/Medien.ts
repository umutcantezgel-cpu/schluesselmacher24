import path from 'node:path';
import type { CheckboxField, CollectionConfig, SelectField } from 'payload';
import { select } from 'payload/shared';

import { istTeam, oeffentlich } from '../access/rollen';
import { dateiablagePruefen } from '../hooks/dateiablage';
import { erneuernHooks } from '../hooks/revalidate';
import { WORTMARKE_GROESSE, wortmarkeAblegen, wortmarkeAnbringen } from '../hooks/wortmarke';

/**
 * Öffentliche Bilder: echte Produkt- und Werkstattfotos. Sobald hier ein Foto hinterlegt und einer Bildstelle
 * zugeordnet ist, ersetzt es dort die Zeichnung, wenn es auf die Seite darf (`fuerSeiteFreigegeben` in
 * src/lib/data/medien.ts: Alternativtext und Angaben zu Kennzeichen und Personen, Paket FA-INHALT-04B).
 * Kundenuploads (Kundendateien, interne Dateien) sind eigene Ablagen und davon nicht betroffen.
 */

/** Auswahl „Auf dem Bild sind“; „Nichts davon“ steht allein. */
export const AUF_DEM_BILD = [
  { label: 'Nichts davon', value: 'nichts' },
  { label: 'Fahrzeug mit Kennzeichen', value: 'kennzeichen' },
  { label: 'Personen', value: 'personen' },
] as const;

type AufDemBild = (typeof AUF_DEM_BILD)[number]['value'];
const gewaehlt = (wert: unknown, was: AufDemBild) => Array.isArray(wert) && wert.includes(was);

/** Meldung, wenn „Nichts davon“ zusammen mit Kennzeichen oder Personen gewählt ist. */
export function aufDemBildFehler(wert: unknown): string | null {
  if (gewaehlt(wert, 'nichts') && (wert as unknown[]).length > 1) {
    return '„Nichts davon“ passt nicht zu Kennzeichen oder Personen. Bitte nur wählen, was zu sehen ist.';
  }
  return null;
}

const aufDemBild: SelectField = {
  name: 'aufDemBild',
  type: 'select',
  label: 'Auf dem Bild sind',
  hasMany: true,
  required: true,
  options: AUF_DEM_BILD.map((o) => ({ ...o })),
  // Erst die eigene Regel, dann die Prüfung von Payload (Pflicht, nur bekannte Werte).
  validate: (wert, optionen) => aufDemBildFehler(wert) ?? select(wert, optionen),
  admin: {
    description:
      'Kennzeichen und erkennbare Personen sind persönliche Daten. Ein solches Foto erscheint erst auf der Seite, wenn Sie darunter bestätigen. Im Zweifel ein anderes Foto wählen. Keine Rechtsberatung.',
  },
};

const kennzeichenUnkenntlich: CheckboxField = {
  name: 'kennzeichenUnkenntlich',
  type: 'checkbox',
  label: 'Kennzeichen unkenntlich gemacht',
  defaultValue: false,
  admin: {
    condition: (_, geschwister) => gewaehlt(geschwister?.aufDemBild, 'kennzeichen'),
    description: 'Ohne diesen Haken erscheint das Foto nicht auf der Seite.',
  },
};

const einwilligungLiegtVor: CheckboxField = {
  name: 'einwilligungLiegtVor',
  type: 'checkbox',
  label: 'Einwilligung der abgebildeten Personen liegt vor',
  defaultValue: false,
  admin: {
    condition: (_, geschwister) => gewaehlt(geschwister?.aufDemBild, 'personen'),
    description: 'Ohne diesen Haken erscheint das Foto nicht auf der Seite.',
  },
};

export const Medien: CollectionConfig = {
  slug: 'medien',
  labels: { singular: 'Bild', plural: 'Medien' },
  admin: {
    group: 'Inhalte',
    defaultColumns: ['filename', 'alt', 'aufDemBild', 'updatedAt'],
    // Vercel nimmt je Anfrage höchstens 4,5 MB an; größere Fotos scheitern beim Hochladen.
    description:
      'Fotos höchstens 4 MB groß hochladen (JPEG, PNG, WebP oder AVIF), am besten im Querformat mit 1600 bis 2560 Pixel Breite. Schritt für Schritt: docs/betrieb/bilder-pflegen.md.',
  },
  hooks: {
    // Ohne Dateiablage auf Vercel: klare Meldung statt eines allgemeinen Fehlers (hooks/dateiablage.ts).
    beforeOperation: [dateiablagePruefen],
    // Fassung mit Wortmarke beim Hochladen (hooks/wortmarke.ts).
    beforeChange: [wortmarkeAnbringen],
    // Geänderte oder gelöschte Fotos erscheinen sofort auf den Seiten.
    afterChange: [wortmarkeAblegen, ...erneuernHooks.afterChange],
    afterDelete: erneuernHooks.afterDelete,
  },
  access: {
    read: oeffentlich,
    create: istTeam,
    update: istTeam,
    delete: istTeam,
  },
  upload: {
    // Nie unter public/, sonst umginge die Auslieferung die Zugriffsprüfung.
    staticDir: path.resolve(process.cwd(), 'media'),
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    imageSizes: [
      { name: 'klein', width: 480 },
      { name: 'mittel', width: 960 },
      { name: 'gross', width: 1600 },
      WORTMARKE_GROESSE,
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Bildbeschreibung (Alternativtext)',
      required: true,
      admin: {
        description:
          'Was ist auf dem Bild zu sehen? Ein kurzer Satz, etwa: „Schlüsselfräse fräst einen Autoschlüssel nach Code.“ Wichtig für Barrierefreiheit und Suchmaschinen. Ohne Beschreibung erscheint das Foto nicht auf der Seite.',
      },
    },
    aufDemBild,
    kennzeichenUnkenntlich,
    einwilligungLiegtVor,
    {
      name: 'mitWortmarke',
      type: 'checkbox',
      label: 'Mit Wortmarke versehen',
      defaultValue: false,
      admin: {
        description:
          'Die Seite zeigt dann die Fassung mit der Wortmarke SCHLÜSSELMACHER24 unten rechts. Nur für eigene Fotos und nur, wenn das Bild dadurch nicht unruhig wirkt. Vorher ansehen: oben „Bildgrößen anzeigen“, dort „wortmarke“. Das Original bleibt unverändert. Fehlt die Fassung (ältere Fotos), die Datei einmal neu hochladen.',
      },
    },
  ],
};
