import type { ArrayField, Field, GlobalConfig, TextareaField, TextField } from 'payload';

import { systemerklaerungen as standardtexte } from '../../lib/data/defaults/systemerklaerungen';
import { doppelteKennungen } from '../../lib/data/systemerklaerungen';
import { istTeam } from '../access/rollen';
import { nachGlobalAenderung } from '../hooks/revalidate';

/* ==========================================================================
   Global „Erklärtexte Schließanlagen und Zutritt“ (Paket FA-INHALT-06): die Texte der fünf
   Schließsysteme auf /schliessanlagen und der elf Bausteine auf /elektronische-zutrittsloesungen.
   Je Eintrag eine feste Kennung als Auswahl; neue Systeme oder Bausteine gibt es über den Admin nicht.
   Startwert ist content/systemerklaerungen.json (Seed). Kürzel, Zeichnungen, Symbole und Reihenfolge
   stehen im Code. Lesen: src/lib/data/systemerklaerungen.ts.
   ========================================================================== */

const LEER = 'Leer lassen heißt: der Standardtext gilt.';

const beschreibung = (text?: string) => (text ? `${text} ${LEER}` : LEER);

function textFeld(name: string, label: string, hinweis?: string): TextField {
  return { name, type: 'text', label, admin: { description: beschreibung(hinweis) } };
}

function absatzFeld(name: string, label: string, hinweis?: string): TextareaField {
  return { name, type: 'textarea', label, admin: { rows: 3, description: beschreibung(hinweis) } };
}

/** Stichpunkte mit Haken; leere Zeilen fallen weg, ohne Zeile gilt die Standardliste. */
function stichpunkteFeld(): ArrayField {
  return {
    name: 'stichpunkte',
    type: 'array',
    label: 'Stichpunkte',
    labels: { singular: 'Stichpunkt', plural: 'Stichpunkte' },
    admin: {
      description:
        'Kurze Merkpunkte mit Haken, je Zeile einer. Leere Zeilen fallen weg. Ohne Stichpunkte gelten die Standardpunkte.',
    },
    fields: [{ name: 'text', type: 'text', label: 'Stichpunkt' }],
  };
}

/**
 * Jede Kennung nur einmal: Meldung mit den Namen der doppelten Einträge. Diese Prüfung ersetzt Payloads
 * Standardprüfung der Zeilenzahl; `maxRows` blendet im Admin nur den Knopf zum Hinzufügen aus. Auf dem Server
 * begrenzen Pflichtauswahl, fester Wertevorrat und „nur einmal“ die Zeilen auf die Zahl der Kennungen.
 */
function nurEinmal(art: string, namen: Map<string, string>) {
  return (zeilen: unknown): true | string => {
    const doppelt = doppelteKennungen(zeilen);
    if (!doppelt.length) return true;
    return `${art} darf es nur einmal geben. Doppelt: ${doppelt.map((k) => namen.get(k) ?? k).join(', ')}. Bitte einen der Einträge entfernen.`;
  };
}

const start = standardtexte();
const SYSTEM_NAMEN = new Map<string, string>(start.schliesssysteme.map((s) => [s.id, s.label]));
const BAUSTEIN_NAMEN = new Map<string, string>(start.zutrittsbausteine.map((b) => [b.id, b.title]));

