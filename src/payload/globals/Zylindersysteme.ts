import { ValidationError, type ArrayField, type CheckboxField, type Field, type GlobalBeforeChangeHook, type GlobalConfig, type NumberField, type Tab, type TextField } from 'payload';

import { heuteInBerlin } from '../../lib/berliner-zeit';
import { ZYLINDERSYSTEME, zylindersystemPruefen, type ZylinderSystemName } from '../../lib/data/zylindersysteme';
import {
  PFLEGE_GRENZEN,
  anzahlFehler,
  ausfuehrungenFehler,
  betragFehler,
  innenFehler,
  kennungFehler,
  masseFehler,
  mitFreigabe,
  mitFreilauf,
  mitNachbestellung,
  modellBetraege,
  pflegeBezeichnung,
  preisstandFehler,
  preisstandNachAenderung,
  schluesselSpanneFehler,
  type PflegeAusfuehrung,
  type PflegeDaten,
  type SystemPflege,
} from '../../lib/zylindersystem/pflege';
import { istInhaber, istTeam } from '../access/rollen';
import { euroFeld } from '../fields/gemeinsam';
import { nachGlobalAenderung } from '../hooks/revalidate';

/* ==========================================================================
   Global „Zylindersysteme (PZ 88, Magtec)“ (Paket B28-PZ88-02): Preisregeln von BKS PZ 88 und
   ABUS Magtec 1500 und 2500 im Admin, ein Reiter je System. Startwert ist der Inhalt von `content/bks-pz88.json`
   und `content/abus-magtec.json` (Seed); Texte, Kennungen und die Stufenrechnung bleiben dort.
   Jede Prüfung meldet sich im Klartext am Feld; vor dem Speichern prüft das Global zusätzlich das ganze
   System, damit Seite, Warenkorb und Kasse nie an gespeicherten Werten scheitern.
   ========================================================================== */

const ok = (meldung: string | null | undefined): true | string => meldung ?? true;

type Geschwister = { siblingData?: Partial<SystemPflege> & Partial<PflegeAusfuehrung> };

function betrag(name: keyof SystemPflege, label: string, breite: string, beschreibung: string): NumberField {
  return euroFeld(name, label, {
    required: true,
    validate: (wert: unknown) => ok(betragFehler(wert)),
    admin: { width: breite, step: 0.01, description: beschreibung },
  });
}

function anzahl(name: keyof SystemPflege, label: string, min: number, max: number, beschreibung: string, zusatz?: (wert: unknown, zeile: Partial<SystemPflege>) => string | null): NumberField {
  return {
    name,
    type: 'number',
    label,
    required: true,
    min,
    max,
    admin: { width: '25%', step: 1, description: beschreibung },
    validate: (wert: unknown, { siblingData }: Geschwister) => ok(anzahlFehler(wert, min, max) ?? zusatz?.(wert, siblingData ?? {})),
  };
}

/** Betrag, den das Global erst seit A-202 führt: Die Spalte bleibt leer, bis der Seed den Startwert einträgt. */
function neuerBetrag(name: keyof SystemPflege, label: string, breite: string, beschreibung: string): NumberField {
  return { ...betrag(name, label, breite, beschreibung), required: false } as NumberField;
}

/** Bezug der Schlüsselzahlen, bei beiden Systemen gleich (E-01). */
const SCHLUESSEL_BEZUG = 'je bestelltem Zylinder, auch wenn alle Zylinder mit demselben Schlüssel schließen';

