/**
 * Benachrichtigung an den Betrieb über einen neuen Vorgang.
 *
 * Nur Eckdaten und der Link ins Backend: keine Zusammenfassung, keine
 * Fahrgestellnummer, keine Angaben aus dem Sicherheitscheck, keine
 * Lieferhinweise. Alles Weitere steht im Backend — die Mail liegt sonst in
 * fremden Postfächern und den Protokollen des Mailanbieters. Projektanfragen (B28-OBJEKT-01) nennen zusätzlich
 * ihre Auswahlwerte und Zahlen wie die Kundenmail; Freitext steht im Vorgangsblatt (PDF) und im Backend.
 */

import { KEIN_ANLIEGEN, istAutoschluesselAnfrage } from '../../autoschluessel-anfrage';
import { KATEGORIE_LABEL } from '../../druckansichten';
import { schluesselFuerZeilen } from '../../fahrzeuge/anfrage-klassen';
import { karteUnklar } from '../../nachweis/stand';
import type { BusinessRecord } from '../../types';
import { projektMailZeilen } from '../../projektanfrage/mail';
import { NACHWEIS_FEHLT, nachweisNachzureichen } from '../../server/unterlagen-pflicht';
import { KARTEN_LABEL, dateiBezeichnung } from '../../wege/nachweis';
import { baueMail, type MailInhalt } from '../html';
import { ART_LABEL, BEREICH_LABEL, terminZeilen, zahlungsZeilen, type VorlagenKontext } from './gemeinsam';
import { vorgangskopf } from './herkunft';

export interface BetriebNeuerVorgangDaten {
  vorgang: BusinessRecord;
  /** Link auf den Vorgang im Backend. */
  adminUrl: string;
  kontext: VorlagenKontext;
  /** Ob das Vorgangsblatt als PDF angehängt ist (sonst: Erzeugung fehlgeschlagen). */
  anhang?: 'angehaengt' | 'fehlgeschlagen';
}

const LETZTER_ABSATZ = 'Kontaktdaten, Angaben und Unterlagen stehen im Backend.';

const ANHANG_ABSATZ: Record<'angehaengt' | 'fehlgeschlagen', string> = {
  angehaengt: 'Das Vorgangsblatt mit allen Angaben hängt als PDF an. Kontaktdaten, Angaben und Unterlagen stehen auch im Backend.',
  fehlgeschlagen: 'Das Vorgangsblatt konnte nicht als PDF erzeugt werden. Im Backend können Sie es abrufen. Kontaktdaten, Angaben und Unterlagen stehen dort.',
};

/** „Neue Bestellung“, „Neuer Termin“ … */
const NEU: Record<BusinessRecord['kind'], string> = {
  bestellung: 'Neue Bestellung',
  termin: 'Neuer Termin',
  anfrage: 'Neue Anfrage',
  projekt: 'Neue Projektanfrage',
  partner: 'Neue Bewerbung',
};

export function betriebNeuerVorgang({ vorgang, adminUrl, kontext, anhang }: BetriebNeuerVorgangDaten): MailInhalt {
  const name = [vorgang.contact.firstName, vorgang.contact.lastName].filter(Boolean).join(' ');
  if (vorgang.kind === 'partner') return partnerBewerbung(vorgang, name, adminUrl, kontext);
  // Projektangaben ohne die Zeile „Unterlagen“: Die steht schon unter den Eckdaten (unterlagenZeilen).
  const projekt = projektMailZeilen(vorgang)?.filter(([label]) => label !== 'Unterlagen');
  const kopf = vorgangskopf(vorgang);
  // Der Kopf nennt das Formular; wo das Backend den Vorgang unter einem anderen Namen führt, steht der dabei.
  const ablage = BEREICH_LABEL[vorgang.area] ?? vorgang.area;
  return baueMail({
    kopf,
    anlass: NEU[vorgang.kind],
    vorschau: `${ART_LABEL[vorgang.kind]} von ${name}`,
    anrede: 'Hallo Team,',
    bausteine: [
      { art: 'absatz', text: 'über die Website ist ein neuer Vorgang eingegangen.' },
      {
        art: 'felder',
        zeilen: [
          ['Art', ART_LABEL[vorgang.kind]],
          ...(ablage === kopf.bereich ? [] : [['Ablage im Backend', ablage] as [string, string]]),
          ['Name', name],
          ...terminZeilen(vorgang, kontext.firma),
          ...zahlungsZeilen(vorgang),
          ...unterlagenZeilen(vorgang),
          // „Weiß ich nicht“ zur Sicherungskarte (E-06): Das Team prüft vor der Fertigung.
          ...(karteUnklar(vorgang) ? [['Sicherungskarte', KARTEN_LABEL.unklar] as [string, string]] : []),
          ...autoAnfrageZeilen(vorgang),
          ...schluesselFuerZeilen(vorgang.payload),
        ],
      },
      ...(projekt?.length ? [{ art: 'ueberschrift' as const, text: 'Projektangaben' }, { art: 'felder' as const, zeilen: projekt }] : []),
      { art: 'knopf', href: adminUrl, label: 'Im Backend öffnen' },
      { art: 'absatz', text: anhang ? ANHANG_ABSATZ[anhang] : LETZTER_ABSATZ },
    ],
    site: kontext.site,
  });
}

