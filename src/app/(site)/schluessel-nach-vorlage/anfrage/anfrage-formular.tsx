'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';

import { scrollVerhalten } from '@/lib/bewegung';
import { LIEFERLAND } from '@/lib/kasse';
import { submitRecord, type SubmitResult } from '@/lib/actions/records';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import type { ImageSlot, InfoHint, SummarySection, UploadSteckplatz } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { InfoTip } from '@/components/ui/info-tip';
import { Field } from '@/components/forms/field';
import { AbsendeFehler, HilfeBlock, OffenerSchritt } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { QuantityInput, Select, TextArea, TextInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { PhotoUpload, alsUpload, uploadErgebnisVon, uploadsAbwarten, type PickedFile } from '@/components/forms/photo-upload';
import {
  HINWEIS_UPLOAD_GESCHEITERT,
  aktuellerStand,
  hatNutzbareDatei,
  mitUploadHinweis,
  uploadGescheitert,
} from '@/components/forms/upload-stand';
import { FlowShell } from '@/components/flow/flow-shell';
import { useFormularSchutz } from '@/components/forms/formular-schutz';
import { AnfrageHinweis } from '@/components/recht/anfrage-hinweis';
import { SummaryList } from '@/components/layout/summary-list';
import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { WegBestaetigung } from '@/components/weg/bestaetigung';
import { SCHRITTE_FOTOANFRAGE } from '@/lib/wege/naechste-schritte-listen';
import {
  BESCHREIBUNG_MIN,
  FOTO_ANFRAGE_QUELLE,
  KARTEN_ANTWORTEN,
  KARTEN_LABEL,
  beschreibungGueltig,
  kartenAntwort,
  type KartenAntwort,
} from '@/lib/wege/nachweis';

const FLOW_ID = 'schluessel-nach-vorlage-anfrage';
const MAX_STUECK = 20;

/* Genau acht Schritte — Reihenfolge und Zuschnitt aus dem Leitfaden. */
const STEPS: FlowStep[] = [
  {
    id: 'foto-vorderseite',
    title: 'Foto der Vorderseite',
    hint: 'Der Schlüssel flach von oben. Kopf und Bart müssen zusammen im Bild sein.',
    short: 'Vorderseite',
  },
  {
    id: 'foto-rueckseite',
    title: 'Foto der Rückseite',
    hint: 'Derselbe Schlüssel gewendet. Viele Schlüssel sind nur auf einer Seite beschriftet.',
    short: 'Rückseite',
  },
  {
    id: 'foto-spitze',
    title: 'Foto der Spitze beziehungsweise des Profils von vorne',
    hint: 'Daran erkennen wir das Profil und damit den passenden Rohling, also den ungefrästen Schlüssel.',
    short: 'Spitze',
  },
  {
    id: 'hersteller',
    title: 'Hersteller oder Marke',
    hint: 'Falls bekannt. Ist nichts lesbar, wählen Sie „Hersteller ist nicht bekannt oder nicht lesbar“.',
    short: 'Hersteller',
  },
  {
    id: 'nummern',
    title: 'Nummern und Beschriftungen',
    hint: 'Alles, was auf dem Schlüssel steht: Zahlen, Buchstaben, Punkte oder Striche.',
    short: 'Nummern',
  },
  {
    id: 'stueckzahl',
    title: 'Gewünschte Stückzahl',
    hint: 'Wie viele Schlüssel sollen wir anfertigen, wenn die Prüfung erfolgreich ist?',
    short: 'Stückzahl',
  },
  {
    id: 'kontakt',
    title: 'Kontaktdaten und Versandland',
    hint: 'Damit wir Ihnen das Ergebnis der Prüfung zusenden können.',
    short: 'Kontakt',
  },
  {
    id: 'absenden',
    title: 'Anfrage prüfen und absenden',
    hint: 'Bitte kontrollieren Sie Ihre Angaben. Mit dem Absenden entsteht noch kein Vertrag.',
    short: 'Absenden',
  },
];

interface AnfrageData {
  hersteller: string;
  herstellerUnbekannt: boolean;
  nummern: string;
  keineBeschriftung: boolean;
  /** Berechtigungsnachweis (R13): Gibt es eine Sicherungskarte? */
  sicherungskarte: KartenAntwort;
  stueckzahl: number;
  /** Kurze Beschreibung des Anliegens, Pflicht (FA-12-03, FA-KERN-02). Der Name bleibt für gespeicherte Zwischenstände. */
  anmerkung: string;
  anrede: string;
  vorname: string;
  nachname: string;
  firma: string;
  email: string;
  telefon: string;
  strasse: string;
  plz: string;
  ort: string;
  land: string;
  landFrei: string;
}

const INITIAL: AnfrageData = {
  hersteller: '',
  herstellerUnbekannt: false,
  nummern: '',
  keineBeschriftung: false,
  sicherungskarte: '',
  stueckzahl: 1,
  anmerkung: '',
  anrede: '',
  vorname: '',
  nachname: '',
  firma: '',
  email: '',
  telefon: '',
  strasse: '',
  plz: '',
  ort: '',
  land: 'DE',
  landFrei: '',
};

/* ---------- Erklärungen hinter dem Info-Symbol -------------------------- */

const HINT_FOTO: InfoHint = {
  title: 'Warum drei Aufnahmen?',
  body:
    'Vorderseite und Rückseite zeigen die Form des Barts und die Beschriftung. Die Aufnahme '
    + 'von vorne zeigt das Profil im Querschnitt. Erst mit allen drei Fotos bestimmen wir den '
    + 'passenden Rohling sicher.',
};

const HINT_HERSTELLER: InfoHint = {
  title: 'Wo steht der Hersteller?',
  body:
    'Meist auf dem Schlüsselkopf, seltener auf dem Bart oder auf dem Schloss selbst. Häufig '
    + 'ist es ein kurzer Schriftzug oder ein Symbol. Wenn Sie nichts finden, ist das kein '
    + 'Hindernis. Wir bestimmen den Schlüssel dann über Profil und Form.',
};

const HINT_NUMMERN: InfoHint = {
  title: 'Welche Zeichen sind gemeint?',
  body:
    'Alles, was eingeprägt oder aufgedruckt ist: Zahlenfolgen, Buchstabenkürzel, Punkte oder '
    + 'Striche. Übertragen Sie die Zeichen genau so, wie Sie sie lesen. Sind Sie unsicher, '
    + 'notieren Sie beide möglichen Lesarten und fotografieren Sie die Stelle zusätzlich.',
};

const HINT_STUECKZAHL: InfoHint = {
  title: 'Warum fragen wir die Stückzahl?',
  body:
    'Die Stückzahl beeinflusst den Aufwand und damit den Preis. Sie ist unverbindlich und '
    + 'lässt sich nach unserer Rückmeldung noch ändern.',
};

const HINT_LAND: InfoHint = {
  title: 'Warum nur Deutschland?',
  body:
    'Wie im Shop liefern wir derzeit nur innerhalb Deutschlands (AGB). Fertige Schlüssel '
    + 'schicken wir an eine Anschrift in Deutschland oder Sie holen sie in der Werkstatt ab.',
};

const HINT_ANSCHRIFT: InfoHint = {
  title: 'Anschrift jetzt oder später?',
  body:
    'Für die Anfrage genügt das Land. Die vollständige Anschrift brauchen wir erst, wenn Sie '
    + 'uns nach unserer Rückmeldung den Auftrag erteilen.',
};

/* ---------- Beispielbilder je Fotoschritt ------------------------------- */

const EXAMPLE_FRONT: ImageSlot = {
  motif: 'Beispielfoto: Schlüssel flach von oben, Kopf und Bart vollständig im Bild',
  ratio: '4/3',
  note: 'Heller, neutraler Untergrund. Kein direkter Blitz.',
  visual: { generator: 'schluessel', params: { typ: 'zylinder' } },
};

const EXAMPLE_BACK: ImageSlot = {
  motif: 'Beispielfoto: gewendeter Schlüssel, Prägung auf der Rückseite lesbar',
  ratio: '4/3',
  note: 'Gleicher Abstand und Untergrund wie bei der Vorderseite.',
  visual: { generator: 'schluessel', params: { typ: 'zylinder', code: 'rueckseite' } },
};

const EXAMPLE_TIP: ImageSlot = {
  motif: 'Beispielfoto: Blick von vorne auf die Schlüsselspitze, Profilquerschnitt erkennbar',
  ratio: '1/1',
  note: 'Schlüssel aufstellen oder anlehnen, damit die Spitze zur Kamera zeigt.',
  visual: { generator: 'profilschnitt', params: { beschriftung: false } },
};

/* Hinweis zur Ablesbarkeit (G-23), steht über dem ersten Foto. */
const HINWEIS_ABLESBARKEIT =
  'Nicht jedes Foto ist ablesbar. Reichen die Bilder für eine sichere Bestimmung nicht, bitten wir Sie, den Schlüssel einzuschicken.';

const EXAMPLE_MARKS: ImageSlot = {
  motif: 'Beispielfoto: Nahaufnahme der Prägung auf dem Schlüsselkopf',
  ratio: '1/1',
  note: 'Nah genug, dass jede Ziffer einzeln lesbar ist.',
};

/** Beispiel für das Foto der Sicherungskarte (R13): ganze Karte, Nummer lesbar. */
const EXAMPLE_KARTE: ImageSlot = {
  motif: 'Beispielfoto: Sicherungskarte von vorn, ganze Karte im Bild, Kartennummer lesbar',
  ratio: '3/2',
  note: 'Die ganze Karte, scharf und ohne Spiegelung.',
};

const AUFNAHME_HINWEISE = [
  'Scharf stellen und erst danach auslösen.',
  'Helles, gleichmäßiges Licht, ohne direkten Blitz und ohne Spiegelungen.',
  'Beschriftungen und Prägungen müssen lesbar sein.',
  'Schlüssel formatfüllend aufnehmen, Rand nur knapp mitnehmen.',
];

const EMAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface AnfrageFormularProps {
  /** Aufbewahrungsfrist für Schlüsselfotos in Tagen — aus den Einstellungen. */
  photoRetentionDays: number;
  /** Telefon und Erreichbarkeit aus den Einstellungen, für die Hilfe an kritischen Stellen (FA-QA-02). */
  hilfe?: HilfeKontakt;
  /** Fertig gerenderter Tutorial-Hinweis der Seite beim Hilfeblock der Fotoschritte (FA-INHALT-01B, A-071). */
  tutorialHinweis?: ReactNode;
}

export function AnfrageFormular({ photoRetentionDays, hilfe, tutorialHinweis }: AnfrageFormularProps) {
  // Dateien bewusst außerhalb des Ablaufzustands: der Zwischenstand wird im
  // Browser gespeichert, Fotos werden dort nicht abgelegt.
  const [fotoVorderseite, setFotoVorderseite] = useState<PickedFile[]>([]);
  const [fotoRueckseite, setFotoRueckseite] = useState<PickedFile[]>([]);
  const [fotoSpitze, setFotoSpitze] = useState<PickedFile[]>([]);
  const [fotoBeschriftung, setFotoBeschriftung] = useState<PickedFile[]>([]);
  const [fotoKarte, setFotoKarte] = useState<PickedFile[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);

  const schutz = useFormularSchutz();


  const flow = useFlow<AnfrageData>({
    id: FLOW_ID,
    steps: STEPS,
    initial: INITIAL,
    version: 1,
    validate: (data, stepId) => {
      switch (stepId) {
        case 'hersteller':
          return data.herstellerUnbekannt || data.hersteller.trim().length > 0;
        case 'nummern':
          return (data.keineBeschriftung || data.nummern.trim().length > 0) && kartenAntwort(data.sicherungskarte) !== '';
        case 'stueckzahl':
          return data.stueckzahl >= 1 && data.stueckzahl <= MAX_STUECK && beschreibungGueltig(data.anmerkung);
        case 'kontakt':
          return (
            data.vorname.trim().length > 1
            && data.nachname.trim().length > 1
            && EMAIL_MUSTER.test(data.email.trim())
            && data.telefon.replace(/\D/g, '').length >= 6
            // Lieferung nur innerhalb Deutschlands: eine angegebene Postleitzahl ist fünfstellig.
            && (!data.plz.trim() || /^\d{5}$/.test(data.plz.trim()))
          );
        default:
          return true;
      }
    },
  });

  const { data } = flow;

  const fotoStatus: Record<string, PickedFile[]> = {
    'foto-vorderseite': fotoVorderseite,
    'foto-rueckseite': fotoRueckseite,
    'foto-spitze': fotoSpitze,
  };

  // Bei „Sicherungskarte ja“ gehört ein Foto der Karte dazu (R13); der Server prüft es noch einmal.
  // Ein gescheiterter Upload zählt nicht als Foto (FA-QA-01-UPLOAD).
  const karteFehlt = data.sicherungskarte === 'ja' && !hatNutzbareDatei(fotoKarte);
  // Beim Absenden müssen alle drei Steckplätze wirklich belegt sein, auch nach einem Neuladen (FA-12-01).
  const dreiFotos = hatNutzbareDatei(fotoVorderseite) && hatNutzbareDatei(fotoRueckseite) && hatNutzbareDatei(fotoSpitze);
  const fotosDesSchritts = fotoStatus[flow.step?.id ?? ''];
  const aktuelleFotosOk =
    (fotosDesSchritts ? hatNutzbareDatei(fotosDesSchritts) : true)
    && !(flow.step?.id === 'nummern' && karteFehlt)
    && !(flow.step?.id === 'absenden' && (!dreiFotos || karteFehlt));

  // Fotos zählen nicht zum gespeicherten Zustand, deshalb wird die
  // Weiter-Sperre hier ergänzt.
  const shellFlow = { ...flow, canContinue: flow.canContinue && aktuelleFotosOk };
  const dateienGewaehlt = [fotoVorderseite, fotoRueckseite, fotoSpitze, fotoBeschriftung, fotoKarte].some((liste) => liste.length > 0);

  // Lieferung nur innerhalb Deutschlands, wie Kasse und AGB (LIEFERLAND).
  const landLabel = LIEFERLAND;

  const summary: SummarySection[] = useMemo(() => {
    const dateiAngabe = (files: PickedFile[], pflicht: boolean) => {
      if (files.length === 0) return pflicht ? 'fehlt noch' : 'nicht beigefügt';
      return files.map((f) => f.name).join(', ');
    };

    return [
      {
        title: 'Fotos',
        rows: [
          { label: 'Vorderseite', value: dateiAngabe(fotoVorderseite, true) },
          { label: 'Rückseite', value: dateiAngabe(fotoRueckseite, true) },
          { label: 'Spitze und Profil', value: dateiAngabe(fotoSpitze, true) },
          { label: 'Nahaufnahmen der Beschriftung', value: dateiAngabe(fotoBeschriftung, false) },
          ...(data.sicherungskarte ? [{ label: 'Sicherungskarte', value: KARTEN_LABEL[data.sicherungskarte] }] : []),
        ],
      },
      {
        title: 'Angaben zum Schlüssel',
        rows: [
          {
            label: 'Hersteller oder Marke',
            value: data.herstellerUnbekannt ? 'nicht bekannt' : data.hersteller.trim(),
          },
          {
            label: 'Nummern und Beschriftungen',
            value: data.keineBeschriftung ? 'keine erkennbar' : data.nummern.trim(),
          },
          { label: 'Gewünschte Stückzahl', value: `${data.stueckzahl}` },
          { label: 'Ihr Anliegen', value: data.anmerkung.trim() || 'fehlt noch' },
        ],
      },
      {
        title: 'Kontakt',
        rows: [
          {
            label: 'Name',
            value: [data.anrede, data.vorname.trim(), data.nachname.trim()]
              .filter(Boolean)
              .join(' '),
          },
          { label: 'Firma', value: data.firma.trim() || 'keine Angabe' },
          { label: 'E-Mail', value: data.email.trim() },
          { label: 'Telefon', value: data.telefon.trim() },
          {
            label: 'Anschrift',
            value:
              [data.strasse.trim(), [data.plz.trim(), data.ort.trim()].filter(Boolean).join(' ')]
                .filter(Boolean)
                .join(', ') || 'erst bei Auftragserteilung nötig',
          },
          { label: 'Versandland', value: landLabel || 'keine Angabe' },
        ],
      },
    ];
  }, [data, fotoVorderseite, fotoRueckseite, fotoSpitze, fotoBeschriftung, landLabel]);

  async function handleSubmit() {
    setSubmitting(true);
    setFehler(null);
    // Laufende Uploads abschließen, damit ihre Kennungen mitgehen.
    await uploadsAbwarten();
    // Scheiterte währenddessen ein Pflicht-Upload, nicht absenden: Der Schritt zeigt den Hinweis (FA-QA-01-UPLOAD).
    const pflichtJetzt = [fotoVorderseite, fotoRueckseite, fotoSpitze, ...(data.sicherungskarte === 'ja' ? [fotoKarte] : [])];
    if (pflichtJetzt.some((liste) => !hatNutzbareDatei(aktuellerStand(liste, uploadErgebnisVon)))) {
      setSubmitting(false);
      return;
    }

    const alleFotos = [
      ...fotoVorderseite,
      ...fotoRueckseite,
      ...fotoSpitze,
      ...fotoBeschriftung,
    ];
    // Jede Datei mit ihrem Steckplatz (FA-KERN-02); der Server prüft die drei Pflichtaufnahmen daran.
    const mitSteckplatz = (dateien: PickedFile[], steckplatz: UploadSteckplatz) =>
      dateien.map((file) => alsUpload(file, 'schluesselfoto', steckplatz));

    try {
      const antwort = await submitRecord({
        schutz: await schutz.daten(),
        kind: 'anfrage',
        area: 'schluessel-nach-vorlage',
        process: 'gefuehrte-anfrage',
        contact: {
          salutation: data.anrede || undefined,
          firstName: data.vorname.trim(),
          lastName: data.nachname.trim(),
          company: data.firma.trim() || undefined,
          email: data.email.trim(),
          phone: data.telefon.trim(),
          street: data.strasse.trim() || undefined,
          postalCode: data.plz.trim() || undefined,
          city: data.ort.trim() || undefined,
          country: landLabel,
        },
        payload: {
          quelle: FOTO_ANFRAGE_QUELLE,
          hersteller: data.herstellerUnbekannt ? null : data.hersteller.trim(),
          herstellerUnbekannt: data.herstellerUnbekannt,
          beschriftungen: data.keineBeschriftung ? null : data.nummern.trim(),
          keineBeschriftung: data.keineBeschriftung,
          stueckzahl: data.stueckzahl,
          beschreibung: data.anmerkung.trim(),
          fotoAnzahl: alleFotos.length,
          sicherungskarte: kartenAntwort(data.sicherungskarte) || null,
          originalEingesendet: false,
        },
        summary,
        uploads: [
          ...mitSteckplatz(fotoVorderseite, 'schluessel-vorderseite'),
          ...mitSteckplatz(fotoRueckseite, 'schluessel-rueckseite'),
          ...mitSteckplatz(fotoSpitze, 'schluessel-spitze'),
          ...mitSteckplatz(fotoBeschriftung, 'sonstiges'),
          ...(data.sicherungskarte === 'ja' ? fotoKarte.map((file) => alsUpload(file, 'sicherungskarte', 'sicherungskarte')) : []),
        ],
      });
      schutz.antwortBeachten(antwort);

      if (antwort.ok) {
        setResult(antwort);
        clearFlow(FLOW_ID);
        // Messung (Strang S4 hört darauf): Fotoanfrage abgesendet.
        window.dispatchEvent(new CustomEvent('sm24:aktion', { detail: { aktion: 'fotoanfrage' } }));
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: scrollVerhalten() });
      } else {
        setFehler(antwort.error ?? 'Die Anfrage konnte nicht gespeichert werden.');
      }
    } catch {
      setFehler('Die Verbindung wurde unterbrochen. Bitte versuchen Sie es noch einmal.');
    } finally {
      setSubmitting(false);
    }
  }

  /* ---------- Erfolgsansicht -------------------------------------------- */

  if (result?.ok) {
    return (
      <WegBestaetigung
        marke="Anfrage eingegangen"
        titel="Ihre Anfrage liegt uns vor"
        text={
          'Wir prüfen Ihre Fotos. Dann sagen wir Ihnen, ob wir den Schlüssel anfertigen können und was er kostet. '
          + 'Ein Vertrag ist damit noch nicht geschlossen, und die Prüfung ist noch keine Fertigungszusage.'
        }
        reference={result.reference ?? ''}
        nummerHinweis="Bitte notieren Sie diese Nummer. Sie brauchen sie für jede Rückfrage und für den Abruf des Bearbeitungsstands."
        notices={result.notices}
        schritte={SCHRITTE_FOTOANFRAGE}
        summary={summary}
        zurueck={{ href: '/schluessel-nach-vorlage', label: 'Zurück zur Übersicht' }}
        weitere={[
          { href: '/schluessel-nach-code', label: 'Schlüssel nach Code' },
          { href: '/autoschluessel/kopieren', label: 'Autoschlüssel kopieren' },
          { href: '/autoschluessel/programmieren', label: 'Programmieren und anlernen' },
        ]}
      />
    );
  }

  /* ---------- Ablauf ----------------------------------------------------- */

  // Fehlt ein Foto nur, weil sein Upload gescheitert ist, sagt der Hinweis es dazu (FA-QA-01-UPLOAD).
  const grundFotos = uploadGescheitert(fotoVorderseite, fotoRueckseite, fotoSpitze)
    ? HINWEIS_UPLOAD_GESCHEITERT
    : 'Das passiert, wenn die Seite neu geladen wurde.';
  const grundKarte = uploadGescheitert(fotoKarte) ? HINWEIS_UPLOAD_GESCHEITERT : 'Das passiert, wenn die Seite neu geladen wurde.';
  const blockedHints: Record<string, string> = {
    'foto-vorderseite': mitUploadHinweis('Bitte fügen Sie ein Foto der Vorderseite hinzu.', uploadGescheitert(fotoVorderseite)),
    'foto-rueckseite': mitUploadHinweis('Bitte fügen Sie ein Foto der Rückseite hinzu.', uploadGescheitert(fotoRueckseite)),
    'foto-spitze': mitUploadHinweis(
      'Bitte fügen Sie ein Foto der Spitze beziehungsweise des Profils von vorne hinzu.',
      uploadGescheitert(fotoSpitze),
    ),
    hersteller: 'Bitte tragen Sie den Hersteller ein oder wählen Sie „Hersteller ist nicht bekannt oder nicht lesbar“.',
    nummern: karteFehlt
      ? mitUploadHinweis('Bitte laden Sie ein Foto Ihrer Sicherungskarte hoch.', uploadGescheitert(fotoKarte))
      : 'Bitte übertragen Sie die Beschriftung oder wählen Sie „Auf dem Schlüssel ist nichts erkennbar“. Beantworten Sie außerdem die Frage nach der Sicherungskarte.',
    stueckzahl: `Bitte wählen Sie eine Stückzahl von 1 bis ${MAX_STUECK} und beschreiben Sie Ihr Anliegen kurz (mindestens ${BESCHREIBUNG_MIN} Zeichen).`,
    kontakt: 'Bitte füllen Sie Vorname, Nachname, E-Mail und Telefon aus. Wenn Sie eine Postleitzahl angeben, muss sie fünfstellig sein.',
    absenden: dreiFotos && karteFehlt
      ? `Es fehlt das Foto Ihrer Sicherungskarte. ${grundKarte} Bitte gehen Sie zum Schritt Nummern zurück.`
      : `Es fehlen Fotos. ${grundFotos} Bitte gehen Sie zu den Fotoschritten zurück.`,
  };

  return (
    <FlowShell
      schutz={schutz}
      abschlussHinweis={<AnfrageHinweis />}
      flow={shellFlow}
      title="Schlüssel nach Vorlage anfragen"
      submitLabel="Anfrage absenden"
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={blockedHints[flow.step?.id ?? '']}
      ungesichert={dateienGewaehlt}
      mitDateien
    >
      {fehler && <AbsendeFehler fehler={fehler} hilfe={hilfe} />}

      {flow.step?.id === 'foto-vorderseite' && (
        <FotoSchritt
          id="foto-vorderseite"
          label="Vorderseite des Schlüssels"
          description="Legen Sie den Schlüssel flach auf einen hellen, einfarbigen Untergrund und fotografieren Sie von oben."
          example={EXAMPLE_FRONT}
          steckplatz="schluessel-vorderseite"
          files={fotoVorderseite}
          onChange={setFotoVorderseite}
          hint={HINT_FOTO}
          retentionDays={photoRetentionDays}
          vorab={HINWEIS_ABLESBARKEIT}
        />
      )}

      {flow.step?.id === 'foto-rueckseite' && (
        <FotoSchritt
          id="foto-rueckseite"
          label="Rückseite des Schlüssels"
          description="Wenden Sie den Schlüssel und fotografieren Sie ihn erneut von oben, mit gleichem Abstand und gleichem Untergrund."
          example={EXAMPLE_BACK}
          steckplatz="schluessel-rueckseite"
          files={fotoRueckseite}
          onChange={setFotoRueckseite}
          hint={HINT_FOTO}
          retentionDays={photoRetentionDays}
        />
      )}

      {flow.step?.id === 'foto-spitze' && (
        <FotoSchritt
          id="foto-spitze"
          label="Spitze beziehungsweise Profil von vorne"
          description="Stellen Sie den Schlüssel auf oder lehnen Sie ihn an, sodass die Spitze zur Kamera zeigt. Der Querschnitt muss erkennbar sein."
          example={EXAMPLE_TIP}
          steckplatz="schluessel-spitze"
          files={fotoSpitze}
          onChange={setFotoSpitze}
          hint={HINT_FOTO}
          retentionDays={photoRetentionDays}
        />
      )}

      {/* Hilfe bei den Fotos: Telefon, Rückruf, später weitermachen (FA-QA-02). */}
      {(flow.step?.id === 'foto-vorderseite' || flow.step?.id === 'foto-rueckseite' || flow.step?.id === 'foto-spitze') && (
        <>
          <HilfeBlock hilfe={hilfe} stelle="fotos" titel="Unsicher bei den Fotos?" className="mt-8 max-w-3xl" spaeter mitDateien />
          {tutorialHinweis}
        </>
      )}

      {flow.step?.id === 'hersteller' && (
        <div className="max-w-3xl space-y-5">
          <Field
            label="Hersteller oder Marke"
            hint="Zum Beispiel der Schriftzug auf dem Schlüsselkopf. Groß- und Kleinschreibung spielt keine Rolle."
            info={HINT_HERSTELLER}
          >
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                value={flow.data.hersteller}
                disabled={flow.data.herstellerUnbekannt}
                autoComplete="off"
                onChange={(e) => flow.set('hersteller', e.target.value)}
              />
            )}
          </Field>

          <OptionCard
            name="hersteller-unbekannt"
            value="unbekannt"
            multiple
            checked={flow.data.herstellerUnbekannt}
            onSelect={() =>
              flow.update({
                herstellerUnbekannt: !flow.data.herstellerUnbekannt,
                hersteller: '',
              })
            }
            title="Hersteller ist nicht bekannt oder nicht lesbar"
            description="Kein Hindernis. Wir bestimmen den Schlüssel dann über Profil, Form und Beschriftung."
          />
          <HilfeBlock hilfe={hilfe} stelle="hersteller" />
        </div>
      )}

      {flow.step?.id === 'nummern' && (
        <div className="max-w-3xl space-y-5">
          <Alert tone="info" title="Bitte zusätzlich fotografieren">
            Übertragen Sie die Zeichen hier als Text <strong>und</strong> fotografieren Sie sie
            deutlich. Bei kleinen Prägungen hilft eine Nahaufnahme, auf der jede Ziffer lesbar
            ist. So vermeiden wir Verwechslungen wie 0 und O oder 1 und 7.
          </Alert>

          <Field
            label="Nummern und Beschriftungen"
            hint="Jede Stelle in eine eigene Zeile, zum Beispiel „Kopf: AB 1234“ und darunter „Bart: 7“."
            info={HINT_NUMMERN}
          >
            {({ id, describedBy }) => (
              <TextArea
                id={id}
                aria-describedby={describedBy}
                rows={5}
                value={flow.data.nummern}
                disabled={flow.data.keineBeschriftung}
                placeholder="Kopf: ..."
                onChange={(e) => flow.set('nummern', e.target.value)}
              />
            )}
          </Field>

          <OptionCard
            name="keine-beschriftung"
            value="keine"
            multiple
            checked={flow.data.keineBeschriftung}
            onSelect={() =>
              flow.update({
                keineBeschriftung: !flow.data.keineBeschriftung,
                nummern: '',
              })
            }
            title="Auf dem Schlüssel ist nichts erkennbar"
            description="Auch dann können wir den Schlüssel oft bestimmen. Es dauert nur etwas länger."
          />

          <div className="border-t border-border pt-5">
            <PhotoUpload
              category="schluesselfoto"
              steckplatz="sonstiges"
              id="foto-beschriftung"
              label="Nahaufnahmen der Beschriftung (freiwillig)"
              description="Bis zu drei Nahaufnahmen der Stellen mit Zahlen oder Buchstaben. Scharf, gut ausgeleuchtet, formatfüllend."
              example={EXAMPLE_MARKS}
              files={fotoBeschriftung}
              onChange={setFotoBeschriftung}
              multiple
              maxFiles={3}
            />
          </div>

          {/* Berechtigungsnachweis (R13, E6-OPUS-01): Schlüssel mit geschütztem Profil nur gegen die Karte */}
          <fieldset className="space-y-3 border-t border-border pt-5">
            <legend className="text-body font-semibold text-foreground">Gibt es zu Ihrem Schlüssel eine Sicherungskarte?</legend>
            <p className="text-small text-foreground-muted">
              Die Sicherungskarte gehört zu Schlüsseln mit geschütztem Profil, etwa in Schließanlagen. Solche Schlüssel
              fertigen wir nur gegen die Karte. Sie zeigt, dass Sie den Schlüssel nachmachen lassen dürfen.
            </p>
            {KARTEN_ANTWORTEN.map((antwort) => (
              <OptionCard
                key={antwort.wert}
                name="sicherungskarte"
                value={antwort.wert}
                checked={data.sicherungskarte === antwort.wert}
                onSelect={() => flow.set('sicherungskarte', antwort.wert)}
                title={antwort.titel}
                description={antwort.satz}
              />
            ))}
            {data.sicherungskarte === 'ja' && (
              <PhotoUpload
                category="sicherungskarte"
                steckplatz="sicherungskarte"
                id="foto-sicherungskarte"
                label="Foto Ihrer Sicherungskarte"
                description="Die ganze Karte, scharf und gut lesbar. Wir nutzen das Foto nur für diesen Auftrag."
                example={EXAMPLE_KARTE}
                files={fotoKarte}
                onChange={setFotoKarte}
                maxFiles={2}
                multiple
              />
            )}
          </fieldset>
          <HilfeBlock hilfe={hilfe} stelle="nummern" satz="Wir helfen beim Ablesen der Nummer und bei der Frage nach der Sicherungskarte." spaeter mitDateien />
        </div>
      )}

      {flow.step?.id === 'stueckzahl' && (
        <div className="max-w-3xl space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">Gewünschte Stückzahl</p>
              <InfoTip hint={HINT_STUECKZAHL} />
            </div>
            <div className="mt-2">
              <QuantityInput
                label="Gewünschte Stückzahl"
                value={flow.data.stueckzahl}
                min={1}
                max={MAX_STUECK}
                onChange={(value) => flow.set('stueckzahl', value)}
              />
            </div>
            <p className="mt-2 text-small leading-snug text-foreground-subtle">
              Größere Stückzahlen tragen Sie bitte unten in der Beschreibung ein. Die Angabe ist
              unverbindlich und lässt sich nach unserer Rückmeldung noch ändern.
            </p>
          </div>

          <div className="border-t border-border pt-6">
            <Field
              label="Kurze Beschreibung Ihres Anliegens"
              required
              hint={`Ein Satz genügt, zum Beispiel wofür der Schlüssel gebraucht wird oder ob das Schloss schwergängig ist. Mindestens ${BESCHREIBUNG_MIN} Zeichen.`}
            >
              {({ id, describedBy, invalid }) => (
                <TextArea
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  rows={4}
                  value={flow.data.anmerkung}
                  onChange={(e) => flow.set('anmerkung', e.target.value)}
                />
              )}
            </Field>
          </div>
        </div>
      )}

      {flow.step?.id === 'kontakt' && (
        <div className="max-w-3xl space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Anrede (freiwillig)">
              {({ id, describedBy }) => (
                <Select
                  id={id}
                  aria-describedby={describedBy}
                  value={flow.data.anrede}
                  onChange={(e) => flow.set('anrede', e.target.value)}
                >
                  <option value="">Keine Angabe</option>
                  <option value="Frau">Frau</option>
                  <option value="Herr">Herr</option>
                </Select>
              )}
            </Field>

            <Field label="Firma (freiwillig)">
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  autoComplete="organization"
                  value={flow.data.firma}
                  onChange={(e) => flow.set('firma', e.target.value)}
                />
              )}
            </Field>

            <Field label="Vorname" required>
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  autoComplete="given-name"
                  value={flow.data.vorname}
                  onChange={(e) => flow.set('vorname', e.target.value)}
                />
              )}
            </Field>

            <Field label="Nachname" required>
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  autoComplete="family-name"
                  value={flow.data.nachname}
                  onChange={(e) => flow.set('nachname', e.target.value)}
                />
              )}
            </Field>

            <Field
              label="E-Mail"
              required
              hint="An diese Adresse senden wir Machbarkeit und Preis."
              error={
                flow.data.email.length > 0 && !EMAIL_MUSTER.test(flow.data.email.trim())
                  ? 'Bitte prüfen Sie die Schreibweise der E-Mail-Adresse.'
                  : undefined
              }
            >
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  type="email"
                  inputMode="email"
                  aria-describedby={describedBy}
                  invalid={invalid}
                  autoComplete="email"
                  value={flow.data.email}
                  onChange={(e) => flow.set('email', e.target.value)}
                />
              )}
            </Field>

            <Field label="Telefon" required hint="Für Rückfragen zum Schlüssel.">
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  type="tel"
                  inputMode="tel"
                  aria-describedby={describedBy}
                  invalid={invalid}
                  autoComplete="tel"
                  value={flow.data.telefon}
                  onChange={(e) => flow.set('telefon', e.target.value)}
                />
              )}
            </Field>
          </div>

          <div className="flex items-center gap-2 text-small text-foreground-muted">
            <span>
              <span className="font-semibold text-foreground">Versand:</span> nur innerhalb Deutschlands
            </span>
            <InfoTip hint={HINT_LAND} />
          </div>

          <div className="border-t border-border pt-5">
            <div className="flex items-center gap-2">
              <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">Anschrift (freiwillig)</p>
              <InfoTip hint={HINT_ANSCHRIFT} />
            </div>

            <div className="mt-3 grid gap-5 sm:grid-cols-12">
              <Field label="Straße und Hausnummer" className="sm:col-span-8">
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    autoComplete="street-address"
                    value={flow.data.strasse}
                    onChange={(e) => flow.set('strasse', e.target.value)}
                  />
                )}
              </Field>

              <Field label="Postleitzahl" className="sm:col-span-4" hint="Nur Anschriften in Deutschland (fünfstellig).">
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    inputMode="numeric"
                    aria-describedby={describedBy}
                    autoComplete="postal-code"
                    value={flow.data.plz}
                    onChange={(e) => flow.set('plz', e.target.value)}
                  />
                )}
              </Field>

              <Field label="Ort" className="sm:col-span-12">
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    autoComplete="address-level2"
                    value={flow.data.ort}
                    onChange={(e) => flow.set('ort', e.target.value)}
                  />
                )}
              </Field>
            </div>
          </div>

          <p className="text-small leading-relaxed text-foreground-subtle">
            Wir verwenden Ihre Angaben ausschließlich zur Bearbeitung dieser Anfrage. Die Fotos
            werden nach {photoRetentionDays} Tagen gelöscht. Einzelheiten stehen in der{' '}
            <Link href="/rechtliches/datenschutz" className="font-semibold text-primary hover:underline">
              Datenschutzerklärung
            </Link>
            .
          </p>
        </div>
      )}

      {flow.step?.id === 'absenden' && (
        <div className="max-w-3xl space-y-6">
          <Alert tone="legal" title="Noch kein Vertrag">
            Mit dem Absenden stellen Sie eine Anfrage. Preis und Machbarkeit nennen wir Ihnen
            nach der Prüfung. Ein Auftrag kommt erst zustande, wenn Sie nach unserer Freigabe
            den genannten Preis bezahlen. Ihren Originalschlüssel senden Sie zunächst nicht ein.
          </Alert>

          <SummaryList sections={summary} variante="schriftfeld" />

          {!dreiFotos && (
            <Alert tone="warning" title="Fotos fehlen">
              Mindestens eine der drei Pflichtaufnahmen fehlt. Das passiert zum Beispiel, wenn
              die Seite zwischendurch neu geladen wurde. Fotos werden aus Datenschutzgründen
              nicht zwischengespeichert.
              <span className="mt-3 block">
                <Button variant="outline" size="md" onClick={() => flow.goTo('foto-vorderseite')}>
                  Zu den Fotoschritten
                </Button>
              </span>
            </Alert>
          )}
          {dreiFotos && karteFehlt && (
            <OffenerSchritt text={blockedHints.absenden} schritt="Nummern" onGehe={() => flow.goTo('nummern')} />
          )}

          <p className="text-small leading-relaxed text-foreground-subtle">
            Sie können jeden Schritt über die Fortschrittsanzeige erneut aufrufen und Angaben
            ändern, solange Sie nicht abgesendet haben.
          </p>
        </div>
      )}
    </FlowShell>
  );
}

