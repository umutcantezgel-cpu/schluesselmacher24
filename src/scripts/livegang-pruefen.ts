/**
 * Prüft vor dem Livegang, ob noch Redaktions-Platzhalter sichtbar wären:
 * - Firmendaten (Global „Einstellungen“, Tab „Firma“; ohne Datenbank
 *   content/settings.json),
 * - Mailadressen der Umgebung (Absender, Antwortadresse, Betriebsempfänger):
 *   nur als Hinweis, wenn sie nicht auf der eigenen Domain liegen,
 * - Stripe-Testschlüssel in der Produktion (E-08): nur als Hinweis, die
 *   Online-Zahlung bleibt dann aus (src/lib/umgebung.ts),
 * - Quelltext der Rechtsseiten unter src/app/(site)/rechtliches/,
 * - Beispiel-Einträge (A-046): SM24_BEISPIELE=1 oder ein veröffentlichtes
 *   Produkt aus den Musterdaten ohne Beispiel-Haken (ohne Datenbank
 *   content/code-lines.json und die Standardartikel),
 * - Kontaktdaten in den Inhalten (FA-27-17): Testkontakte, frühere und fremde
 *   Kontaktdaten und Redaktionsreste in den gepflegten Texten der Datenbank,
 *   mit den Mustern des Prüfwerkzeugs reste.mjs (kontaktFunde). Ohne
 *   Datenbank entfällt dieser Abschnitt: Dann gibt es keine gepflegten Texte.
 *
 * Seitenzahlen oder eine Mindestzahl an Codelinien erwartet die Prüfung nicht:
 * Ohne echte Produkte hat der Shop keine Produktseiten.
 *
 *   npm run pruefen:livegang
 *
 * Exit 1 bei einem Fund. Der Produktions-Build bricht dann ab
 * (scripts/build.mjs), andere Builds warnen nur. Ohne Datenbank (Schaufenster)
 * läuft die Prüfung im Build nicht.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

import config from '@payload-config';
import { createLocalReq, getPayload } from 'payload';

import { JsonFileAdapter } from '../lib/data/json-adapter';
import { einstellungenZuPayload } from '../lib/data/payload-mapping';
import {
  beispielFunde,
  firmendatenFunde,
  gueltigeKontakte,
  inhaltsTexte,
  kontaktFunde,
  rechtsseitenFunde,
  umgebungsMailFunde,
  type Fund,
  type ProduktEintrag,
} from '../lib/livegang-pruefung';
import type { Settings } from '../lib/types';
import { TESTSCHLUESSEL_HINWEIS, mitDatenbank, testschluesselInProduktion } from '../lib/umgebung';

async function firmendaten(): Promise<Fund[]> {
  if (!mitDatenbank()) {
    const settings = JSON.parse(readFileSync(path.resolve(process.cwd(), 'content/settings.json'), 'utf8')) as Settings;
    console.log('Ohne Datenbank: Firmendaten aus content/settings.json.');
    return firmendatenFunde(einstellungenZuPayload(settings).firma as Record<string, unknown>);
  }
  const payload = await getPayload({ config });
  const einstellungen = await payload.findGlobal({ slug: 'einstellungen', depth: 0, overrideAccess: true });
  return firmendatenFunde(einstellungen.firma as Record<string, unknown>, await createLocalReq({}, payload));
}

async function produkte(): Promise<ProduktEintrag[]> {
  if (!mitDatenbank()) {
    const dateien = new JsonFileAdapter();
    const [linien, artikel] = await Promise.all([dateien.read('codeLines'), dateien.read('standardArticles')]);
    return [...linien.filter((l) => l.active), ...artikel].map((e) => ({ kennung: e.id, name: e.name, beispiel: e.example === true }));
  }
  const payload = await getPayload({ config });
  // Nur Veröffentlichtes: ohne Entwürfe und ohne Papierkorb.
  const { docs } = await payload.find({
    collection: 'produkte',
    where: { _status: { equals: 'published' } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return docs.map((doc) => ({ kennung: doc.kennung ?? '', name: doc.name, beispiel: doc.beispiel === true }));
}

/** Kontaktdaten in den gepflegten Inhalten der Datenbank (FA-27-17); ohne Datenbank gibt es keine. */
async function inhaltsKontakte(): Promise<{ funde: Fund[]; texte: number } | null> {
  if (!mitDatenbank()) return null;
  const payload = await getPayload({ config });
  const einstellungen = await payload.findGlobal({ slug: 'einstellungen', depth: 0, overrideAccess: true });
  const texte = await inhaltsTexte(payload);
  return { funde: kontaktFunde(texte, gueltigeKontakte(einstellungen)), texte: texte.length };
}