/**
 * Unterlagen nach Steckplatz (FA-KERN-02): nur die Bezeichnungen, keine Dateinamen und keine Inhalte.
 * Mehrere Dateien desselben Steckplatzes stehen einmal mit Anzahl.
 */
export function unterlagenZeilen(vorgang: Pick<BusinessRecord, 'uploads'>): Array<[string, string]> {
  if (!vorgang.uploads?.length) return [];
  const anzahl = new Map<string, number>();
  for (const datei of vorgang.uploads) {
    const name = dateiBezeichnung(datei, KATEGORIE_LABEL);
    anzahl.set(name, (anzahl.get(name) ?? 0) + 1);
  }
  return [['Unterlagen', [...anzahl].map(([name, n]) => (n > 1 ? `${name} (${n})` : name)).join(', ')]];
}

/**
 * Kostenlose Autoschlüssel-Anfrage: der fehlende Nachweis (REQ-08) und ein leeres Anliegen (REQ-09), damit niemand
 * danach sucht. Den Text eines Anliegens nennt die Mail nicht; er steht im Vorgangsblatt und im Backend.
 */
function autoAnfrageZeilen(vorgang: BusinessRecord): Array<[string, string]> {
  if (!istAutoschluesselAnfrage(vorgang)) return [];
  const anliegen = vorgang.payload.note;
  return [
    ...(nachweisNachzureichen(vorgang) ? [['Fahrzeugschein', NACHWEIS_FEHLT] as [string, string]] : []),
    ...(typeof anliegen === 'string' && anliegen.trim() ? [] : [['Anliegen', KEIN_ANLIEGEN] as [string, string]]),
  ];
}

/** Bewerbung über „Partner werden“ (Erg. Leitfaden §7): Firma statt Bereich, Hinweis auf die Prüfung. */
function partnerBewerbung(vorgang: BusinessRecord, name: string, adminUrl: string, kontext: VorlagenKontext): MailInhalt {
  const firma = vorgang.contact.company?.trim();
  return baueMail({
    kopf: vorgangskopf(vorgang),
    anlass: `${NEU.partner}${firma ? `, ${firma.slice(0, 80)}` : ''}`,
    vorschau: `Partner-Bewerbung von ${firma || name}`,
    anrede: 'Hallo Team,',
    bausteine: [
      { art: 'absatz', text: 'über „Partner werden“ ist eine neue Bewerbung als Partnerbetrieb eingegangen.' },
      {
        art: 'felder',
        zeilen: [
          ['Art', ART_LABEL.partner],
          ...(firma ? ([['Firma', firma]] as Array<[string, string]>) : []),
          ['Ansprechpartner', name],
        ],
      },
      { art: 'knopf', href: adminUrl, label: 'Im Backend öffnen' },
      {
        art: 'absatz',
        text:
          'Angaben, Leistungen und Nachweise stehen im Backend. Vor einer Freischaltung Gewerbe, fachliche Eignung '
          + 'und Zuverlässigkeit prüfen und den Partnervertrag abschließen.',
      },
    ],
    site: kontext.site,
  });
}
