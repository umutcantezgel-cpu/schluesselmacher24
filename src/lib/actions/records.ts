'use server';

import { AUFTRAGSWEG_DATEN, type Terminstandort } from '@/lib/auftragsweg';
import { baujahrGueltig, istAutoschluesselAnfrage } from '@/lib/autoschluessel-anfrage';
import { getAbusMagtec, getBksPz88, getCollection, getRecordByReference, getRubrik, getSettings, vorgangAendern } from '@/lib/data';
import { MAGTEC_GRUPPEN_SCHLUESSEL_MAX } from '@/lib/abus-magtec/kern';
import { SYSTEM_ANFRAGE_QUELLE, systemAnfrageVorgang } from '@/lib/zylindersystem/anfrage';
import { folgeterminErlaubt, vorherAusAdresse } from '@/lib/zahlung/neu-buchen';
import { defaults } from '@/lib/data/defaults';
import { begleitscheinZumVorgang } from '@/lib/einsenden/schein';
import { EINSENDE_QUELLE, einsendeVorgang } from '@/lib/einsenden/vorgang';
import { variantenAus } from '@/lib/versand/varianten';
import { SCHUTZ_ERNEUERT, type FormularSchutz, type SchutzAntwort } from '@/lib/formular-schutz';
import { storageStatus } from '@/lib/integrations';
import { PLANER_QUELLE, SCHNAPPSCHUSS_FELD, planerVorgang } from '@/lib/konfigurator/vorgang';
import { SCHLIESSANLAGE_QUELLE, bauformenAusKatalog, lieferprofilAus, schliessanlageVorgang } from '@/lib/projektanfrage/schliessanlage';
import { ZUTRITT_QUELLE, zutrittVorgang } from '@/lib/projektanfrage/zutritt';
import { bewerbungPruefen, bewerbungZusammenfassung, type PartnerBewerbung } from '@/lib/partner/bewerbungsformular';
import { RECHTSTEXTE_FASSUNG } from '@/lib/rechtliches/texte';
import { anfrageTeamNotizen, anfrageZusammenfassung } from '@/lib/server/autoschluessel-buchung';
import { createRecord, verifyCarKeyBooking } from '@/lib/server/create-record';
import { botVerdachtMelden, formularSchutzPruefen, scheinNummer } from '@/lib/server/formular-schutz';
import { publicRecordSchema, type TerminZustimmungen } from '@/lib/server/record-schema';
import { LIMITS, RATE_LIMIT_MESSAGE, allowRequest } from '@/lib/server/rate-limit';
import { unterlagenAusAblage } from '@/lib/server/unterlagen-ablage';
import {
  allgemeineVorlageAnfrage,
  anfrageQuelleUnbekannt,
  fahrzeugFall,
  fehlendePflichtunterlagen,
  kartenseitenPruefen,
  nachweisNachzureichen,
  nachweisPruefen,
  rubrikUnterlagenPruefen,
  unterlagenMeldung,
  unterlagenWeg,
  type UnterlagenWeg,
} from '@/lib/server/unterlagen-pflicht';
import { KARTENANTWORT_FEHLT, QUELLE_RUBRIK, fotoAnfrageVerlangtKarte, pflichttextFehler, textZuLang, vorOrtOhneBerechtigung } from '@/lib/wege/nachweis';
import { FAHRZEUG_ANFRAGE_QUELLE, istSchluesselFuer, type AnfrageKlasse } from '@/lib/fahrzeuge/anfrage-klassen';
import { istPlatzhalter } from '@/lib/platzhalter';
import { CODE_ANFRAGE_QUELLE, codeAnfragePruefen, mitGeprueftemCode } from '@/lib/wege/code-anfrage';
import { gehaeuseLeistungSichern } from '@/app/(site)/autoschluessel/gehaeuse/anfrage/leistung';
import type {
  AppointmentInfo,
  AreaKey,
  ContactDetails,
  KeyKind,
  PriceQuote,
  ProcessKind,
  RecordConsents,
  RecordKind,
  SummarySection,
  UploadRef,
} from '@/lib/types';

/**
 * Eingabe der Formulare und Konfiguratoren.
 *
 * `quote`, `appointment` und `payment` sind hier nur Wünsche des Browsers.
 * Der Server übernimmt davon nichts: Termine entstehen seit B28-AUTO-01 nur
 * über die Terminbuchung nach der Freigabe (`terminBuchen`), und die kostenlose
 * Autoschlüssel-Anfrage prüft Fahrzeug und Leistung über `verify`, ohne Termin
 * und ohne Zahlung.
 */
