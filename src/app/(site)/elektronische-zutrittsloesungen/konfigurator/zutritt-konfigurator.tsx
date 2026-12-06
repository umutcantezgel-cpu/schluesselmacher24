'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';

import { submitRecord } from '@/lib/actions/records';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import { scrollVerhalten } from '@/lib/bewegung';
import type { UploadRef } from '@/lib/types';
import { aktionMelden } from '@/lib/statistik';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FlowShell } from '@/components/flow/flow-shell';
import { useFormularSchutz } from '@/components/forms/formular-schutz';
import { AnfrageHinweis } from '@/components/recht/anfrage-hinweis';
import { Field } from '@/components/forms/field';
import { AbsendeFehler, HilfeBlock } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { QuantityInput, Select, TextArea, TextInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { PhotoUpload, alsUpload, uploadsAbwarten, type PickedFile } from '@/components/forms/photo-upload';
import { SummaryList } from '@/components/layout/summary-list';
import { WegBestaetigung } from '@/components/weg/bestaetigung';
import { SCHRITTE_ZUTRITT } from '@/lib/wege/naechste-schritte-listen';
import {
  BERECHTIGUNGEN,
  BESONDERE_TUEREN,
  BLOCKED_HINTS,
  ERWEITERUNG,
  ERWEITERUNG_INFO,
  INITIAL,
  INTEGRATION,
  LOESUNG,
  MEDIEN,
  NUTZER,
  NUTZER_INFO,
  OBJEKT,
  PLANUNGSSTAND,
  SERVICE,
  STANDORTE,
  TUEREN,
  TUEREN_INFO,
  VERWALTUNG,
  VORHANDEN,
  WUNSCHZEITRAUM,
  ZUTRITT_QUELLE,
  buildAnswerSummary,
  buildContactSummary,
  buildPayload,
  fragtZuwachs,
  isEmail,
  labelOf,
  nurZiffern,
  toggleMulti,
  validate,
  type Choice,
  type MehrfachFeld,
  type ZutrittData,
} from '@/lib/projektanfrage/zutritt';

/* ==========================================================================
   Zutrittskonfigurator — neun Abfragen, ein freiwilliger Schritt für Grundriss
   und Unterlagen (FA-27-10), danach Zusammenfassung und vollständige Kontaktdaten.
   Erfasst wird ausschließlich der Bedarf. Preise, Systeme und Produkte
   werden hier bewusst nicht genannt; sie gehören ins spätere Angebot.
   Auswahllisten, Prüfung und Zusammenfassung stehen in
   `src/lib/projektanfrage/zutritt.ts`: Dieselben Regeln prüft der Server, und er
   baut die Zusammenfassung selbst (B28-OBJEKT-01).
   ========================================================================== */

export {
  INITIAL,
  buildAnswerSummary,
  buildPayload,
  fragtZuwachs,
  validate,
} from '@/lib/projektanfrage/zutritt';
export type { ZutrittData, ZutrittDateien } from '@/lib/projektanfrage/zutritt';

const FLOW_ID = 'zutritt-konfigurator';
const FLOW_VERSION = 1;

const STEPS: FlowStep[] = [
  {
    id: 'objekt',
    short: 'Objekt',
    title: '1. Um welches Objekt geht es?',
    hint: 'Die Objektart bestimmt, welche Fragen später wichtig werden.',
  },
  {
    id: 'umfang',
    short: 'Umfang',
    title: '2. Wie groß ist der Umfang?',
    hint: 'Gebäude, Etagen, Türen und die Personen, die eine Berechtigung erhalten sollen.',
  },
  {
    id: 'medien',
    short: 'Lösung',
    title: '3. Welche Lösung wünschen Sie?',
    hint: 'Mehrfachauswahl möglich. Wenn Sie unsicher sind, wählen Sie „Noch offen“.',
  },
  {
    id: 'verwaltung',
    short: 'Verwaltung',
    title: '4. Wie soll die Anlage verwaltet werden?',
    hint: 'Die Verwaltungsart entscheidet darüber, wie viel Aufwand spätere Änderungen machen.',
  },
  {
    id: 'berechtigungen',
    short: 'Nutzung',
    title: '5. Wer soll welche Tür öffnen können?',
    hint: 'Mitarbeitende, Gäste und Gruppen getrennt, dazu unterschiedliche Rechte und Zeiten.',
  },
  {
    id: 'standorte',
    short: 'Standorte',
    title: '6. Ein Objekt oder mehrere Liegenschaften?',
    hint: 'Das entscheidet, ob die Anlage von Beginn an standortübergreifend aufgebaut wird.',
  },
  {
    id: 'integration',
    short: 'Bestand',
    title: '7. Was ist schon vorhanden?',
    hint: 'Vorhandene Anlagen, Beschläge, Leser und Medien. In vielen Objekten bleibt ein Teil der Türen bewusst mechanisch.',
  },
  {
    id: 'tueren',
    short: 'Türen',
    title: '8. Gibt es besondere Türen?',
    hint: 'Eingänge, Tore, Flucht- und Brandschutztüren brauchen eine eigene Prüfung.',
  },
  {
    id: 'service',
    short: 'Ablauf',
    title: '9. Wie soll das Projekt ablaufen?',
    hint: 'Planungsstand, gewünschter Termin und welchen Service Sie wünschen.',
  },
  {
    id: 'unterlagen',
    short: 'Unterlagen',
    title: '10. Grundriss und Unterlagen hochladen',
    hint: 'Freiwillig, aber hilfreich: Mit Grundriss und Unterlagen können wir die Türsituation genauer einschätzen.',
  },
  {
    id: 'zusammenfassung',
    short: 'Absenden',
    title: 'Zusammenfassung und Kontakt',
    hint: 'Bitte prüfen Sie Ihre Angaben und ergänzen Sie, wie wir Sie erreichen.',
  },
];

/**
 * Dateien für das Absenden: Grundriss als `grundriss`, Fotos als `objektfoto`, weitere Unterlagen als `dokument`.
 * Ohne Steckplatz wie im Sicherheitscheck; was gespeichert wird, ordnet der Server über Kennung und Einmal-Schlüssel zu.
 */
export function zutrittUploads(
  grundrisse: PickedFile[],
  fotos: PickedFile[],
  dokumente: PickedFile[] = [],
): Array<Omit<UploadRef, 'id' | 'uploadedAt'>> {
  return [
    ...grundrisse.map((file) => alsUpload(file, 'grundriss')),
    ...fotos.map((file) => alsUpload(file, 'objektfoto')),
    ...dokumente.map((file) => alsUpload(file, 'dokument')),
  ];
}

/** Auswahl als Kartenliste: Einfach- oder Mehrfachauswahl mit sichtbarer Frage. */
function Auswahl({
  frage,
  name,
  choices,
  gewaehlt,
  onSelect,
  multiple = false,
  spalten = false,
  sichtbar = true,
  hinweis,
}: {
  frage: string;
  name: string;
  choices: Choice[];
  gewaehlt: string | string[];
  onSelect: (value: string) => void;
  multiple?: boolean;
  spalten?: boolean;
  /** Frage sichtbar (Standard) oder nur für Hilfsmittel, wenn die Schrittüberschrift sie schon stellt. */
  sichtbar?: boolean;
  hinweis?: string;
}) {
  return (
    <fieldset>
      <legend className={sichtbar ? 'mb-3 text-small font-semibold text-foreground' : 'sr-only'}>{frage}</legend>
      {hinweis && <p className="-mt-1 mb-3 text-small text-foreground-muted">{hinweis}</p>}
      <div className={spalten ? 'grid gap-3 sm:grid-cols-2' : 'grid gap-3'}>
        {choices.map((choice) => (
          <OptionCard
            key={choice.id}
            name={name}
            value={choice.id}
            checked={Array.isArray(gewaehlt) ? gewaehlt.includes(choice.id) : gewaehlt === choice.id}
            onSelect={onSelect}
            title={choice.title}
            description={choice.description}
            info={choice.info}
            multiple={multiple}
          />
        ))}
      </div>
    </fieldset>
  );
}


interface SubmitState {
  reference: string;
  notices: string[];
}

export interface ZutrittKonfiguratorProps {
  hilfe?: HilfeKontakt;
  /** Aufbewahrungsfristen aus den Einstellungen, in Tagen (wie im Sicherheitscheck). */
  retention: { floorPlans: number; objectPhotos: number };
  /** Vorbelegung aus der Adresse (B28-OBJEKT-02): die Objektart, mit der eine Objektseite hierher verlinkt. */
  vorbelegung?: { objekt?: string };
}

export function ZutrittKonfigurator({ hilfe, retention, vorbelegung }: ZutrittKonfiguratorProps) {
  const schutz = useFormularSchutz();
  // Dateien liegen nur im Browser-Zustand; die Rückfrage vor dem Verlassen nennt sie (mitDateien).
  const [grundrisse, setGrundrisse] = useState<PickedFile[]>([]);
  const [fotos, setFotos] = useState<PickedFile[]>([]);
  // Weitere vorhandene Unterlagen wie Türlisten, Ausschreibung oder Pläne (B28-OBJEKT-01).
  const [dokumente, setDokumente] = useState<PickedFile[]>([]);

  // Objektart aus dem Link (B28-OBJEKT-02) als Startwert; ein gespeicherter Zwischenstand liegt darüber (useFlow).
  const objektVorgabe = vorbelegung?.objekt ?? '';
  const initial = useMemo<ZutrittData>(() => (objektVorgabe ? { ...INITIAL, objekt: objektVorgabe } : INITIAL), [objektVorgabe]);
  const [vorgabeErledigt, setVorgabeErledigt] = useState(false);

  const flow = useFlow<ZutrittData>({
    id: FLOW_ID,
    steps: STEPS,
    initial,
    version: FLOW_VERSION,
    validate,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitState | null>(null);

  const { data, set } = flow;

  // Geladener Zwischenstand mit anderer Objektart als im Link: fragen, nicht still verwerfen (wie bei der Fahrzeugsuche).
  // Nur solange der geladene Stand unverändert angezeigt wird; nach der ersten eigenen Eingabe gilt sie.
  const vorgabeAnbieten = objektVorgabe !== '' && !vorgabeErledigt && flow.restored && data.objekt !== objektVorgabe;

  // Mehrfachauswahl: ausschließende Optionen wie "noch offen" leeren die übrigen.
  const toggle = useCallback(
    (key: MehrfachFeld, value: string) => {
      set(key, toggleMulti(data[key] ?? [], value));
    },
    [data, set],
  );

  // Dieselbe Zusammenfassung baut der Server beim Absenden aus den geprüften Angaben (B28-OBJEKT-01).
  const gesendet = buildPayload(data);
  const answerSummary = buildAnswerSummary(gesendet, { grundriss: grundrisse.length, fotos: fotos.length, dokumente: dokumente.length });

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);

    // Ohne Verbindung bleibt es nicht beim drehenden Knopf: Meldung, Angaben bleiben (FA-QA-02).
    let response: Awaited<ReturnType<typeof submitRecord>>;
    try {
      // Laufende Uploads abschließen, damit ihre Kennungen mitgehen.
      await uploadsAbwarten();
      response = await submitRecord({
        schutz: await schutz.daten(),
        kind: 'projekt',
        area: 'elektronische-zutrittsloesungen',
        process: 'projektkonfigurator',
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
          country: 'Deutschland',
        },
        payload: { quelle: ZUTRITT_QUELLE, ...gesendet },
        summary: [...answerSummary, buildContactSummary(gesendet)],
        uploads: zutrittUploads(grundrisse, fotos, dokumente),
      });
    } catch {
      setSubmitting(false);
      setError('Die Verbindung wurde unterbrochen. Bitte versuchen Sie es noch einmal.');
      return;
    }
    schutz.antwortBeachten(response);

    setSubmitting(false);

    if (response.ok && response.reference) {
      aktionMelden('projektanfrage', 'elektronische-zutrittsloesungen');
      clearFlow(FLOW_ID);
      setResult({ reference: response.reference, notices: response.notices });
      window.scrollTo({ top: 0, behavior: scrollVerhalten() });
      return;
    }

    setError(
      response.error
        ?? 'Ihre Angaben konnten nicht übermittelt werden. Bitte versuchen Sie es erneut.',
    );
  }

  /* ---------- Erfolgsansicht -------------------------------------------- */

  if (result) {
    return (
      <div className="mx-auto max-w-3xl">
        <WegBestaetigung
          marke="Projekt eingegangen"
          titel="Ihr Projekt ist eingegangen"
          text="Wir prüfen Ihre Angaben und melden uns mit den nächsten Schritten."
          reference={result.reference}
          notices={result.notices}
          schritte={SCHRITTE_ZUTRITT}
          summary={[...answerSummary, buildContactSummary(gesendet)]}
          zurueck={{ href: '/elektronische-zutrittsloesungen', label: 'Zurück zur Übersicht' }}
        />
      </div>
    );
  }

  /* ---------- Ablauf ----------------------------------------------------- */

  const schritt = flow.step?.id ?? '';

  return (
    <FlowShell
      schutz={schutz}
      abschlussHinweis={<AnfrageHinweis />}
      flow={flow}
      title="Zutrittskonfigurator"
      submitLabel="Kostenlos anfragen"
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={BLOCKED_HINTS[schritt]}
      ungesichert={grundrisse.length > 0 || fotos.length > 0 || dokumente.length > 0}
      mitDateien
    >
      {error && <AbsendeFehler fehler={error} hilfe={hilfe} titel="Übermittlung nicht möglich" />}

      {vorgabeAnbieten && (
        <Alert tone="info" title="Andere Objektart aus dem Link" className="mb-6" role="status">
          <p>
            Aus dem Link: {labelOf(OBJEKT, objektVorgabe)}. Bisher eingetragen:{' '}
            {data.objekt ? labelOf(OBJEKT, data.objekt) : 'noch nichts'}.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => {
                flow.update({ objekt: objektVorgabe, objektAnders: '' });
                setVorgabeErledigt(true);
              }}
            >
              Objektart aus dem Link übernehmen
            </Button>
            <Button type="button" variant="outline" onClick={() => setVorgabeErledigt(true)}>
              Bisherige Angabe behalten
            </Button>
          </div>
        </Alert>
      )}

      {/* 1 Objekt */}
      {schritt === 'objekt' && (
        <div className="space-y-6">
          <Auswahl
            frage="Art des Objekts"
            sichtbar={false}
            name="objekt"
            choices={OBJEKT}
            gewaehlt={data.objekt}
            onSelect={(value) => (value === 'anderes' ? set('objekt', value) : flow.update({ objekt: value, objektAnders: '' }))}
            spalten
          />
          {data.objekt === 'anderes' && (
            <Field label="Welches Gebäude?" required hint="Zum Beispiel Schule, Vereinsheim oder Wohnheim.">
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  value={data.objektAnders ?? ''}
                  maxLength={200}
                  onChange={(event) => set('objektAnders', event.target.value)}
                />
              )}
            </Field>
          )}
        </div>
      )}

      {/* 2 Umfang */}
      {schritt === 'umfang' && (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Anzahl Gebäude" required>
              {({ id }) => (
                <QuantityInput id={id} label="Anzahl Gebäude" value={data.gebaeude ?? 1} min={1} max={500} onChange={(value) => set('gebaeude', value)} />
              )}
            </Field>
            <Field label="Anzahl Etagen" required hint="Im größten Gebäude, mit Keller und Tiefgarage.">
              {({ id }) => (
                <QuantityInput id={id} label="Anzahl Etagen" value={data.etagen ?? 1} min={1} max={200} onChange={(value) => set('etagen', value)} />
              )}
            </Field>
          </div>

          <fieldset>
            <legend className="mb-3 flex items-center gap-2 text-small font-semibold text-foreground">
              Wie viele Türen sollen elektronisch werden?
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {TUEREN.map((choice, index) => (
                <OptionCard
                  key={choice.id}
                  name="tueren"
                  value={choice.id}
                  checked={data.tueren === choice.id}
                  onSelect={(value) => set('tueren', value)}
                  title={choice.title}
                  info={index === 0 ? TUEREN_INFO : undefined}
                />
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-small font-semibold text-foreground">
              Wie viele Personen sollen eine Berechtigung erhalten?
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {NUTZER.map((choice, index) => (
                <OptionCard
                  key={choice.id}
                  name="nutzer"
                  value={choice.id}
                  checked={data.nutzer === choice.id}
                  onSelect={(value) => set('nutzer', value)}
                  title={choice.title}
                  info={index === 0 ? NUTZER_INFO : undefined}
                />
              ))}
            </div>
          </fieldset>

          <Field
            label="Genaue Anzahl oder Besonderheiten"
            hint="Freiwillig. Zum Beispiel: 9 Türen, davon 2 Fluchttüren; 14 Personen in 3 Gruppen."
          >
            {({ id, describedBy }) => (
              <TextArea
                id={id}
                aria-describedby={describedBy}
                value={data.umfangNotiz}
                maxLength={2000}
                onChange={(event) => set('umfangNotiz', event.target.value)}
                placeholder="Ihre Ergänzung"
              />
            )}
          </Field>

          <fieldset>
            <legend className="mb-3 text-small font-semibold text-foreground">
              Sollen später Türen oder Nutzer hinzukommen?
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {ERWEITERUNG.map((choice, index) => (
                <OptionCard
                  key={choice.id}
                  name="erweiterung"
                  value={choice.id}
                  checked={data.erweiterung === choice.id}
                  onSelect={(value) =>
                    fragtZuwachs(value)
                      ? set('erweiterung', value)
                      : flow.update({ erweiterung: value, erweiterungUmfang: '' })
                  }
                  title={choice.title}
                  info={index === 0 ? ERWEITERUNG_INFO : undefined}
                />
              ))}
            </div>
          </fieldset>

          {fragtZuwachs(data.erweiterung) && (
            <Field
              label="Ungefähr wie viele?"
              hint="Freiwillig. Eine Schätzung genügt, zum Beispiel: etwa 5 Türen und 20 Personen in zwei Jahren."
            >
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  value={data.erweiterungUmfang}
                  maxLength={300}
                  onChange={(event) => set('erweiterungUmfang', event.target.value)}
                />
              )}
            </Field>
          )}
        </div>
      )}

      {/* 3 Gewünschte Lösung: Medium und Bausteine */}
      {schritt === 'medien' && (
        <div className="space-y-8">
          <div>
            <Auswahl
              frage="Womit soll geöffnet werden?"
              name="medien"
              choices={MEDIEN}
              gewaehlt={data.medien}
              onSelect={(value) => toggle('medien', value)}
              multiple
              spalten
            />
            <p className="mt-4 text-small text-foreground-subtle">
              Werden mehrere Medien gewählt, führen wir sie in derselben Anlage. In der Praxis ist die
              Kombination aus einem festen Medium und PIN häufig.
            </p>
          </div>
          <Auswahl
            frage="Welche Bausteine wünschen Sie?"
            hinweis="Freiwillig, Mehrfachauswahl möglich. Was an welcher Tür passt, klären wir mit Ihnen."
            name="loesung"
            choices={LOESUNG}
            gewaehlt={data.loesung ?? []}
            onSelect={(value) => toggle('loesung', value)}
            multiple
            spalten
          />
        </div>
      )}

      {/* 4 Verwaltung */}
      {schritt === 'verwaltung' && (
        <Auswahl
          frage="Verwaltungsart"
          sichtbar={false}
          name="verwaltung"
          choices={VERWALTUNG}
          gewaehlt={data.verwaltung}
          onSelect={(value) => set('verwaltung', value)}
        />
      )}

      {/* Technische Fragen ohne Fachwissen: Telefon und Rückruf (FA-QA-02). Für „weiß nicht“ steht je Frage
          „offen“ oder „noch nicht bekannt“ bereit. */}
      {(schritt === 'medien' || schritt === 'verwaltung' || schritt === 'integration') && (
        <HilfeBlock
          hilfe={hilfe}
          stelle="technik"
          satz="Wählen Sie „Noch offen“, „Weiß ich nicht“ oder „Noch unklar“, wenn Sie es nicht wissen. Wir beraten Sie gern am Telefon."
          className="mt-8"
        />
      )}

      {/* 5 Nutzung und Berechtigungen */}
      {schritt === 'berechtigungen' && (
        <div className="space-y-8">
          <div>
            <p className="max-w-measure text-small text-foreground-muted">
              Freiwillig, nur Ziffern. Mitarbeitende und Gäste getrennt, denn sie bekommen meist andere
              Rechte: Gäste etwa nur ihr Zimmer und freigegebene Gemeinschaftsbereiche.
            </p>
            <div className="mt-4 grid gap-5 sm:grid-cols-3">
              {([
                ['mitarbeitende', 'Mitarbeitende', 'z. B. 25'],
                ['gaeste', 'Gäste oder Besucher', 'z. B. 80'],
                ['gruppen', 'Gruppen mit eigenen Rechten', 'z. B. 4'],
              ] as const).map(([feld, label, beispiel]) => (
                <Field key={feld} label={label}>
                  {({ id, describedBy }) => (
                    <TextInput
                      id={id}
                      aria-describedby={describedBy}
                      inputMode="numeric"
                      autoComplete="off"
                      value={data[feld] ?? ''}
                      placeholder={beispiel}
                      onChange={(event) => set(feld, nurZiffern(event.target.value))}
                    />
                  )}
                </Field>
              ))}
            </div>
          </div>

          <Auswahl
            frage="Wie sollen die Berechtigungen gesteuert werden?"
            hinweis="Mehrfachauswahl möglich. Was Sie hier nicht brauchen, lassen Sie weg."
            name="berechtigungen"
            choices={BERECHTIGUNGEN}
            gewaehlt={data.berechtigungen}
            onSelect={(value) => toggle('berechtigungen', value)}
            multiple
          />

          <Field
            label="Wer soll wann welche Türen öffnen?"
            hint="Freiwillig. Zum Beispiel: Gäste nur ihr Zimmer und den Frühstücksraum, Reinigung werktags 6 bis 10 Uhr, Haustechnik überall."
          >
            {({ id, describedBy }) => (
              <TextArea
                id={id}
                aria-describedby={describedBy}
                value={data.berechtigungenNotiz ?? ''}
                maxLength={2000}
                onChange={(event) => set('berechtigungenNotiz', event.target.value)}
                placeholder="Ihre Beschreibung"
              />
            )}
          </Field>
        </div>
      )}

      {/* 6 Standorte */}
      {schritt === 'standorte' && (
        <div className="space-y-6">
          <Auswahl
            frage="Verteilung der Türen"
            sichtbar={false}
            name="standorte"
            choices={STANDORTE}
            gewaehlt={data.standorte}
            onSelect={(value) => set('standorte', value)}
            spalten
          />

          {data.standorte === 'mehrere' && (
            <Field
              label="Welche Standorte sind betroffen?"
              hint="Freiwillig. Zum Beispiel Anzahl der Liegenschaften und ob dieselben Personen überall Zutritt brauchen."
            >
              {({ id, describedBy }) => (
                <TextArea
                  id={id}
                  aria-describedby={describedBy}
                  value={data.standorteNotiz}
                  maxLength={2000}
                  onChange={(event) => set('standorteNotiz', event.target.value)}
                  placeholder="Ihre Angaben zu den Standorten"
                />
              )}
            </Field>
          )}
        </div>
      )}

      {/* 7 Vorhandene Technik */}
      {schritt === 'integration' && (
        <div className="space-y-8">
          <Auswahl
            frage="Was ist am Objekt schon vorhanden?"
            hinweis="Mehrfachauswahl möglich."
            name="vorhandeneTechnik"
            choices={VORHANDEN}
            gewaehlt={data.vorhandeneTechnik ?? []}
            onSelect={(value) => toggle('vorhandeneTechnik', value)}
            multiple
            spalten
          />

          <Field
            label="Bekannte Hersteller und Produkte"
            hint="Freiwillig. Zum Beispiel Produkte von BKS oder die Bezeichnung auf Zylindern, Beschlägen, Lesern oder Karten."
          >
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                value={data.bekannteProdukte ?? ''}
                maxLength={500}
                onChange={(event) => set('bekannteProdukte', event.target.value)}
              />
            )}
          </Field>

          <Auswahl
            frage="Soll vorhandene Mechanik eingebunden werden?"
            name="integration"
            choices={INTEGRATION}
            gewaehlt={data.integration}
            onSelect={(value) => (value === 'nein' ? flow.update({ integration: value, integrationNotiz: '' }) : set('integration', value))}
          />

          {data.integration !== 'nein' && (
            <Field
              label="Was ist mechanisch vorhanden?"
              hint="Freiwillig. Zum Beispiel: bestehende Schließanlage, Anzahl der Schlüssel, Sicherungskarte vorhanden."
            >
              {({ id, describedBy }) => (
                <TextArea
                  id={id}
                  aria-describedby={describedBy}
                  value={data.integrationNotiz}
                  maxLength={2000}
                  onChange={(event) => set('integrationNotiz', event.target.value)}
                  placeholder="Ihre Angaben zum Bestand"
                />
              )}
            </Field>
          )}

          <p className="text-small text-foreground-subtle">
            Wie Sie mechanische und elektronische Türen sinnvoll aufteilen, erklären wir im{' '}
            <Link
              href="/ratgeber/mechanisch-oder-elektronisch"
              className="font-semibold text-accent hover:underline"
            >
              Ratgeber zur Entscheidung
            </Link>
            .
          </p>
        </div>
      )}

      {/* 8 Besondere Türen, mit Fotos */}
      {schritt === 'tueren' && (
        <div className="space-y-8">
          <Auswahl
            frage="Welche besonderen Türen gibt es?"
            hinweis="Mehrfachauswahl möglich."
            name="besondereTueren"
            choices={BESONDERE_TUEREN}
            gewaehlt={data.besondereTueren ?? []}
            onSelect={(value) => toggle('besondereTueren', value)}
            multiple
            spalten
          />

          <Field
            label="Hinweise zu diesen Türen"
            hint="Freiwillig. Zum Beispiel: Tor mit Funkantrieb, Notausgang mit Panikstange, Serverraum nur für zwei Personen."
          >
            {({ id, describedBy }) => (
              <TextArea
                id={id}
                aria-describedby={describedBy}
                value={data.tuerenNotiz ?? ''}
                maxLength={2000}
                onChange={(event) => set('tuerenNotiz', event.target.value)}
                placeholder="Ihre Hinweise"
              />
            )}
          </Field>

          <PhotoUpload
            category="objektfoto"
            id="zutritt-fotos"
            label="Fotos von Türen und Bestand"
            description={`Die Türen, die elektronisch werden sollen, und vorhandene Schlösser, Zylinder oder Leser. Freiwillig. Wir bewahren Fotos ${retention.objectPhotos} Tage auf.`}
            example={{
              motif: 'Beispielfoto: ganze Tür mit Schloss und Beschlag, gut ausgeleuchtet',
              ratio: '4/3',
            }}
            files={fotos}
            onChange={setFotos}
            multiple
            maxFiles={6}
          />
        </div>
      )}

      {/* 9 Projektablauf und Service */}
      {schritt === 'service' && (
        <div className="space-y-8">
          <Auswahl
            frage="Wie weit ist Ihre Planung?"
            name="planungsstand"
            choices={PLANUNGSSTAND}
            gewaehlt={data.planungsstand ?? ''}
            onSelect={(value) => set('planungsstand', value)}
            spalten
          />

          <Auswahl
            frage="Wann soll die Anlage fertig sein?"
            hinweis="Ihre Wunschvorstellung. Den machbaren Zeitplan stimmen wir danach mit Ihnen ab."
            name="wunschzeitraum"
            choices={WUNSCHZEITRAUM}
            gewaehlt={data.wunschzeitraum ?? ''}
            onSelect={(value) => set('wunschzeitraum', value)}
            spalten
          />

          <Field
            label="Gewünschter Termin"
            hint="Freiwillig, falls schon bekannt. Zum Beispiel: Eröffnung am 1. April, Umbau ab Juni."
          >
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                value={data.wunschtermin ?? ''}
                maxLength={200}
                onChange={(event) => set('wunschtermin', event.target.value)}
              />
            )}
          </Field>

          <Auswahl
            frage="Welchen Service und welche Montage brauchen Sie?"
            hinweis="Mehrfachauswahl möglich."
            name="service"
            choices={SERVICE}
            gewaehlt={data.service}
            onSelect={(value) => toggle('service', value)}
            multiple
          />

          <Field
            label="Wünsche zur Terminlage oder zum Ablauf"
            hint="Freiwillig. Zum Beispiel: Montage außerhalb Ihrer Geschäftszeiten, Ansprechperson vor Ort."
          >
            {({ id, describedBy }) => (
              <TextArea
                id={id}
                aria-describedby={describedBy}
                value={data.serviceNotiz}
                maxLength={2000}
                onChange={(event) => set('serviceNotiz', event.target.value)}
                placeholder="Ihre Ergänzung"
              />
            )}
          </Field>
        </div>
      )}

      {/* 10 Unterlagen (FA-27-10): freiwillig, „Weiter“ geht auch ohne Datei */}
      {schritt === 'unterlagen' && (
        <div className="space-y-8">
          <PhotoUpload
            category="grundriss"
            id="zutritt-grundriss"
            label="Grundriss oder Lageplan"
            description={`Als Foto oder PDF, gern mit eingezeichneten Türen. Wir bewahren Grundrisse ${retention.floorPlans} Tage auf.`}
            example={{
              motif: 'Beispiel: Grundriss einer Etage mit eingezeichneten Türen, gut lesbar abfotografiert',
              ratio: '4/3',
            }}
            files={grundrisse}
            onChange={setGrundrisse}
            multiple
            maxFiles={4}
            allowDocuments
          />

          <PhotoUpload
            category="dokument"
            id="zutritt-unterlagen"
            label="Weitere Unterlagen"
            description="Zum Beispiel Türliste, Ausschreibung, Leistungsverzeichnis oder vorhandene Pläne, als Foto oder PDF."
            example={{
              motif: 'Beispiel: Türliste als Tabelle mit Raum, Tür und gewünschter Ausstattung',
              ratio: '4/3',
            }}
            files={dokumente}
            onChange={setDokumente}
            multiple
            maxFiles={6}
            allowDocuments
          />

          <p className="text-small text-foreground-muted">
            Fotos der Türen laden Sie im Schritt „Türen“ hoch ({fotos.length === 1 ? '1 Foto' : `${fotos.length} Fotos`} gewählt).
          </p>

          <Alert tone="info" title="Hochladen ist freiwillig">
            Ohne Unterlagen geht es auch weiter. Wir klären die offenen Punkte dann telefonisch oder
            bei einem Termin vor Ort.
          </Alert>
          <HilfeBlock hilfe={hilfe} stelle="unterlagen" titel="Unsicher, was Sie hochladen sollen?" spaeter mitDateien />
        </div>
      )}

      {/* 11 Zusammenfassung und Kontakt */}
      {schritt === 'zusammenfassung' && (
        <div className="space-y-8">
          <section className="border-t border-border pt-6">
            <h3 className="text-title-sm font-semibold text-foreground">Ihre Angaben</h3>
            <p className="mt-1 text-small text-foreground-muted">
              Über die Schrittleiste oben kommen Sie zu jedem Punkt zurück.
            </p>
            <SummaryList sections={answerSummary} variante="schriftfeld" leer="Keine Angabe" className="mt-4" />
          </section>

          <section className="border-t border-border pt-6">
            <h3 className="text-title-sm font-semibold text-foreground">Wie erreichen wir Sie?</h3>
            <p className="mt-1 text-small text-foreground-muted">
              Für ein Angebot brauchen wir Ihre vollständige Anschrift.
            </p>

            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="Anrede">
                {({ id, describedBy }) => (
                  <Select
                    id={id}
                    aria-describedby={describedBy}
                    value={data.anrede}
                    onChange={(event) => set('anrede', event.target.value)}
                  >
                    <option value="">Keine Angabe</option>
                    <option value="Frau">Frau</option>
                    <option value="Herr">Herr</option>
                  </Select>
                )}
              </Field>

              <Field label="Firma" hint="Nur bei gewerblichen Vorhaben nötig.">
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    autoComplete="organization"
                    value={data.firma}
                    onChange={(event) => set('firma', event.target.value)}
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
                    value={data.vorname}
                    onChange={(event) => set('vorname', event.target.value)}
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
                    value={data.nachname}
                    onChange={(event) => set('nachname', event.target.value)}
                  />
                )}
              </Field>

              <Field
                label="E-Mail-Adresse"
                required
                error={
                  data.email.trim() !== '' && !isEmail(data.email)
                    ? 'Bitte prüfen Sie die E-Mail-Adresse.'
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
                    value={data.email}
                    onChange={(event) => set('email', event.target.value)}
                  />
                )}
              </Field>

              <Field label="Telefon" required hint="Für Rückfragen zur Türsituation.">
                {({ id, describedBy, invalid }) => (
                  <TextInput
                    id={id}
                    type="tel"
                    inputMode="tel"
                    aria-describedby={describedBy}
                    invalid={invalid}
                    autoComplete="tel"
                    value={data.telefon}
                    onChange={(event) => set('telefon', event.target.value)}
                  />
                )}
              </Field>

              <Field label="Straße und Hausnummer" required className="sm:col-span-2">
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    autoComplete="street-address"
                    value={data.strasse ?? ''}
                    onChange={(event) => set('strasse', event.target.value)}
                  />
                )}
              </Field>

              <Field label="Postleitzahl" required>
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    inputMode="numeric"
                    aria-describedby={describedBy}
                    autoComplete="postal-code"
                    value={data.plz}
                    onChange={(event) => set('plz', event.target.value)}
                  />
                )}
              </Field>

              <Field label="Ort" required>
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    autoComplete="address-level2"
                    value={data.ort}
                    onChange={(event) => set('ort', event.target.value)}
                  />
                )}
              </Field>

              <Field
                label="Anschrift des Objekts"
                hint="Freiwillig, nur wenn das Objekt woanders liegt als Ihre Anschrift."
                className="sm:col-span-2"
              >
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    autoComplete="off"
                    value={data.objektAdresse ?? ''}
                    maxLength={300}
                    onChange={(event) => set('objektAdresse', event.target.value)}
                  />
                )}
              </Field>
            </div>

            <Field
              label="Nachricht"
              hint="Freiwillig. Alles, was für die Einschätzung wichtig ist."
              className="mt-5"
            >
              {({ id, describedBy }) => (
                <TextArea
                  id={id}
                  aria-describedby={describedBy}
                  value={data.nachricht}
                  maxLength={4000}
                  onChange={(event) => set('nachricht', event.target.value)}
                  placeholder="Ihre Nachricht"
                />
              )}
            </Field>
          </section>

          <Alert tone="legal" title="Zu Ihren Angaben">
            <p>
              Ihre Angaben verwenden wir, um Ihr Vorhaben zu prüfen und Ihnen ein Angebot zu
              erstellen. Einzelheiten zur Verarbeitung stehen in der{' '}
              <Link
                href="/rechtliches/datenschutz"
                className="font-semibold text-accent hover:underline"
              >
                Datenschutzerklärung
              </Link>
              .
            </p>
          </Alert>
        </div>
      )}
    </FlowShell>
  );
}
