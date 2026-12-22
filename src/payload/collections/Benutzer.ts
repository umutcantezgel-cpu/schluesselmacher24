import type { Access, CollectionConfig } from 'payload';

import { ROLLEN, feldNurInhaber, hatRolle, istInhaber } from '../access/rollen';
import { anmeldungBegrenzen, erstregistrierungSperren, passwortRegel } from '../hooks/benutzer-schutz';

/**
 * Lesen und Ändern: Inhaber alle Zugänge, sonst nur den eigenen. Gilt nur für Konten dieser Sammlung: Die Nummern zählt
 * die Datenbank je Sammlung ab 1, Konto 3 einer anderen Anmeldung träfe sonst den Zugang 3 des Teams (REQ-56).
 */
const inhaberOderEigenes: Access = ({ req: { user } }) => {
  if (user?.collection !== 'benutzer') return false;
  return hatRolle(user, 'inhaber') || { id: { equals: user.id } };
};

/**
 * Zugänge zum Backend. Es gibt bewusst keine offene Registrierung: Den ersten
 * Zugang legt src/scripts/admin-anlegen.ts aus SEED_ADMIN_EMAIL und
 * SEED_ADMIN_PASSWORD an (im Produktions-Build Pflicht, scripts/build.mjs);
 * /admin/create-first-user ist gesperrt (hooks/benutzer-schutz.ts).
 */
export const Benutzer: CollectionConfig = {
  slug: 'benutzer',
  labels: { singular: 'Benutzer', plural: 'Benutzer' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'rollen'],
    group: 'Verwaltung',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
  },
  hooks: {
    beforeOperation: [erstregistrierungSperren, passwortRegel, anmeldungBegrenzen],
  },
  access: {
    // Nur Konten mit Backend-Rolle kommen ins Backend.
    admin: ({ req: { user } }) => hatRolle(user, 'inhaber', 'mitarbeiter'),
    create: istInhaber,
    delete: istInhaber,
    unlock: istInhaber,
    read: inhaberOderEigenes,
    update: inhaberOderEigenes,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Name' },
    {
      name: 'rollen',
      type: 'select',
      label: 'Rollen',
      hasMany: true,
      required: true,
      defaultValue: ['mitarbeiter'],
      options: [...ROLLEN],
      saveToJWT: true,
      access: { create: feldNurInhaber, update: feldNurInhaber },
    },
  ],
};