export interface SubmitInput {
  kind: RecordKind;
  area: AreaKey;
  process: ProcessKind;
  contact: ContactDetails;
  payload: Record<string, unknown>;
  summary: SummarySection[];
  uploads: Array<Omit<UploadRef, 'id' | 'uploadedAt'>>;
  quote?: PriceQuote;
  appointment?: AppointmentInfo;
  payment?: { scope: 'anzahlung' | 'gesamt'; amountCents: number; description: string };
  verify?: {
    kind: 'autoschluessel';
    makeSlug: string;
    modelSlug?: string | null;
    serviceId: string;
    keyKind: KeyKind;
    workingKeys: number;
  };
  /**
   * Früher der gewählte Terminstandort eines Termins (FA-KERN-03). Termine bucht der Kunde seit
   * B28-AUTO-01 über den persönlichen Link (`terminBuchen`); hier bleibt die Angabe ohne Wirkung.
   */
  terminstandort?: Terminstandort;
  /** Früher die Zustimmungen des Anzahlungsschritts; ohne Wirkung, siehe `terminBuchen`. */
  consents?: { [K in keyof TerminZustimmungen]: boolean };
  /** Bot-Schutz: Honigtopf und signierter Startzeitpunkt. */
  schutz?: FormularSchutz;
}

export interface SubmitResult extends SchutzAntwort {
  ok: boolean;
  reference?: string;
  recordId?: string;
  /** Wohin der Kunde zum Bezahlen geleitet wird, sobald angebunden. */
  redirectUrl?: string;
  /** Begleitschein einer Einsendung als PDF (Base64), zum Speichern gleich nach dem Absenden (G-24). */
  begleitschein?: { dateiname: string; pdfBase64: string };
  /** Hinweise zu nicht angebundenen Diensten. */
  notices: string[];
  error?: string;
}

/**
 * Rubrik je Klasse der gemeinsamen Fahrzeug-Anfrage (FA-SOFORT-05); „nicht gefunden“ und das Auto (die
 * Pflichtregel kennt es auch hier) gehören zu den Autoschlüsseln.
 */
const KLASSE_RUBRIK: ReadonlyMap<string, string> = new Map(
  Object.entries({
    auto: 'autoschluessel',
    motorrad: 'motorradschluessel',
    roller: 'roller-und-kleinstfahrzeuge',
    'e-scooter': 'e-scooter',
    seniorenmobil: 'seniorenmobile',
    fahrrad: 'fahrradschluessel',
    'nicht-gefunden': 'autoschluessel',
  } satisfies Record<AnfrageKlasse, string>),
);

const INVALID_INPUT =
  'Einige Angaben sind unvollständig oder ungültig. Bitte prüfen Sie das Formular.';

/** Meldung, wenn die Rubrik einer Fahrzeugklasse im Backend nicht live ist (FA-SOFORT-05). */
function wegGesperrtMeldung(telefon: string | undefined): string {
  return `Diese Anfrage ist gerade nicht möglich. Bitte rufen Sie uns an${telefon ? `: ${telefon}` : ''}.`;
}

const BEGLEITSCHEIN_SPAETER =
  'Den Begleitschein konnten wir gerade nicht erzeugen. Sie finden ihn auf Ihrer Vorgangsseite; '
  + 'den Link dorthin schicken wir Ihnen per E-Mail. Bitte schicken Sie Ihren Schlüssel erst mit dem Begleitschein ein.';

const TASTEN_FEHLT = 'Bitte geben Sie an, wie viele Tasten der Schlüssel hat.';
const STUECKZAHL_UNGUELTIG = 'Bitte geben Sie eine Stückzahl von 1 bis 20 an.';
const TASTEN_ANTWORTEN = new Set(['1-2', '3-4', 'unklar']);

type UploadEingabe = SubmitInput['uploads'][number];

/** Pflichtunterlagen nach der einen Regel (unterlagen-pflicht.ts): Meldung, die sagt, was fehlt, oder `null`. */
function pflichtMeldung(
  vorgang: { kind: RecordKind; area: AreaKey; payload: Record<string, unknown>; workingKeys?: number | null },
  uploads: UploadEingabe[],
): string | null {
  const fehlt = fehlendePflichtunterlagen(vorgang, uploads, storageStatus().configured);
  if (fehlt === 'ungueltig') return INVALID_INPUT;
  return fehlt ? unterlagenMeldung(fehlt) : null;
}

