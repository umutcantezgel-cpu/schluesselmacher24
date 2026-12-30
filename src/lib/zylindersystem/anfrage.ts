import { formatCents } from '@/lib/format';
import type { SummarySection } from '@/lib/types';

import { systemBestellungSchema } from './bestellung-schema';
import {
  aufstellungZeilen,
  bereinigteBestellung,
  bestellDetails,
  bestellungProblem,
  fuerModell,
  offenText,
  postenText,
  preisAufstellung,
  preiseBestaetigt,
  schluesselText,
  summeText,
} from './kern';
import type { SystemBestellung, ZylinderSystemDaten } from './typen';

/* ==========================================================================
   Zylindersysteme: kostenlose Anfrage mit der vollständigen Zusammenstellung (Paket B28-MAGTEC-01).

   Solange die Preise eines Systems nicht freigegeben sind (`preiseBestaetigt: false`), ein Zylinder ein Sondermaß
   hat oder ein Vorhängeschloss dabei ist, endet der Konfigurator nicht im Warenkorb, sondern in einer Anfrage, für BKS PZ 88 wie für ABUS Magtec. Wie beim Schließplan-Planer prüft der
   Server die Zusammenstellung aus dem Browser selbst und baut Daten und Zusammenfassung des Vorgangs
   neu; die Zusammenfassung aus dem Browser fällt weg. Reine Funktionen, ohne Server-Abhängigkeit.
   ========================================================================== */

/** Kennung im payload, an der der Server eine Anfrage aus einem Zylindersystem-Konfigurator erkennt. */
export const SYSTEM_ANFRAGE_QUELLE = 'zylindersystem-konfigurator';
export const SYSTEM_NOTIZ_HOECHSTENS = 2000;

export type SystemAnfrageVorgang =
  | { ok: true; payload: Record<string, unknown>; summary: SummarySection[] }
  | { ok: false; fehler?: string };

/** Zusammenfassung des Vorgangs: je Zylinder bzw. für die Schließung ein Abschnitt, dann Preis, Lieferumfang und Nachricht. */
export function anfrageZusammenfassung(alle: ZylinderSystemDaten, b: SystemBestellung, notiz = ''): SummarySection[] {
  const daten = fuerModell(alle, b.modell);
  const a = preisAufstellung(daten, b);
  const position = daten.profil.position[b.weg];
  // Wie die Übersicht im Konfigurator: je Zylinder („Zylinder 2 · Bürotür“) bzw. für die Schließung ein Abschnitt.
  const bloecke: SummarySection[] = a.bloecke.map((block) => ({
    title: block.titel,
    rows: [
      ...block.posten.flatMap((p) => {
        const name = b.weg === 'einzel' ? 'Zylinder' : p.name;
        return [{ label: name, value: postenText(p, a.typBezeichnung) }, ...(p.zubehoer ?? []).map((z) => ({ label: `${name} · ${z.label}`, value: z.value }))];
      }),
      ...(block.schloesser ?? []).map((s) => ({ label: s.name, value: s.text })),
      { label: 'Schlüssel', value: schluesselText(b.weg, block.schluessel) },
      { label: b.weg === 'einzel' ? 'Summe dieses Zylinders' : 'Summe der Schließung', value: summeText({ ...block, ...(b.weg === 'sperr' ? { schloesserOffen: a.schloesserOffen } : {}) }) },
    ],
  }));
  return [
    {
      title: 'Zusammenstellung',
      rows: [
        { label: 'System und Weg', value: position.label },
        { label: 'Art', value: position.kurz },
        { label: 'Zylinder gesamt', value: `${a.zylinderAnzahl} Stück` },
        {
          label: 'Schlüssel gesamt',
          value: `${a.schluesselGesamt} Stück, davon ${a.schluesselEnthalten} enthalten und ${a.schluesselZusaetzlich} zusätzlich`,
        },
      ],
    },
    ...bloecke,
    {
      title: 'Preis',
      rows: [
        ...(offenText(a)
          ? [
              { label: 'Preis auf Anfrage', value: offenText(a) },
              ...(a.summeCents > 0 ? [{ label: 'Zwischensumme der übrigen Zylinder und Schlüssel laut Preisraster', value: formatCents(a.summeCents) }] : []),
            ]
          : [{ label: 'Summe laut Preisraster', value: formatCents(a.summeCents) }]),
        {
          label: 'Stand',
          value: preiseBestaetigt(daten)
            ? `Preisstand ${daten.preisstand}. Bruttopreis inkl. 19 % USt., zzgl. Versand.`
            : `Preise in Abstimmung (Preisstand ${daten.preisstand}). Bruttopreis inkl. 19 % USt., zzgl. Versand; Sie bekommen ein Angebot.`,
        },
      ],
    },
    { title: 'Lieferumfang', rows: [{ label: 'Lieferumfang', value: daten.lieferumfang }] },
    ...(notiz ? [{ title: 'Nachricht', rows: [{ label: 'Nachricht', value: notiz }] }] : []),
  ];
}

/**
 * Prüft das payload einer Anfrage aus dem Konfigurator eines Zylindersystems und baut es neu: Zusammenstellung
 * nach Schema und ohne Befund des Fachkerns, Texte bereinigt, Notiz gekürzt, Aufstellung und Angaben vom
 * Server. Felder aus dem Browser, die der Konfigurator nicht schickt, fallen weg.
 */
export function systemAnfrageVorgang(payload: Record<string, unknown>, alle: ZylinderSystemDaten): SystemAnfrageVorgang {
  const form = systemBestellungSchema.safeParse(payload.bestellung);
  if (!form.success) return { ok: false };
  const bestellung = bereinigteBestellung(form.data);
  const daten = fuerModell(alle, bestellung.modell);
  const position = daten.profil.position[bestellung.weg];
  const problem = bestellungProblem(daten, bestellung);
  if (problem) return { ok: false, fehler: `${position.label}: ${problem}` };
  // Einwilligung in die Verarbeitung ist Pflicht, wie im Formular.
  if (payload.consent !== true) return { ok: false, fehler: 'Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu.' };
  const notiz = typeof payload.notiz === 'string' ? payload.notiz.trim().slice(0, SYSTEM_NOTIZ_HOECHSTENS) : '';
  const aufstellung = preisAufstellung(daten, bestellung);
  return {
    ok: true,
    payload: {
      quelle: SYSTEM_ANFRAGE_QUELLE,
      system: daten.id,
      productId: position.productId,
      bestellung,
      notiz,
      consent: true,
      preisstand: daten.preisstand,
      preiseBestaetigt: preiseBestaetigt(daten),
      // Summe laut Preisraster, nur zur Orientierung: Das Angebot nennt den verbindlichen Preis. Zylinder ohne Preis
      // sind darin nicht enthalten und stehen als Stückzahl daneben.
      richtwertCents: aufstellung.summeCents,
      ...(aufstellung.preisOffen ? { preisAufAnfrage: aufstellung.preisOffen } : {}),
      ...(aufstellung.schloesserOffen ? { schloesserAufAnfrage: aufstellung.schloesserOffen } : {}),
      zeilen: aufstellungZeilen(aufstellung),
      details: bestellDetails(daten, bestellung),
    },
    summary: anfrageZusammenfassung(daten, bestellung, notiz),
  };
}
