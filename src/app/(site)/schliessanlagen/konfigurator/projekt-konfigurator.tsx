'use client';

import { useMemo, useState } from 'react';

import { clearFlow, useFlow } from '@/lib/flow/use-flow';
import { submitRecord } from '@/lib/actions/records';
import type { InfoHint, UploadRef } from '@/lib/types';
import { aktionMelden } from '@/lib/statistik';
import { FlowShell } from '@/components/flow/flow-shell';
import { useFormularSchutz } from '@/components/forms/formular-schutz';
import { AnfrageHinweis } from '@/components/recht/anfrage-hinweis';
import { AufmassHinweis } from '@/components/forms/aufmass-hinweis';
import { AbsendeFehler, HilfeBlock, TelefonZumMass } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { alsUpload, uploadsAbwarten, type PickedFile } from '@/components/forms/photo-upload';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { Bildstellenfotos } from '@/components/ui/bildstelle';
import { WegBestaetigung } from '@/components/weg/bestaetigung';
import { SCHRITTE_SCHLIESSANLAGE } from '@/lib/wege/naechste-schritte-listen';
import {
  INITIAL,
  OBJEKTART_LABELS,
  SCHLIESSANLAGE_QUELLE,
  type DoorTypeOption,
  type Lieferprofil,
  type Objektart,
  type ProjectData,
} from '@/lib/projektanfrage/schliessanlage-daten';
import { fotoHilft } from '@/lib/projektanfrage/schliessanlage-abus';
import { buildPayloadBase, gesperrtHinweis, recommend, validateStep } from '@/lib/projektanfrage/schliessanlage-regeln';
import { buildSummary } from '@/lib/projektanfrage/schliessanlage-zusammenfassung';

import { SchrittAbschluss } from './schritte/abschluss';
import { SchrittBerechtigungen } from './schritte/berechtigungen';
import { SchrittBestand, SchrittErweiterung } from './schritte/bestand-erweiterung';
import { SchrittKundentyp, SchrittObjekt } from './schritte/kundentyp-objekt';
import { STEPS } from './schritte/liste';
import { SchrittTueren } from './schritte/tueren';
import { SchrittService, SchrittUnterlagen, type Anfahrt } from './schritte/unterlagen-service';

/* ==========================================================================
   Projektkonfigurator Schließanlage (B28-OBJEKT-01, REQ-43): Rahmen mit Ablauf, Dateien und Absenden; die Felder
   stehen je Schritt in `schritte/`. Datenmodell, Prüfung und Zusammenfassung liegen in `src/lib/projektanfrage/`:
   Dieselben Regeln prüft der Server beim Absenden, und er baut die Zusammenfassung selbst.
   ========================================================================== */

export interface ProjektKonfiguratorProps {
  doorTypes: DoorTypeOption[];
  measuringInfo: InfoHint;
  /** Telefon und Erreichbarkeit aus den Einstellungen, für die Hilfe an kritischen Stellen (FA-QA-02). */
  hilfe?: HilfeKontakt;
  /** Eigene Fotos der vier Infokästen mit Zeichnung (Global „Bildstellen“, FA-INHALT-04); ohne Foto das Fach-Icon. */
  bildstellen?: Bildstellenfotos;
  /** Objektart aus dem Link (`?objekt=`, Branchenseiten M4); ein gespeicherter Zwischenstand liegt darüber. */
  vorbelegung?: { objektart?: Objektart };
  /** Anschrift und Kartenlink zur Hauptstelle (REQ-45); fehlt bei Platzhalterdaten. */
  anfahrt?: Anfahrt;
  /** Werks- oder Eigenprofil aus den Einstellungen, vom Server (REQ-42); ohne Angabe Werksprofil. */
  lieferprofil?: Lieferprofil;
}

const FLOW_ID = 'schliessanlagen-projekt';