/**
 * Termine entstehen nur noch über die Buchung nach der Freigabe (B28-AUTO-01): Die kostenlose Anfrage und
 * die verbindliche, kostenpflichtige Buchung sind technisch getrennt.
 */
const TERMIN_NUR_UEBER_FREIGABE =
  'Einen Termin buchen Sie über den persönlichen Link, den Sie nach der Prüfung Ihrer kostenlosen Anfrage von uns erhalten.';

/** Die kostenlose Autoschlüssel-Anfrage verlangt wie bisher der Termin die bestätigte Berechtigung (R13). */
const BERECHTIGUNG_FEHLT =
  'Bitte bestätigen Sie im Schritt „Zulassungsbescheinigung Teil I“, dass Sie für dieses Fahrzeug einen Schlüssel anfertigen lassen dürfen.';

/**
 * Öffentliche Aktion für Anfragen und Projekte, darunter die kostenlose Autoschlüssel-Anfrage.
 * Bestellungen laufen ausschließlich über `submitOrder` in der Kasse, Termine über `terminBuchen`.
 */
export async function submitRecord(input: SubmitInput): Promise<SubmitResult> {
  if (!(await allowRequest(LIMITS.vorgang))) {
    return { ok: false, notices: [], error: RATE_LIMIT_MESSAGE };
  }

  // Bot-Schutz: Beim Honigtopf still „angenommen“, aber nichts gespeichert
  // und nichts versendet. Sonst ein sichtbarer Fehler, der Browser holt einen
  // neuen Startzeitpunkt — die Eingaben bleiben stehen.
  const befund = formularSchutzPruefen(input?.schutz);
  if (befund === 'honigtopf') {
    botVerdachtMelden('submitRecord', befund);
    const art = (['anfrage', 'termin', 'projekt', 'partner'] as const).find((k) => k === input?.kind) ?? 'anfrage';
    return { ok: true, reference: scheinNummer(art), notices: [] };
  }
  if (befund !== 'ok') {
    botVerdachtMelden('submitRecord', befund);
    return { ok: false, notices: [], error: SCHUTZ_ERNEUERT, schutzNeu: true };
  }

  const parsed = publicRecordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, notices: [], error: INVALID_INPUT };
  }
  // Allgemeine Anfrage mit dem Thema „Schlüssel nach Vorlage“ (FA-KERN-02): keine Foto-Anfrage, sie trägt
  // keine Steckplätze. Der Server legt sie unter „Service und Termin“ ab, damit sie im Backend nie zur
  // Freigabe mit Zahlung führt; das Thema bleibt im Vorgang stehen.
  const data = allgemeineVorlageAnfrage(parsed.data) ? { ...parsed.data, area: 'service-und-termin' as const } : parsed.data;

  // Bekannte Quellen je Bereich (FA-KERN-02): Eine erfundene Quelle darf die Pflichtregel nicht umgehen.
  if (anfrageQuelleUnbekannt(data)) {
    return { ok: false, notices: [], error: INVALID_INPUT };
  }
  // Allgemeine Anfrage im Bereich Autoschlüssel (FA-06-U2, R13): Ohne Quelle führt kein geführter Weg mit
  // Unterlagen dorthin, also ist sie nur als Frage zulässig, wie das Formular es im Browser regelt
  // (anfrage-formular.tsx: `anliegenArt: 'frage'`). Wer einen Schlüssel will, nimmt einen Weg mit
  // Fahrzeugschein; eine Anfrage ohne diese Angabe lehnt der Server ab, statt dem Browser zu glauben.
  if (
    data.kind === 'anfrage'
    && data.area === 'autoschluessel'
    && data.payload.quelle === undefined
    && data.payload.anliegenArt !== 'frage'
  ) {
    return { ok: false, notices: [], error: INVALID_INPUT };
  }
  // Termine bucht der Kunde nur über den persönlichen Link nach der Freigabe (B28-AUTO-01, `terminBuchen`):
  // Ein Termin direkt aus dem Browser, mit oder ohne Anzahlung, wird nicht angelegt.
  if (data.kind === 'termin') {
    return { ok: false, notices: [], error: TERMIN_NUR_UEBER_FREIGABE };
  }
  const autoAnfrage = istAutoschluesselAnfrage(data);

  // Wege mit Pflichtunterlagen (FA-KERN-02): Steckplätze aus der Ablage bestätigen, bevor geprüft wird.
  // Die Einsendung hat keinen eigenen Unterlagen-Weg, verlangt aber Nachweise (Fahrzeugschein,
  // Sicherungskarte; R13): Auch dort zählt mit Dateiablage nur eine Datei, die der Server nachlesen kann. Ebenso
  // die Code-Anfrage mit Sicherungskarte und Schlüsselfotos (REQ-16, REQ-18).
  const weg: UnterlagenWeg | null = unterlagenWeg(data);
  const einsendeEingabe = data.kind === 'anfrage' && data.payload.quelle === EINSENDE_QUELLE;
  const codeAnfrage = data.kind === 'anfrage' && data.area === 'schluessel-nach-code';
  let uploads = data.uploads;
  if (weg || einsendeEingabe || codeAnfrage) {
    const bestaetigt = await unterlagenAusAblage(uploads);
    if (!bestaetigt.ok) {
      return { ok: false, notices: [], error: bestaetigt.error };
    }
    uploads = bestaetigt.uploads;
  }

  if (data.kind === 'bestellung') {
    return { ok: false, notices: [], error: 'Bestellungen werden über die Kasse abgeschlossen.' };
  }
  // Partner-Bewerbung („Partner werden“): fester Bereich, Einwilligung zum Datenschutz Pflicht.
  if (data.kind === 'partner' && (data.area !== 'service-und-termin' || data.payload.datenschutz !== true)) {
    return { ok: false, notices: [], error: INVALID_INPUT };
  }
  // Serverprüfung aller Pflichtfelder der Bewerbung (FA-PLATTFORM-01): nur die neun Leistungen des
  // Partnernetzes, Region, Werkstatt, Radius und Erfahrung. Daten und Zusammenfassung baut der Server neu.
  let partnerBewerbung: PartnerBewerbung | undefined;
  if (data.kind === 'partner') {
    const geprueft = bewerbungPruefen(data.payload, data.contact);
    if (!geprueft.ok) {
      return { ok: false, notices: [], error: `Bitte prüfen Sie Ihre Angaben. ${geprueft.fehler.join(' ')}` };
    }
    partnerBewerbung = geprueft.bewerbung;
  }

  let consents: RecordConsents | undefined;
  let summary = data.summary;
  let anfrageAngaben: Record<string, unknown> | undefined;
  let teamNotizen: string[] = [];

  // Kostenlose Autoschlüssel-Anfrage (B28-AUTO-01): kein Termin, keine Zahlung, keine Zustimmung zu
  // Zahlungsbedingungen. Fahrzeug und Leistung prüft der Server gegen die Stammdaten. In der Zusammenfassung
  // steht „Preis: Auf Anfrage“ (REQ-10); den Preis aus den Preisregeln bekommt nur das Team als interne Notiz.
  // Die Pflichtunterlagen (Fahrzeugschein, außer der Kunde reicht ihn nach, und drei Schlüsselfotos außer bei
  // bestätigtem Totalverlust) prüft die Regel weiter unten (R13).
  if (autoAnfrage) {
    if (!data.verify) {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    if (data.payload.entitlementConfirmed !== true) {
      return { ok: false, notices: [], error: BERECHTIGUNG_FEHLT };
    }
    // Baujahr Pflicht: vier Ziffern oder ausdrücklich „weiß ich nicht“; es erscheint auch in den Mails.
    if (!baujahrGueltig(data.payload.year)) {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    const verified = await verifyCarKeyBooking(data.verify, undefined);
    if (!verified.ok) {
      return { ok: false, notices: [], error: verified.error };
    }
    const nachweisFehlt = nachweisNachzureichen({ ...data, uploads });
    summary = anfrageZusammenfassung(data.summary, verified.angaben, { ...verified.quote, nachweisFehlt });
    teamNotizen = anfrageTeamNotizen(verified.quote, nachweisFehlt);
    // Die Angaben, aus denen die spätere Buchung Terminlänge und Vorlauf ableitet, aus der geprüften Eingabe.
    anfrageAngaben = {
      makeSlug: data.verify.makeSlug,
      modelSlug: data.verify.modelSlug ?? null,
      keyKind: data.verify.keyKind,
      workingKeys: data.verify.workingKeys,
      serviceId: data.verify.serviceId,
      entitlementConfirmed: true,
    };
    // Nur die Berechtigung als Nachweis; AGB, Anzahlung und vorzeitiger Beginn gehören zur Buchung.
    consents = { authorization: true, at: new Date().toISOString(), version: RECHTSTEXTE_FASSUNG };
  }

  // Anfrage aus dem Schließplan-Planer (E5-OPUS-03): Der Server prüft den Plan selbst und legt den
  // Schnappschuss mit den Namen aus dem Katalog in den Vorgang; nichts davon kommt aus dem Browser.
  // Auch die Zusammenfassung baut der Server aus dem Plan; die aus dem Browser fällt weg. Andere
  // Anfragen dürfen keinen Schnappschuss mitbringen.
  let payload = data.payload;
  if (partnerBewerbung) {
    payload = { ...partnerBewerbung };
    summary = [
      ...bewerbungZusammenfassung(partnerBewerbung, data.contact, uploads.map((u) => u.fileName)),
      { title: 'Datenschutz', rows: [{ label: 'Datenschutzhinweise', value: 'zur Kenntnis genommen, Einwilligung erteilt' }] },
    ];
  }
  // Die gebuchte Leistung in den Daten schreibt nur der Server (FA-PLATTFORM-01B, Zusatz 7): Aus `serviceId`
  // leitet der Admin die Auftragsart, die Partnervorschläge und den Provisionsvorschlag ab. Mit geprüfter
  // Buchung gilt deshalb die geprüfte Leistung; eine abweichende Angabe aus dem Browser geht nirgends hin.
  if (data.verify) payload = { ...payload, serviceId: data.verify.serviceId };
  if (anfrageAngaben) payload = { ...payload, ...anfrageAngaben };
  // Den Auftragsweg in den Daten schreibt nur der Server (FA-KERN-03); eine Anfrage hat noch keinen.
  if (AUFTRAGSWEG_DATEN in payload) {
    payload = { ...payload };
    delete payload[AUFTRAGSWEG_DATEN];
  }
  // Schließplan-Planer (entfallen, REQ-36): nur noch für Browserfenster, die vor dem 22.12.2026 offen waren.
  if (data.kind === 'projekt' && payload.quelle === PLANER_QUELLE) {
    const vorgang = planerVorgang(payload, await getCollection('cylinderCatalog'));
    if (!vorgang.ok) {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    payload = vorgang.payload;
    summary = vorgang.summary;
  } else if (SCHNAPPSCHUSS_FELD in payload) {
    payload = { ...payload };
    delete payload[SCHNAPPSCHUSS_FELD];
  }

  // Projektanfragen aus den Konfiguratoren für mechanische Schließanlagen und elektronische Zutrittslösungen
  // (B28-OBJEKT-01): Der Server prüft jede Angabe mit den Regeln des Konfigurators (Auswahl nur aus den Listen,
  // Pflichtangaben je Schritt, Zylindertypen aus dem Katalog) und baut Daten und Zusammenfassung selbst; die
  // Zusammenfassung aus dem Browser fällt weg. Ein Projekt in diesen Bereichen ohne bekannte Quelle lehnt er ab.
  const projektQuelle = payload.quelle === SCHLIESSANLAGE_QUELLE || payload.quelle === ZUTRITT_QUELLE;
  const projektBereich = data.area === 'schliessanlagen' || data.area === 'elektronische-zutrittsloesungen';
  if (projektQuelle || (data.kind === 'projekt' && projektBereich && payload.quelle !== PLANER_QUELLE)) {
    if (data.kind !== 'projekt' || data.process !== 'projektkonfigurator') {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    let vorgang: { ok: true; payload: Record<string, unknown>; summary: SummarySection[] } | { ok: false };
    if (data.area === 'schliessanlagen' && payload.quelle === SCHLIESSANLAGE_QUELLE) {
      // Bauformen mit denselben Maßlisten wie im Konfigurator: 30/32 lehnt auch der Server ab (REQ-43e).
      const doorTypes = bauformenAusKatalog(await getCollection('cylinderCatalog'));
      // Das Schlüsselprofil gilt, wie es beim Absenden in den Einstellungen steht, nie aus dem Browser (REQ-42).
      const lieferprofil = lieferprofilAus((await getSettings()).keyProfile);
      vorgang = schliessanlageVorgang(payload, { contact: data.contact, doorTypes, uploads, lieferprofil });
    } else if (data.area === 'elektronische-zutrittsloesungen' && payload.quelle === ZUTRITT_QUELLE) {
      vorgang = zutrittVorgang(payload, { contact: data.contact, uploads });
    } else {
      vorgang = { ok: false };
    }
    if (!vorgang.ok) {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    payload = vorgang.payload;
    summary = vorgang.summary;
  }

  // Anfrage aus dem Konfigurator eines Zylindersystems (B28-MAGTEC-01, REQ-24, REQ-25): Verkürzte Zylinder und
  // Sondermaße gibt es nur auf Anfrage, ebenso ein System ohne freigegebene Preise. Der Server prüft die
  // Zusammenstellung mit den Daten des genannten Systems und baut Daten und Zusammenfassung selbst.
  if (payload.quelle === SYSTEM_ANFRAGE_QUELLE) {
    const magtec = payload.system === 'abus-magtec';
    if (data.kind !== 'anfrage' || data.area !== 'gleichschliessende-zylinder' || (!magtec && payload.system !== 'bks-pz88')) {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    const vorgang = magtec
      ? systemAnfrageVorgang(payload, await getAbusMagtec(), MAGTEC_GRUPPEN_SCHLUESSEL_MAX)
      : systemAnfrageVorgang(payload, await getBksPz88());
    if (!vorgang.ok) {
      return { ok: false, notices: [], error: vorgang.fehler ?? INVALID_INPUT };
    }
    payload = vorgang.payload;
    summary = vorgang.summary;
  }

  // Einsendung (E6-OPUS-02): Der Server prüft die Angaben selbst und baut Payload und Zusammenfassung
  // neu; die Zusammenfassung aus dem Browser fällt weg. Eine Einsendung ist immer „Schlüssel nach Vorlage“.
  const einsendung = data.kind === 'anfrage' && payload.quelle === EINSENDE_QUELLE;
  if (einsendung) {
    // Varianten aus den Einstellungen (A-050): „aktiv“ und „nur Sonderfall“ aus dem Admin gelten auch auf dem
    // Server. Der Nachweis geht mit, damit Fahrzeugschlüssel nur mit Fahrzeugschein angenommen werden (R13).
    const varianten = variantenAus((await getSettings()).sendIn);
    const vorgang = data.area === 'schluessel-nach-vorlage'
      ? einsendeVorgang(payload, data.contact, varianten, { uploads, ablageEingerichtet: storageStatus().configured })
      : null;
    if (!vorgang?.ok) {
      return { ok: false, notices: [], error: (vorgang && !vorgang.ok && vorgang.fehler) || INVALID_INPUT };
    }
    payload = { ...vorgang.payload };
    summary = vorgang.summary;
  }

  // Gehäuse (FA-05-10): Die Tastenzahl ist Pflicht und wird hier geprüft, nicht nur im Browser.
  if (weg === 'gehaeuse' && !TASTEN_ANTWORTEN.has(String(payload.tasten))) {
    return { ok: false, notices: [], error: TASTEN_FEHLT };
  }
  // Gehäuse (FA-SHOP-02C): gewünschte Leistung nur aus der Werteliste, sonst „unklar“; die Zeile der
  // Zusammenfassung baut der Server aus dem geprüften Wert.
  if (weg === 'gehaeuse') {
    ({ payload, summary } = gehaeuseLeistungSichern(payload, summary));
  }
  // Schlüssel nach Vorlage (FA-12-03): Stückzahl 1 bis 20 wie bei der Einsendung.
  if (weg === 'vorlage') {
    const stueck = payload.stueckzahl;
    if (typeof stueck !== 'number' || !Number.isInteger(stueck) || stueck < 1 || stueck > 20) {
      return { ok: false, notices: [], error: STUECKZAHL_UNGUELTIG };
    }
  }

  // Anliegen (REQ-09): in den Schlüsselwegen freiwillig; wo der Text selbst das Anliegen ist, genügt ein Wort.
  // Eine Liste oder ein Objekt statt Text käme an der Obergrenze vorbei; das schickt kein Formular.
  if (weg && [payload.beschreibung, payload.note].some((text) => text != null && typeof text !== 'string')) {
    return { ok: false, notices: [], error: INVALID_INPUT };
  }
  const textFehler = weg
    ? textZuLang(payload.beschreibung) ?? textZuLang(payload.note)
    : data.kind === 'anfrage' && !codeAnfrage ? pflichttextFehler(payload) : undefined;
  if (textFehler) {
    return { ok: false, notices: [], error: textFehler };
  }

  // Pflichtunterlagen der Anfrage-Wege (FA-KERN-02): Motorrad, Gehäuse, Foto-Anfrage, gemeinsame Fahrzeug-Anfrage und
  // die kostenlose Autoschlüssel-Anfrage (mit der geprüften Zahl funktionierender Schlüssel, wie bisher beim Termin).
  if (weg) {
    const fehlt = pflichtMeldung({ ...data, payload, workingKeys: autoAnfrage ? data.verify?.workingKeys : undefined }, uploads);
    if (fehlt) {
      return { ok: false, notices: [], error: fehlt };
    }
  }

  // Anfragen aus Rubrik-Wegen (Motorrad, Gehäuse): Nachweis und Pflicht-Uploads der Rubrik (R13, G-11).
  // Bei bestätigtem Totalverlust entfällt das Schlüsselfoto (FA-KERN-02); der Nachweis bleibt.
  const rubrikId = data.kind === 'anfrage' && typeof payload.quelle === 'string' ? QUELLE_RUBRIK[payload.quelle] : undefined;
  if (rubrikId) {
    const rubrik = data.area === 'autoschluessel' ? await getRubrik(rubrikId) : null;
    if (!rubrik) {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    const fall = weg === 'motorrad' || weg === 'gehaeuse' ? fahrzeugFall(weg, payload) : null;
    const pflichtUploads = fall?.keinSchluesselMehr ? rubrik.pflichtUploads.filter((art) => art !== 'schluesselfoto') : rubrik.pflichtUploads;
    const fehlt = rubrikUnterlagenPruefen({ nachweis: rubrik.nachweis, pflichtUploads }, uploads, storageStatus().configured);
    if (fehlt) {
      return { ok: false, notices: [], error: fehlt };
    }
  }

  // Gemeinsame Fahrzeug-Anfrage (FA-KERN-02B, FA-SOFORT-05): Jede Klasse gehört zu ihrer Rubrik. Steht die
  // Rubrik im Backend nicht auf „live“ (abgeschaltet, „später“ oder gelöscht), ist auch der Weg gesperrt;
  // der Kunde bekommt dann keinen Formularfehler, den er nicht beheben kann, sondern den Weg zum Telefon.
  // Welche Unterlagen Pflicht sind, entscheidet allein die Pflichtregel oben; diese Prüfung kommt nur
  // hinzu und lockert nichts.
  if (data.kind === 'anfrage' && payload.quelle === FAHRZEUG_ANFRAGE_QUELLE) {
    const klasseRubrik = typeof payload.klasse === 'string' ? KLASSE_RUBRIK.get(payload.klasse) : undefined;
    if (!klasseRubrik || data.area !== 'autoschluessel') {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    // Wozu der Schlüssel gehört (E-16): freiwillig, sonst nur einer der angebotenen Werte.
    if (payload.schluesselFuer !== undefined && !istSchluesselFuer(payload.schluesselFuer)) {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    if ((await getRubrik(klasseRubrik))?.status !== 'live') {
      const telefon = (await getSettings()).company?.phone ?? '';
      return { ok: false, notices: [], error: wegGesperrtMeldung(istPlatzhalter(telefon) ? undefined : telefon.trim()) };
    }
  }

  // Neue Anfrage nach nicht eingegangener Anzahlung (E-120): „Neuen Termin buchen“ führt in den Assistenten und
  // damit zur kostenlosen Anfrage (B28-AUTO-01). Verweis nur auf einen stornierten Termin derselben E-Mail-Adresse;
  // sonst fällt er weg. Nach dem Anlegen bekommen beide Vorgänge einen Eintrag.
  let vorherigerTermin: { id: string; reference: string } | null = null;
  if ('vorherigerVorgang' in payload) {
    const nummer = typeof payload.vorherigerVorgang === 'string' ? vorherAusAdresse(payload.vorherigerVorgang) : undefined;
    let alt: Awaited<ReturnType<typeof getRecordByReference>> = null;
    try {
      alt = autoAnfrage && nummer ? await getRecordByReference(nummer) : null;
    } catch (fehler) {
      // Die Verknüpfung ist ein Zusatz: Ein Lesefehler kostet nur den Verweis, nie die Buchung.
      console.error('[termin] Vorheriger Termin nicht lesbar', fehler);
    }
    payload = { ...payload };
    if (alt && folgeterminErlaubt(alt, data.contact.email)) {
      vorherigerTermin = { id: alt.id, reference: alt.reference };
      payload.vorherigerVorgang = alt.reference;
    } else {
      delete payload.vorherigerVorgang;
    }
  }

  // Berechtigungsnachweis der Foto-Anfrage (R13, E6-OPUS-01): Wer eine Sicherungskarte angibt, lädt sie hoch.
  if (data.kind === 'anfrage' && data.area === 'schluessel-nach-vorlage' && fotoAnfrageVerlangtKarte(payload)) {
    const fehlt = nachweisPruefen('sicherungskarte', uploads, storageStatus().configured);
    if (fehlt) {
      return { ok: false, notices: [], error: fehlt };
    }
  }

  // Code-Anfrage (FA-11-17, A-046): Hersteller, Code, Stückzahl, Berechtigung (R13) und die Antwort zur
  // Sicherungskarte (E-06) sind Pflicht. Wer eine Karte angibt, lädt beide Seiten hoch, wie bei der Bestellung (REQ-18).
  // Die geprüften Werte ersetzen die aus dem Browser, im Vorgang und im Abschnitt „Code“ der Zusammenfassung.
  if (codeAnfrage) {
    const angaben = codeAnfragePruefen(payload);
    if (!angaben) {
      return { ok: false, notices: [], error: INVALID_INPUT };
    }
    if (!angaben.sicherungskarte) {
      return { ok: false, notices: [], error: KARTENANTWORT_FEHLT };
    }
    const fehlt = angaben.sicherungskarte === 'ja' ? kartenseitenPruefen(uploads, storageStatus().configured) : null;
    if (fehlt) {
      return { ok: false, notices: [], error: fehlt };
    }
    payload = { ...payload, ...angaben, quelle: CODE_ANFRAGE_QUELLE, berechtigt: true };
    summary = mitGeprueftemCode(summary, angaben);
  }

  // Einsatz vor Ort (E6-BAUMEISTER-05): nur mit bestätigter Berechtigung (R13).
  if (data.kind === 'anfrage' && vorOrtOhneBerechtigung(payload)) {
    return { ok: false, notices: [], error: INVALID_INPUT };
  }

  // Ohne Termin, ohne Zahlung und ohne Preis: Beträge legt erst die Buchung nach der Freigabe fest.
  const result = await createRecord({
    kind: data.kind,
    area: data.area,
    process: data.process,
    contact: data.contact,
    payload,
    summary,
    uploads,
    consents,
  });

  // Nur für das Team (REQ-08, REQ-10): der fehlende Nachweis und der Preis aus den Preisregeln, den der Kunde nicht
  // sieht. Ein Zusatz: Scheitert das Speichern, bleibt die Anfrage angenommen.
  if (teamNotizen.length > 0 && result.ok && result.recordId) {
    const jetzt = new Date().toISOString();
    try {
      await vorgangAendern(result.recordId, (v) => ({
        internalNotes: [...v.internalNotes, ...teamNotizen.map((message) => ({ at: jetzt, actor: 'system' as const, message }))],
      }));
    } catch (fehler) {
      console.error('[anfrage] Interne Notizen nicht gespeichert', fehler);
    }
  }

  if (vorherigerTermin && result.ok && result.reference && result.recordId) {
    const jetzt = new Date().toISOString();
    const neu = result.reference;
    const alt = vorherigerTermin;
    try {
      await vorgangAendern(alt.id, (v) => ({
        timeline: [...v.timeline, { at: jetzt, actor: 'system', message: `Neue Anfrage gestellt: ${neu}.` }],
        internalNotes: [...v.internalNotes, { at: jetzt, actor: 'system', message: `Neue Anfrage ${neu} gestellt.` }],
      }));
      await vorgangAendern(result.recordId, (v) => ({
        internalNotes: [
          ...v.internalNotes,
          { at: jetzt, actor: 'system', message: `Neue Anfrage zu ${alt.reference}: Die Anzahlung dort ist nicht eingegangen.` },
        ],
      }));
    } catch (fehler) {
      console.error('[termin] Neue Anfrage nicht mit dem Termin verknüpft', fehler);
    }
  }

  // Begleitschein der Einsendung gleich mitgeben; fehlt er, steht er später auf der Vorgangsseite.
  const notices = [...result.notices];
  let begleitschein: SubmitResult['begleitschein'];
  if (einsendung && result.ok && result.reference) {
    try {
      const settings = await getSettings();
      const schein = await begleitscheinZumVorgang(
        { reference: result.reference, kind: data.kind, area: data.area, contact: data.contact, payload },
        { company: settings.company, einstellungen: settings.sendIn ?? defaults.settings().sendIn! },
      );
      if (schein) begleitschein = { dateiname: schein.dateiname, pdfBase64: schein.pdf.toString('base64') };
    } catch (fehler) {
      console.error('[einsenden] Begleitschein fehlgeschlagen', fehler);
    }
    if (!begleitschein) notices.push(BEGLEITSCHEIN_SPAETER);
  }

  // Der Link-Schlüssel gehört nur zur Bestellbestätigung und bleibt hier intern.
  return {
    ok: result.ok,
    reference: result.reference,
    recordId: result.recordId,
    redirectUrl: result.redirectUrl,
    begleitschein,
    notices,
    error: result.error,
  };
}