function ausfuehrungenFeld(basis: PflegeDaten): ArrayField {
  const vonKennung = (kennung: unknown) => basis.ausfuehrungen.find((a) => a.id === kennung);
  const kennung: TextField = {
    name: 'kennung',
    type: 'text',
    label: 'Kennung',
    required: true,
    admin: { width: '25%', readOnly: true },
    validate: (wert: unknown) => ok(kennungFehler(basis, wert)),
  };
  const bezeichnung: TextField = {
    name: 'bezeichnung',
    type: 'text',
    label: 'Ausführung',
    admin: { width: '55%', readOnly: true, description: 'Kommt beim Speichern aus dem Startbestand.' },
  };
  const angeboten: CheckboxField = {
    name: 'angeboten',
    type: 'checkbox',
    label: 'Angeboten',
    defaultValue: true,
    admin: { width: '20%', description: 'Ohne Haken ist diese Ausführung nicht wählbar.' },
  };
  const aussenMm: TextField = {
    name: 'aussenMm',
    type: 'text',
    label: 'Außenmaße in mm',
    required: true,
    admin: {
      width: '50%',
      description:
        'Wählbare Maße, aufsteigend und mit Komma getrennt, z. B. „30, 35, 40“. Beim Halbzylinder die Schlüsselseite. '
        + 'Nennen die Hinweise der Seite einen Maßbereich, sagen Sie bei einer Änderung bitte dem Entwickler Bescheid.',
    },
    validate: (wert: unknown) => ok(masseFehler(wert, basis.regeln)),
  };
  const innenMm: TextField = {
    name: 'innenMm',
    type: 'text',
    label: 'Innenmaße in mm',
    admin: { width: '50%', description: 'Wie die Außenmaße; beim Knaufzylinder die Knaufseite. Beim Halbzylinder leer lassen.' },
    validate: (wert: unknown, { siblingData }: Geschwister) => {
      const a = vonKennung(siblingData?.kennung);
      return a ? ok(innenFehler(basis, a, wert)) : true;
    },
  };
  return {
    name: 'ausfuehrungen',
    type: 'array',
    label: 'Ausführungen',
    labels: { singular: 'Ausführung', plural: 'Ausführungen' },
    // Die Ausführungen kommen aus dem Startbestand: nichts hinzufügen, nichts umsortieren.
    maxRows: basis.ausfuehrungen.length,
    admin: {
      isSortable: false,
      description:
        'Je Ausführung: angeboten ja oder nein und die wählbaren Maße. Bitte keine Ausführung hinzufügen oder löschen; '
        + 'zum Abschalten den Haken „Angeboten“ entfernen. Eine neue Ausführung legt der Entwickler an.',
    },
    validate: (zeilen: unknown) => (Array.isArray(zeilen) ? ok(ausfuehrungenFehler(basis, zeilen as PflegeAusfuehrung[])) : true),
    fields: [
      { type: 'row', fields: [kennung, bezeichnung, angeboten] },
      { type: 'row', fields: [aussenMm, innenMm] },
    ],
  };
}