/** „Weiter“ in den Listenschritten sagt, dass die Liste fertig ist (REQ-43g). */
const WEITER = {
  // Am Telefon kurz, damit der Knopf neben „Zurück“ in eine Zeile passt.
  tueren: (
    <span>
      Fertig, weiter<span className="max-sm:sr-only"> zu den Schlüsseln</span>
    </span>
  ),
  berechtigungen: 'Fertig, weiter',
};

export function ProjektKonfigurator({ doorTypes, measuringInfo, hilfe, bildstellen, vorbelegung, anfahrt, lieferprofil }: ProjektKonfiguratorProps) {
  const schutz = useFormularSchutz();

  // Objektart aus dem Link als Startwert, wie im Zutrittskonfigurator (B28-OBJEKT-02).
  const objektVorgabe = vorbelegung?.objektart ?? '';
  const initial = useMemo<ProjectData>(() => (objektVorgabe ? { ...INITIAL, objektart: objektVorgabe } : INITIAL), [objektVorgabe]);
  const [vorgabeErledigt, setVorgabeErledigt] = useState(false);

  // Version 2: neun Schritte und neue Felder (REQ-43). Zwischenstände der alten Fassung verfallen.
  const flow = useFlow<ProjectData>({ id: FLOW_ID, steps: STEPS, initial, version: 2, validate: validateStep });

  // Dateien bleiben bewusst außerhalb des Zwischenspeichers: Vorschauen aus
  // dem Browser lassen sich nach einem Neuladen nicht wiederherstellen.
  const [planFiles, setPlanFiles] = useState<PickedFile[]>([]);
  const [skizzen, setSkizzen] = useState<PickedFile[]>([]);
  const [fotos, setFotos] = useState<PickedFile[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ reference: string; notices: string[] } | null>(null);

  const d = flow.data;
  // Fotos nur zu Schlössern und Sonderformen, bei denen sie helfen (A-202); fällt die Position weg, gehen sie nicht mit.
  const mitFotos = fotoHilft(d.doors);
  const gueltigeFotos = useMemo(() => (mitFotos ? fotos : []), [mitFotos, fotos]);
  const recommendation = useMemo(() => recommend(d), [d]);
  // Dieselbe Zusammenfassung baut der Server beim Absenden aus den geprüften Angaben (B28-OBJEKT-01).
  const summary = useMemo(
    () =>
      buildSummary(
        buildPayloadBase(d),
        doorTypes,
        [
          ...planFiles.map((file) => ({ name: file.name, category: 'dokument' as const })),
          ...skizzen.map((file) => ({ name: file.name, category: 'grundriss' as const })),
          ...gueltigeFotos.map((file) => ({ name: file.name, category: 'objektfoto' as const })),
        ],
        recommendation,
        lieferprofil,
      ),
    [d, doorTypes, planFiles, skizzen, gueltigeFotos, recommendation, lieferprofil],
  );

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    // Laufende Uploads abschließen, damit ihre Kennungen mitgehen.
    await uploadsAbwarten();

    const uploads: Array<Omit<UploadRef, 'id' | 'uploadedAt'>> = [
      ...planFiles.map((file) => alsUpload(file, 'dokument')),
      ...skizzen.map((file) => alsUpload(file, 'grundriss')),
      ...gueltigeFotos.map((file) => alsUpload(file, 'objektfoto')),
    ];

    try {
      const response = await submitRecord({
        schutz: await schutz.daten(),
        kind: 'projekt',
        area: 'schliessanlagen',
        process: 'projektkonfigurator',
        contact: d.contact,
        // Empfehlung, Bauformen und Zusammenfassung bildet der Server selbst (B28-OBJEKT-01).
        payload: { quelle: SCHLIESSANLAGE_QUELLE, ...buildPayloadBase(d) },
        summary,
        uploads,
      });
      schutz.antwortBeachten(response);

      if (response.ok && response.reference) {
        aktionMelden('projektanfrage', 'schliessanlagen');
        clearFlow(FLOW_ID);
        setResult({ reference: response.reference, notices: response.notices });
      } else {
        setError(response.error ?? 'Der Vorgang konnte nicht gespeichert werden.');
      }
    } catch {
      setError('Die Verbindung wurde unterbrochen. Bitte versuchen Sie es noch einmal.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="mx-auto max-w-3xl">
        <WegBestaetigung
          marke="Projekt eingegangen"
          titel="Ihr Projekt ist bei uns eingegangen"
          text="Wir haben Ihre Angaben aufgenommen und melden uns mit Rückfragen oder einem Angebot zu Ihrem Schließplan."
          reference={result.reference}
          notices={result.notices}
          schritte={SCHRITTE_SCHLIESSANLAGE}
          summary={summary}
          zurueck={{ href: '/schliessanlagen', label: 'Zurück zu den Schließanlagen' }}
        />
      </div>
    );
  }

  const stepId = flow.step.id;

  return (
    <FlowShell
      schutz={schutz}
      abschlussHinweis={<AnfrageHinweis />}
      flow={flow}
      title="Projektkonfigurator Schließanlage"
      submitLabel="Projekt absenden"
      weiterLabel={WEITER[stepId as keyof typeof WEITER]}
      onSubmit={handleSubmit}
      submitting={submitting}
      blockedHint={gesperrtHinweis(d, stepId)}
      ungesichert={planFiles.length > 0 || skizzen.length > 0 || gueltigeFotos.length > 0}
      mitDateien
    >
      {error && <AbsendeFehler fehler={error} hilfe={hilfe} titel="Das Absenden hat nicht geklappt" />}

      {/* Geladener Zwischenstand mit anderer Objektart als im Link: fragen, nicht still verwerfen. */}
      {objektVorgabe !== '' && !vorgabeErledigt && flow.restored && d.objektart !== objektVorgabe && (
        <Alert tone="info" title="Andere Objektart aus dem Link" className="mb-6" role="status">
          <p>
            Aus dem Link: {OBJEKTART_LABELS[objektVorgabe]}. Bisher eingetragen:{' '}
            {d.objektart ? OBJEKTART_LABELS[d.objektart] : 'noch nichts'}.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => {
                flow.update({ objektart: objektVorgabe, objektartAnders: '' });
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

      {/* Aufmaß vor Ort (REQ-54): am Anfang, bei den Maßen und vor dem Absenden. */}
      {stepId === 'kundentyp' && (
        <div className="space-y-6">
          <AufmassHinweis position="anfang" />
          <SchrittKundentyp flow={flow} doorTypes={doorTypes} lieferprofil={lieferprofil} />
        </div>
      )}
      {stepId === 'objekt' && <SchrittObjekt flow={flow} bildstellen={bildstellen} />}
      {stepId === 'bestand' && <SchrittBestand flow={flow} bildstellen={bildstellen} />}
      {stepId === 'erweiterung' && <SchrittErweiterung flow={flow} />}
      {stepId === 'tueren' && (
        <div className="grid gap-5">
          <SchrittTueren flow={flow} doorTypes={doorTypes} measuringInfo={measuringInfo} />
          <AufmassHinweis position="mitte" />
          <TelefonZumMass hilfe={hilfe} />
        </div>
      )}
      {stepId === 'berechtigungen' && <SchrittBerechtigungen flow={flow} bildstellen={bildstellen} />}
      {stepId === 'dokumente' && (
        <div className="grid gap-6">
          <SchrittUnterlagen
            planFiles={planFiles}
            onPlanFiles={setPlanFiles}
            skizzen={skizzen}
            onSkizzen={setSkizzen}
            fotos={mitFotos ? fotos : undefined}
            onFotos={setFotos}
          />
          <HilfeBlock hilfe={hilfe} stelle="unterlagen" titel="Unsicher, was Sie hochladen sollen?" spaeter mitDateien />
        </div>
      )}
      {stepId === 'service' && <SchrittService flow={flow} anfahrt={anfahrt} />}
      {stepId === 'abschluss' && (
        <div className="space-y-6">
          <SchrittAbschluss flow={flow} doorTypes={doorTypes} recommendation={recommendation} summary={summary} />
          <AufmassHinweis position="ende" />
        </div>
      )}
    </FlowShell>
  );
}
