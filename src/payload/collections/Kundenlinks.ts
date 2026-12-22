import type { CollectionConfig } from 'payload';

import { istTeam } from '../access/rollen';

/**
 * Einmal-Links zum Anmelden im Kundenkonto (E-14). Gespeichert ist nur der Hashwert des Schlüssels, und den liest auch
 * das Team nicht. Angelegt und verbraucht werden Links nur in src/lib/server/konto.ts, abgelaufene löscht der tägliche Lauf.
 */
export const Kundenlinks: CollectionConfig = {
  slug: 'kundenlinks',
  labels: { singular: 'Anmeldelink', plural: 'Anmeldelinks' },
  admin: {
    group: 'Verwaltung',
    useAsTitle: 'emailSchluessel',
    defaultColumns: ['emailSchluessel', 'createdAt', 'versand', 'verbrauchtAm'],
    description: 'Nur zum Nachsehen, ob ein Link gesendet wurde. Der Link selbst ist nicht gespeichert.',
  },
  access: { read: istTeam, create: () => false, update: () => false, delete: () => false },
  fields: [
    { name: 'tokenHash', type: 'text', required: true, unique: true, index: true, admin: { hidden: true }, access: { read: () => false } },
    { name: 'emailSchluessel', type: 'text', label: 'E-Mail', required: true, index: true },
    { name: 'laeuftAbAm', type: 'date', label: 'Gültig bis', required: true, index: true },
    { name: 'verbrauchtAm', type: 'date', label: 'Eingelöst am' },
    // Name aus KONTO_ZIELE (src/lib/konto/regeln.ts), nie eine Adresse.
    { name: 'ziel', type: 'text', label: 'Seite nach der Anmeldung', required: true },
    // Mail-Protokoll: nur, ob gesendet wurde. Text und Link stehen nirgends.
    { name: 'versand', type: 'text', label: 'Versand' },
  ],
};