/** Reiter eines Systems; welche Felder es führt, folgt aus seinem Startbestand. */
function systemReiter(name: ZylinderSystemName): Tab {
  const { titel, start } = ZYLINDERSYSTEME[name];
  const basis: PflegeDaten = start();
  const r = basis.regeln;
  const gefahr = basis.ausfuehrungen.some((a) => a.funktion === 'not-und-gefahrenfunktion') ? 'Not- und Gefahrenfunktion' : 'Gefahrenfunktion';
  const [erstes, ...weitere] = basis.modelle ?? [];
  const zuModell = erstes ? ` ${erstes.name.replace(basis.name, '').trim()}` : '';
  const halbFest = basis.ausfuehrungen.some((a) => a.festesInnenMm !== undefined);

  const kopf: Field[] = [
    {
      name: 'preisstand',
      type: 'text',
      label: 'Preisstand',
      required: true,
      admin: {
        width: '50%',
        description:
          'Datum der Preise (JJJJ-MM-TT); steht auf der Seite und in Anfragen. Ändern Sie Preise und lassen dieses Datum stehen, '
          + 'setzt es sich beim Speichern auf heute.',
      },
      validate: (wert: unknown) => ok(preisstandFehler(wert)),
    },
  ];
  if (mitFreigabe(basis)) {
    kopf.unshift({
      name: 'preiseBestaetigt',
      type: 'checkbox',
      label: 'Preise bestätigt (bestellbar)',
      defaultValue: false,
      admin: {
        width: '50%',
        description:
          `Ohne Haken steht auf der Seite „Preise in Abstimmung“, und Kunden schicken ihre Zusammenstellung als kostenlose Anfrage. `
          + `Mit Haken ist ${titel} über Warenkorb und Kasse bestellbar.`,
      },
    });
  }

  const fields: Field[] = [
    { type: 'row', fields: kopf },
    {
      type: 'row',
      fields: [
        betrag('doppelzylinder', `Grundpreis Doppelzylinder${zuModell}`, '33%', `Je Zylinder bei Maßen ohne Zuschlag, ohne ${gefahr}.`),
        betrag('knaufzylinder', `Grundpreis Knaufzylinder${zuModell}`, '33%', 'Je Zylinder bei Maßen ohne Zuschlag.'),
        betrag('halbzylinder', `Grundpreis Halbzylinder${zuModell}`, '34%', 'Je Zylinder bei Maßen ohne Zuschlag.'),
      ],
    },
    ...weitere.map((modell): Field => ({
      type: 'row',
      fields: modellBetraege(basis)
        .filter(([, id]) => id === modell.id)
        .map(([feld, , regel]) =>
          neuerBetrag(
            feld,
            `Grundpreis ${{ doppelzylinderCents: 'Doppelzylinder', knaufzylinderCents: 'Knaufzylinder', halbzylinderCents: 'Halbzylinder' }[regel]} ${modell.name.replace(basis.name, '').trim()}`,
            '33%',
            'Je Zylinder bei Maßen ohne Zuschlag. Alle Aufpreise und Schlüsselregeln gelten für beide Modelle.',
          ),
        ),
    })),
    {
      type: 'row',
      fields: [
        betrag(
          'gefahrenfunktionAufpreis',
          `Aufpreis ${gefahr}`,
          '50%',
          `Kommt beim Doppelzylinder mit ${gefahr} zum Grundpreis hinzu. Beim Knaufzylinder gibt es dafür keinen Aufpreis.`,
        ),
        betrag(
          'verlaengerungJeStufeUndSeite',
          'Zuschlag je Stufe und Seite',
          '50%',
          `Ab ${r.ersteStufeAbMm} mm kommt je ${r.stufeMm} mm über ${r.grundMm} mm eine Stufe hinzu, je verlängerter Seite`
            + (halbFest ? '; beim Halbzylinder nur auf der Schlüsselseite.' : '.'),
        ),
      ],
    },
    {
      type: 'row',
      fields: [
        anzahl(
          'schluesselInklusive',
          'Schlüssel enthalten',
          0,
          PFLEGE_GRENZEN.inklusiveMax,
          `Im Preis enthaltene Schlüssel ${SCHLUESSEL_BEZUG}. Die Texte der Seite nennen ${r.schluesselInklusive}; `
            + 'ändern Sie die Zahl, sagen Sie bitte dem Entwickler Bescheid, damit Hinweise und Fragen passen.',
        ),
        betrag('schluesselPreis', 'Preis je weiterem Schlüssel', '25%', 'Für jeden Schlüssel über die enthaltenen hinaus.'),
        anzahl('schluesselMin', 'Schlüssel mindestens', 1, PFLEGE_GRENZEN.schluesselMax, `Kleinste wählbare Zahl ${SCHLUESSEL_BEZUG}.`),
        anzahl(
          'schluesselMax',
          'Schlüssel höchstens',
          1,
          PFLEGE_GRENZEN.schluesselMax,
          `Größte wählbare Zahl ${SCHLUESSEL_BEZUG}.`,
          (wert, zeile) => schluesselSpanneFehler(zeile.schluesselMin, wert),
        ),
      ],
    },
  ];
  if (mitFreilauf(basis)) {
    fields.push({
      type: 'row',
      fields: [
        neuerBetrag(
          'freilaufAufpreis',
          'Aufpreis Freilaufkupplung',
          '50%',
          'Kommt beim Doppelzylinder mit Freilaufkupplung zum Grundpreis hinzu. Freilauf und Not- und Gefahrenfunktion gibt es nur einzeln, nie zusammen.',
        ),
      ],
    });
  }
  if (mitNachbestellung(basis)) {
    fields.push({
      type: 'row',
      fields: [
        betrag(
          'nachbestellungSchluessel',
          'Einzelschlüssel bei Nachbestellung',
          '50%',
          'Steht auf der Seite. Nachbestellungen laufen immer als Anfrage, nach Prüfung der Berechtigung.',
        ),
      ],
    });
  }
  fields.push(ausfuehrungenFeld(basis));

  return {
    name,
    label: titel,
    admin: {
      description:
        `Preise in Euro inklusive Umsatzsteuer. Sie gelten für neue Bestellungen; bestehende Bestellungen behalten ihre Preise. `
        + `Seite, Warenkorb und Kasse rechnen nach dem Speichern sofort mit diesen Werten.`,
    },
    fields,
  };
}

