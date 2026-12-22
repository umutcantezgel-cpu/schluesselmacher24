'use client';

import dynamic from 'next/dynamic';

/*
 * Das Formular lädt nach (JS-Budget): Der Upload wiegt rund 30 KB, gebraucht wird er nur bei Vorgängen mit offenem
 * Nachweis. Der Server liefert das Formular weiter fertig im HTML; das Skript kommt erst, wenn es auf der Seite steht.
 */
export const NachweisFormularSpaet = dynamic(() => import('./nachweis-formular').then((modul) => modul.NachweisFormular));