try {
  const funde = [
    ...(await firmendaten()),
    ...beispielFunde(await produkte()),
    ...rechtsseitenFunde(path.resolve(process.cwd(), 'src/app/(site)/rechtliches')),
  ];

  // Eigener Abschnitt: Ein Fund ist ein Fehler wie die übrigen. Die Meldung nennt Sammlung, Eintrag, Feld,
  // Fundstück, Auszug und den Pfad im Admin (docs/betrieb/admin-alltag.md, Abschnitt 13).
  const kontakte = await inhaltsKontakte();
  if (kontakte === null) {
    console.log('Kontaktdaten in den Inhalten: ohne Datenbank keine gepflegten Inhalte, Abschnitt entfällt.');
  } else if (kontakte.funde.length === 0) {
    console.log(`Kontaktdaten in den Inhalten: ${kontakte.texte} Texte geprüft, keine Testkontakte, früheren oder fremden Kontaktdaten gefunden.`);
  } else {
    console.error(
      `Kontaktdaten in den Inhalten: ${kontakte.texte} Texte geprüft, ${kontakte.funde.length} Funde `
      + '(Testkontakte, frühere oder fremde Kontaktdaten, Redaktionsreste).',
    );
    for (const fund of kontakte.funde) console.error(`  ${fund.ort}\n    ${fund.hinweis}`);
  }

  // Mailadressen der Umgebung: Hinweis, kein Abbruch. Absender und Antwortadresse dürfen erst
  // auf die eigene Domain zeigen, wenn das Postfach dort steht (docs/betrieb/mail-einrichten.md);
  // ein erzwungener Wechsel vorher ließe Antworten von Kunden ins Leere laufen.
  const hinweise = umgebungsMailFunde();
  if (hinweise.length > 0) {
    console.warn(`Livegang-Prüfung: ${hinweise.length} Hinweise zu den Mailadressen der Umgebung (blockieren nicht).`);
    for (const hinweis of hinweise) console.warn(`  ${hinweis.ort}  ${hinweis.hinweis}`);
  }

  // Testschlüssel (E-08): Hinweis, kein Abbruch. Die Seite läuft, nur ohne Online-Zahlung.
  if (testschluesselInProduktion()) console.warn(`Livegang-Prüfung: Hinweis zur Online-Zahlung (blockiert nicht). ${TESTSCHLUESSEL_HINWEIS}`);

  const kontaktZahl = kontakte?.funde.length ?? 0;
  if (funde.length === 0) {
    console.log('Livegang-Prüfung: keine Platzhalter und keine veröffentlichten Beispiele gefunden.');
    if (kontaktZahl === 0) process.exit(0);
  } else {
    console.error(`Livegang-Prüfung: ${funde.length} Funde (Platzhalter oder veröffentlichte Beispiele).`);
    for (const fund of funde) console.error(`  ${fund.ort}  ${fund.hinweis}`);
  }
  if (kontaktZahl > 0) console.error(`Livegang-Prüfung: ${kontaktZahl} Funde unter „Kontaktdaten in den Inhalten“ (oben).`);
  process.exit(1);
} catch (error) {
  console.error('Livegang-Prüfung fehlgeschlagen.', error);
  process.exit(1);
}