/* ---------- Ein Fotoschritt --------------------------------------------- */

function FotoSchritt({
  id,
  label,
  description,
  example,
  files,
  onChange,
  hint,
  retentionDays,
  vorab,
  steckplatz,
}: {
  id: string;
  steckplatz: UploadSteckplatz;
  label: string;
  description: string;
  example: ImageSlot;
  files: PickedFile[];
  onChange: (files: PickedFile[]) => void;
  hint: InfoHint;
  retentionDays: number;
  vorab?: string;
}) {
  return (
    <div className="max-w-3xl space-y-5">
      {vorab && <p className="text-small leading-relaxed text-foreground-muted">{vorab}</p>}
      <div className="flex items-center gap-2">
        <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">Worauf es bei der Aufnahme ankommt</p>
        <InfoTip hint={hint} />
      </div>

      <ul className="space-y-2">
        {AUFNAHME_HINWEISE.map((tipp) => (
          <li key={tipp} className="flex gap-2.5">
            <GlyphHakenKreis size={15} className="mt-0.5 shrink-0 text-primary" />
            <span className="text-small leading-relaxed text-foreground-muted">{tipp}</span>
          </li>
        ))}
      </ul>

      <div className="border-t border-border pt-5">
        <PhotoUpload
          category="schluesselfoto"
          steckplatz={steckplatz}
          id={id}
          label={label}
          description={description}
          example={example}
          files={files}
          onChange={onChange}
          required
        />
      </div>

      <p className="text-small leading-relaxed text-foreground-subtle">
        Fotos werden nicht im Browser zwischengespeichert. Nach einem Neuladen der Seite wählen
        Sie sie bitte erneut aus. Nach dem Absenden werden sie nach {retentionDays} Tagen
        gelöscht.
      </p>
    </div>
  );
}
