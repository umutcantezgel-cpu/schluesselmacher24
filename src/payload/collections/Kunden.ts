import type { CollectionConfig, Field } from 'payload';

import { istInhaber, istTeam } from '../access/rollen';
import { kontoReste, sperreBeendetSitzungen } from '../hooks/kundenkonto';

/** Schreibt nur die Seite, nie jemand im Backend oder über die Schnittstelle. */
const vomSystem = {
  admin: { readOnly: true },
  access: { create: () => false, update: () => false },
} satisfies Partial<Field>;

/**
 * Kundenkonten (REQ-56, E-14), Anleitung: docs/betrieb/kundenkonto.md.
 *
 * Bewusst ohne `auth`: Kunden werden nie `req.user` und haben über die Payload-Schnittstelle keinerlei Zugriff.
 * Anmeldung und Zugriff laufen nur über src/lib/server/konto.ts. Ein Konto entsteht erst beim Einlösen eines Links.
 * Name, Anschrift und Telefon stehen weiter nur am Vorgang.
 */
export const Kunden: CollectionConfig = {
  slug: 'kunden',
  labels: { singular: 'Kundenkonto', plural: 'Kundenkonten' },
  admin: {
    group: 'Aufträge',
    useAsTitle: 'email',
    defaultColumns: ['email', 'letzteAnmeldungAm', 'gesperrt', 'createdAt'],
    description:
      'Konten entstehen mit der ersten Anmeldung über einen Link per E-Mail. Vorgänge gehören über die E-Mail-Adresse dazu. '
      + 'Konten ohne Anmeldung löscht der tägliche Lauf nach 12 Monaten.',
  },
  access: { read: istTeam, create: () => false, update: istTeam, delete: istInhaber },
  hooks: { afterChange: [sperreBeendetSitzungen], beforeDelete: [kontoReste] },
  fields: [
    { name: 'email', type: 'email', label: 'E-Mail', required: true, ...vomSystem },
    // Einziger Vergleichswert (emailSchluessel() in src/lib/konto/regeln.ts).
    { name: 'emailSchluessel', type: 'text', required: true, unique: true, index: true, ...vomSystem, admin: { hidden: true } },
    { name: 'letzteAnmeldungAm', type: 'date', label: 'Letzte Anmeldung', required: true, index: true, ...vomSystem },
    { name: 'erinnertAm', type: 'date', label: 'An die Löschung erinnert', ...vomSystem },
    {
      name: 'gesperrt',
      type: 'checkbox',
      label: 'Gesperrt',
      defaultValue: false,
      admin: { description: 'Beendet alle Anmeldungen sofort und verhindert neue. Persönliche Links und Statusabfrage bleiben.' },
    },
    { name: 'sperrGrund', type: 'text', label: 'Grund der Sperre', admin: { description: 'Nur für das Team sichtbar.' } },
  ],
};