const schliesssysteme: ArrayField = {
  name: 'schliesssysteme',
  type: 'array',
  label: 'Schließsysteme',
  labels: { singular: 'System', plural: 'Systeme' },
  maxRows: start.schliesssysteme.length,
  admin: {
    isSortable: false,
    description:
      'Ein Eintrag je System. Die Reihenfolge, die Abkürzungen (Z, HS, GHS) und die Zeichnungen stehen fest auf der Seite. '
      + 'Bitte kein System doppelt anlegen; ein neues System legt der Entwickler an. '
      + 'Gleichschließung und Zentralschlossanlage zeigt die Seite Schließanlagen seit Dezember 2026 nicht mehr.',
  },
  validate: nurEinmal('Jedes System', SYSTEM_NAMEN),
  fields: [
    {
      name: 'kennung',
      type: 'select',
      label: 'System',
      required: true,
      options: start.schliesssysteme.map((s) => ({ label: s.label, value: s.id })),
      admin: { description: 'Welches System dieser Eintrag erklärt.' },
    },
    textFeld('name', 'Name', 'Volle Bezeichnung, etwa „Hauptschlüsselanlage“. Die Abkürzung in Klammern ergänzt die Seite selbst.'),
    absatzFeld('erklaerung', 'Erklärung', 'Der Text unter dem Namen.'),
    absatzFeld('geeignetFuer', 'Geeignet für'),
    absatzFeld('wasOeffnetWas', 'Wer öffnet was', 'Spalte der Vergleichstabelle.'),
    textFeld('typischFuer', 'Typisch für', 'Spalte der Vergleichstabelle.'),
    textFeld(
      'erweiterbar',
      'Erweiterbar',
      'Spalte der Vergleichstabelle. Beginnt der Text mit „Ja“ oder „Begrenzt“, hebt die Seite dieses Wort hervor.',
    ),
    textFeld('infoTitel', 'Infokasten: Titel', 'Überschrift hinter dem Info-Symbol (i).'),
    absatzFeld('infoText', 'Infokasten: Text', 'Text hinter dem Info-Symbol (i).'),
    stichpunkteFeld(),
  ] satisfies Field[],
};

const zutrittsbausteine: ArrayField = {
  name: 'zutrittsbausteine',
  type: 'array',
  label: 'Zutrittsbausteine',
  labels: { singular: 'Baustein', plural: 'Bausteine' },
  maxRows: start.zutrittsbausteine.length,
  admin: {
    isSortable: false,
    description:
      'Ein Eintrag je Baustein. Reihenfolge, Nummer und Symbol stehen fest auf der Seite. '
      + 'Bitte keinen Baustein doppelt anlegen; einen neuen Baustein legt der Entwickler an.',
  },
  validate: nurEinmal('Jeden Baustein', BAUSTEIN_NAMEN),
  fields: [
    {
      name: 'kennung',
      type: 'select',
      label: 'Baustein',
      required: true,
      options: start.zutrittsbausteine.map((b) => ({ label: b.title, value: b.id })),
      admin: { description: 'Welchen Baustein dieser Eintrag erklärt.' },
    },
    textFeld('titel', 'Titel'),
    absatzFeld('text', 'Text', 'Der Text unter dem Titel.'),
    stichpunkteFeld(),
  ] satisfies Field[],
};

/** Erklärtexte der Schließsysteme und der Zutrittsbausteine, ohne Entwickler pflegbar. */
export const Systemerklaerungen: GlobalConfig = {
  slug: 'systemerklaerungen',
  label: 'Erklärtexte Schließanlagen und Zutritt',
  admin: {
    group: 'Inhalte',
    description:
      'Texte der Seiten „Schließanlagen“ und „Elektronische Zutrittslösungen“. Jedes Feld, das Sie leer lassen, '
      + 'zeigt auf der Seite den Standardtext. Bitte keine Preise, keine Zusagen zu Normen und keine Herstellerversprechen eintragen. '
      + 'Schritt für Schritt: Anleitung „Erklärtexte pflegen“.',
  },
  access: { read: istTeam, update: istTeam },
  hooks: { afterChange: [nachGlobalAenderung] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Schließsysteme', description: 'Seite „Schließanlagen“: Reiter, erweiterbare Anlage und Vergleich.', fields: [schliesssysteme] },
        { label: 'Zutrittsbausteine', description: 'Seite „Elektronische Zutrittslösungen“: die elf Bausteine.', fields: [zutrittsbausteine] },
      ],
    },
  ],
};
