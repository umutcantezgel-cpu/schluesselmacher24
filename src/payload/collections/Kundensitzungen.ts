import type { CollectionConfig } from 'payload';

import { istTeam } from '../access/rollen';

/**
 * Laufende Anmeldungen im Kundenkonto (E-14). Gespeichert ist nur der Hashwert des Cookies, und den liest auch das
 * Team nicht. Das Team beendet eine Anmeldung, indem es den Eintrag löscht; ändern oder anlegen kann es keinen.
 */
export const Kundensitzungen: CollectionConfig = {
  slug: 'kundensitzungen',
  labels: { singular: 'Anmeldung im Kundenkonto', plural: 'Anmeldungen im Kundenkonto' },
  admin: {
    group: 'Verwaltung',
    defaultColumns: ['kunde', 'createdAt', 'laeuftAbAm', 'beendetAm'],
    description: 'Eintrag löschen beendet diese Anmeldung sofort. Alle Anmeldungen auf einmal beendet die Sperre am Kundenkonto.',
  },
  access: { read: istTeam, create: () => false, update: () => false, delete: istTeam },
  fields: [
    { name: 'tokenHash', type: 'text', required: true, unique: true, index: true, admin: { hidden: true }, access: { read: () => false } },
    { name: 'kunde', type: 'relationship', relationTo: 'kunden', label: 'Kundenkonto', required: true, index: true },
    { name: 'laeuftAbAm', type: 'date', label: 'Gültig bis', required: true, index: true },
    { name: 'beendetAm', type: 'date', label: 'Beendet am' },
  ],
};
