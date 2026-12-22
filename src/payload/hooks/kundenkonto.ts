import type { CollectionAfterChangeHook, CollectionBeforeDeleteHook } from 'payload';

/* Kundenkonto (E-14): Sperre und Löschung wirken sofort, gleich ob über das Backend oder über die Seite. */

/**
 * Ein gesperrtes Konto hat keine laufende Anmeldung mehr. Die Seite prüft die Sperre ohnehin bei jedem Aufruf;
 * beendet werden die Anmeldungen zusätzlich, damit sie nach dem Aufheben der Sperre nicht wieder aufleben.
 */
export const sperreBeendetSitzungen: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (!doc.gesperrt) return doc;
  await req.payload.update({
    collection: 'kundensitzungen',
    where: { and: [{ kunde: { equals: doc.id } }, { beendetAm: { exists: false } }] },
    data: { beendetAm: new Date().toISOString() },
    overrideAccess: true,
    req,
  });
  return doc;
};

/** Mit dem Konto gehen seine Anmeldungen und offenen Links. Vorgänge bleiben unberührt. */
export const kontoReste: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const konto = await req.payload.findByID({ collection: 'kunden', id, depth: 0, overrideAccess: true, req });
  await req.payload.delete({ collection: 'kundensitzungen', where: { kunde: { equals: id } }, overrideAccess: true, req });
  await req.payload.delete({
    collection: 'kundenlinks',
    where: { emailSchluessel: { equals: konto.emailSchluessel } },
    overrideAccess: true,
    req,
  });
};