/**
 * Vor dem Speichern: Bezeichnungen der Ausführungen aus dem Startbestand, Preisstand nach Preisänderung
 * auf heute, dann die Prüfung jedes geänderten Systems im Klartext.
 */
export const zylindersystemePflegen: GlobalBeforeChangeHook = ({ data, originalDoc, req }) => {
  const heute = heuteInBerlin();
  const errors: Array<{ path: string; message: string }> = [];
  for (const name of Object.keys(ZYLINDERSYSTEME) as ZylinderSystemName[]) {
    const neu = (data as Record<string, unknown> | undefined)?.[name] as SystemPflege | undefined;
    if (!neu || typeof neu !== 'object') continue;
    const vorher = (originalDoc as Record<string, unknown> | undefined)?.[name] as SystemPflege | undefined;
    const block: SystemPflege = { ...(vorher ?? {}), ...neu };
    const basis = ZYLINDERSYSTEME[name].start();
    if (Array.isArray(block.ausfuehrungen)) {
      block.ausfuehrungen = block.ausfuehrungen.map((zeile) => {
        const a = basis.ausfuehrungen.find((x) => x.id === zeile.kennung);
        return a ? { ...zeile, bezeichnung: pflegeBezeichnung(basis, a) } : zeile;
      });
    }
    block.preisstand = preisstandNachAenderung(block, vorher, heute);
    for (const fehler of zylindersystemPruefen(name, block)) {
      errors.push({ path: fehler.feld ? `${name}.${fehler.feld}` : name, message: fehler.meldung });
    }
    (data as Record<string, unknown>)[name] = block;
  }
  if (errors.length) throw new ValidationError({ global: 'zylindersysteme', errors, req }, req.t);
  return data;
};

/** Preisregeln von BKS PZ 88 und ABUS Magtec. */
export const Zylindersysteme: GlobalConfig = {
  slug: 'zylindersysteme',
  label: 'Zylindersysteme (PZ 88, Magtec)',
  admin: {
    group: 'Shop',
    description:
      'Preise, Schlüsselregeln, angebotene Ausführungen und Maße der Zylindersysteme BKS PZ 88 und ABUS Magtec. '
      + 'Schritt für Schritt: Anleitung „Zylinder pflegen“, Abschnitt 9.',
  },
  access: { read: istTeam, update: istInhaber },
  hooks: { beforeChange: [zylindersystemePflegen], afterChange: [nachGlobalAenderung] },
  fields: [{ type: 'tabs', tabs: [systemReiter('bksPz88'), systemReiter('abusMagtec')] }],
};
