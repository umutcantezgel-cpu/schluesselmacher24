'use client';

import { Suspense, useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import { FahrzeugWaehler } from '@/components/fahrzeug-auswahl/fahrzeug-waehler';
import { FlowShell } from '@/components/flow/flow-shell';
import { TextArea, TextInput } from '@/components/forms/controls';
import { Field } from '@/components/forms/field';
import { AbsendeFehler, HilfeBlock, OffenerSchritt } from '@/components/forms/hilfe';
import type { HilfeKontakt } from '@/components/forms/hilfe-daten';
import { useFormularSchutz } from '@/components/forms/formular-schutz';
import { OptionCard } from '@/components/forms/option-card';
import { PhotoUpload, alsUpload, uploadErgebnisVon, uploadsAbwarten, type PickedFile } from '@/components/forms/photo-upload';
import {
  HINWEIS_UPLOAD_GESCHEITERT,
  aktuelleFelder,
  aktuellerStand,
  hatNutzbareDatei,
  mitUploadHinweis,
  uploadGescheitert,
} from '@/components/forms/upload-stand';
import { SummaryList } from '@/components/layout/summary-list';
import { AnfrageHinweis } from '@/components/recht/anfrage-hinweis';
import { Alert } from '@/components/ui/alert';
import { WegBestaetigung } from '@/components/weg/bestaetigung';
import { submitRecord, type SubmitResult } from '@/lib/actions/records';
import { reiheAusAdresse, type FahrzeugAngabe } from '@/lib/fahrzeuge/angabe';
import { clearFlow, useFlow, type FlowStep } from '@/lib/flow/use-flow';
import type { ImageSlot } from '@/lib/types';
import { naechsteSchritte } from '@/lib/wege/naechste-schritte';
import {
  LEERE_SCHLUESSELFOTOS,
  SchluesselFotoFelder,
  schluesselfotosAlsUploads,
  schluesselfotosVollstaendig,
  type SchluesselFotos,
} from '@/components/autoschluessel/schluessel-fotos';

import {
  BESCHREIBUNG_MIN,
  INITIAL,
  MAX_MARKE,
  MAX_MODELL,
  TASTEN_OPTIONEN,
  gehaeuseAngabe,
  gehaeuseDatenAus,
  gehaeuseZusammenfassung,
  kontaktAus,
  mitVorbelegung,
  payloadAus,
  schrittGueltig,
  type GehaeuseDaten,
  type GehaeuseSchritt,
} from './kern';
import { LEISTUNG_OPTIONEN, LEISTUNG_PARAMETER, istLeistungWunsch, leistungAusAdresse, type GehaeuseLeistungKennung } from './leistung';

const FLOW_ID = 'autoschluessel-gehaeuse-anfrage';

const STEPS: FlowStep[] = [
  { id: 'fahrzeug', title: 'Ihr Wunsch und Ihr Fahrzeug', hint: 'Wählen Sie zuerst, was wir für Sie tun sollen. Ihr Fahrzeug finden Sie über die Suche oder die Liste, oder Sie tragen Marke und Modell selbst ein, so wie sie im Fahrzeugschein stehen.', short: 'Fahrzeug' },
  { id: 'tasten', title: 'Wie viele Tasten hat der Schlüssel?', hint: 'Die Anzahl hilft uns bei der Prüfung. Wenn Sie es nicht wissen, wählen Sie „Weiß ich nicht“.', short: 'Tasten' },
  { id: 'unterlagen', title: 'Fotos von Schlüssel und Fahrzeugschein', hint: 'Wir brauchen drei Fotos Ihres Schlüssels und den Fahrzeugschein. Den Fahrzeugschein können Sie auch als PDF hochladen.', short: 'Fotos' },
  { id: 'kontakt', title: 'Kontakt', hint: 'Hierhin schicken wir Ihre Rückmeldung.', short: 'Kontakt' },
  { id: 'absenden', title: 'Angaben prüfen und Anfrage absenden', hint: 'Nach dem Absenden erhalten Sie eine Bestätigung mit Ihrer Nummer.', short: 'Absenden' },
];

const EXAMPLE_SCHEIN: ImageSlot = {
  motif: 'Beispielfoto: Fahrzeugschein flach aufgelegt, alle vier Ecken im Bild',
  ratio: '3/2',
  note: 'Scharf und ohne Spiegelung. Die Angaben müssen lesbar sein.',
};

/** Hinweis, wenn beim Absenden die gewünschte Leistung fehlt (alter Zwischenstand, FA-SHOP-02C). */
const LEISTUNG_OFFEN = 'Bitte wählen Sie, was wir für Sie tun sollen.';

const SCHRITTE = naechsteSchritte({
  kind: 'anfrage',
  area: 'autoschluessel',
  process: 'gefuehrte-anfrage',
  payload: { quelle: 'gehaeuse' },
});

/** Name des Suchparameters mit der Kennung einer Reihe im Fahrzeugkatalog (FZ-30, A-119). */
export const REIHE_PARAMETER = 'reihe';

/**
 * Rahmen mit Vorbelegung aus der Adresse (FA-SHOP-02C): `?leistung=gehaeusetausch|reparatur|umbau` wählt die
 * Leistung vor, `?reihe=<Kennung>` das Fahrzeug (FZ-30, A-119). Gelesen wird mit `useSearchParams` unter einer
 * Suspense-Grenze, damit die Seite statisch bleibt; beim Vorrendern steht dasselbe Formular ohne Vorbelegung im
 * HTML (Rückfall), im Browser übernimmt das Formular mit den Werten aus der Adresse. Ein unbekannter Wert wird
 * übergangen; die Reihe prüft der Fahrzeugwähler erst nach dem Laden des Katalogs.
 */
export function AnfrageFormular({ hilfe }: { hilfe?: HilfeKontakt }) {
  return (
    <Suspense fallback={<GehaeuseFormular hilfe={hilfe} vorbelegung="" reihe="" />}>
      <FormularMitAdresse hilfe={hilfe} />
    </Suspense>
  );
}

function FormularMitAdresse({ hilfe }: { hilfe?: HilfeKontakt }) {
  const vorbelegung = leistungAusAdresse(useSearchParams().get(LEISTUNG_PARAMETER));
  const reihe = reiheAusAdresse(useSearchParams().get(REIHE_PARAMETER));
  return <GehaeuseFormular hilfe={hilfe} vorbelegung={vorbelegung} reihe={reihe} />;
}

/**
 * Autoschlüssel-Gehäuse-Anfrage (G-20, E6-BAUMEISTER-02): fünf Schritte. Fahrzeugschein, die drei Schlüsselfotos
 * und eine kurze Beschreibung sind Pflicht (R13, FA-KERN-02); der Server prüft sie nach der Pflichtregel und
 * die Tastenzahl noch einmal. Die Zusammenfassung baut hier dieselbe Funktion wie die Vorschau.
 */
function GehaeuseFormular({ hilfe, vorbelegung, reihe }: { hilfe?: HilfeKontakt; vorbelegung: GehaeuseLeistungKennung | ''; reihe: string }) {
  const [fotos, setFotos] = useState<SchluesselFotos>(LEERE_SCHLUESSELFOTOS);
  const [fotoSchein, setFotoSchein] = useState<PickedFile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const schutz = useFormularSchutz();

  const flow = useFlow<GehaeuseDaten>({
    id: FLOW_ID,
    steps: STEPS,
    initial: INITIAL,
    version: 1,
    // Die Vorbelegung aus der Adresse zählt wie eine Antwort, bis der Kunde selbst wählt (FA-SHOP-02C).
    validate: (daten, stepId) => schrittGueltig(mitVorbelegung(daten, vorbelegung), stepId as GehaeuseSchritt),
  });

  const data = useMemo(() => mitVorbelegung(flow.data, vorbelegung), [flow.data, vorbelegung]);

  // Fotos zählen nicht zum gespeicherten Zustand, deshalb wird die Weiter-Sperre hier ergänzt, auch
  // beim Absenden: Nach einem Neuladen fehlen sie (FA-KERN-02). Ein gescheiterter Upload zählt nicht (FA-QA-01-UPLOAD).
  const unterlagenFehlen = !hatNutzbareDatei(fotoSchein) || !schluesselfotosVollstaendig(fotos);
  const uploadFehlgeschlagen = uploadGescheitert(fotoSchein, ...Object.values(fotos));
  const fotosFehlen = (flow.step?.id === 'unterlagen' || flow.step?.id === 'absenden') && unterlagenFehlen;
  const shellFlow = { ...flow, canContinue: flow.canContinue && !fotosFehlen };
  // Ein Zwischenstand von vor FA-SHOP-02C kann hinter dem ersten Schritt fortsetzen, ohne die Frage gesehen zu haben.
  const leistungFehlt = !istLeistungWunsch(data.leistung);
  const dateienGewaehlt = fotoSchein.length > 0 || Object.values(fotos).some((liste) => liste.length > 0);

  const summary = useMemo(() => gehaeuseZusammenfassung(data), [data]);

  /* Fahrzeugwähler (A-119): füllt Marke und Modell; eigene Änderungen dort lösen die gewählte Reihe. */
  const { update } = flow;
  const angabe = useMemo(() => gehaeuseAngabe(data), [data]);
  const angabeAendern = useCallback((neu: FahrzeugAngabe) => update(gehaeuseDatenAus(neu)), [update]);
  const freiesFeld = (feld: 'marke' | 'modell', text: string) =>
    flow.update({ ...(feld === 'marke' ? { marke: text } : { modell: text }), fahrzeugreihe: '', generation: '' });

  async function absenden() {
    setSubmitting(true);
    setFehler(null);
    // Laufende Uploads abschließen, damit ihre Kennungen mitgehen.
    await uploadsAbwarten();
    // Scheiterte währenddessen ein Pflicht-Upload, nicht absenden: Der Schritt zeigt den Hinweis (FA-QA-01-UPLOAD).
    if (!hatNutzbareDatei(aktuellerStand(fotoSchein, uploadErgebnisVon)) || !schluesselfotosVollstaendig(aktuelleFelder(fotos, uploadErgebnisVon))) {
      setSubmitting(false);
      return;
    }

    try {
      const antwort = await submitRecord({
        schutz: await schutz.daten(),
        kind: 'anfrage',
        area: 'autoschluessel',
        process: 'gefuehrte-anfrage',
        contact: kontaktAus(data),
        payload: payloadAus(data),
        summary,
        uploads: [
          ...schluesselfotosAlsUploads(fotos),
          ...fotoSchein.map((file) => alsUpload(file, 'fahrzeugschein', 'fahrzeugschein')),
        ],
      });
      schutz.antwortBeachten(antwort);

      if (antwort.ok) {
        setResult(antwort);
        clearFlow(FLOW_ID);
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
        titel="Ihre Gehäuse-Anfrage ist bei uns"
        text="Wir prüfen Fahrzeug, Schlüssel und Fahrzeugschein und melden uns mit Preis und Ablauf."
        reference={result.reference ?? ''}
        notices={result.notices}
        schritte={SCHRITTE}
        summary={summary}
        zurueck={{ href: '/autoschluessel/gehaeuse', label: 'Zurück zum Gehäuse' }}
      />
    );
  }

  /* ---------- Ablauf ----------------------------------------------------- */

  const blockedHints: Record<string, string> = {
    // Ohne Längenangaben: Die Felder begrenzen selbst und nennen ihre Grenze; vier Zeilen Hinweis drängten am Telefon (A-177).
    fahrzeug: 'Bitte wählen Sie, was wir für Sie tun sollen, und tragen Sie Marke, Modell und ein Baujahr mit vier Ziffern ein.',
    tasten: 'Bitte wählen Sie, wie viele Tasten der Schlüssel hat.',
    unterlagen: mitUploadHinweis(
      'Bitte fügen Sie Vorderseite, Rückseite und Spitze Ihres Schlüssels und ein Foto oder PDF Ihres Fahrzeugscheins hinzu.',
      uploadFehlgeschlagen,
    ),
    kontakt: `Bitte beschreiben Sie Ihr Anliegen kurz (mindestens ${BESCHREIBUNG_MIN} Zeichen) und füllen Sie Vorname, Nachname, E-Mail und Telefon aus. Die Postleitzahl hat fünf Ziffern, wenn Sie sie angeben.`,
    absenden: `Es fehlen Fotos oder der Fahrzeugschein. ${uploadFehlgeschlagen ? HINWEIS_UPLOAD_GESCHEITERT : 'Das passiert, wenn die Seite neu geladen wurde.'} Bitte gehen Sie zum Schritt Fotos zurück.`,
  };

  return (
    <FlowShell
      schutz={schutz}
      abschlussHinweis={<AnfrageHinweis />}
      flow={shellFlow}
      title="Autoschlüssel-Gehäuse: Anfrage"
      submitLabel="Anfrage absenden"
      onSubmit={absenden}
      submitting={submitting}
      blockedHint={flow.step?.id === 'absenden' && leistungFehlt ? LEISTUNG_OFFEN : blockedHints[flow.step?.id ?? '']}
      ungesichert={dateienGewaehlt}
      mitDateien
    >
      {fehler && <AbsendeFehler fehler={fehler} hilfe={hilfe} />}

      {flow.step?.id === 'fahrzeug' && (
        <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
          {/* Gewünschte Leistung (FA-SHOP-02C): Pflicht, mit „Weiß ich noch nicht“ als ehrlichem Ausweg. */}
          <fieldset className="space-y-3 sm:col-span-2">
            <legend className="text-body font-semibold text-foreground">Was sollen wir für Sie tun?</legend>
            {LEISTUNG_OPTIONEN.map((option) => (
              <OptionCard
                key={option.wert}
                name="leistung"
                value={option.wert}
                checked={data.leistung === option.wert}
                onSelect={() => flow.set('leistung', option.wert)}
                title={option.titel}
                description={option.satz}
              />
            ))}
          </fieldset>
          {/* Fahrzeug aus Suche oder Liste (A-119); die freien Felder bleiben Pflicht und änderbar. */}
          <FahrzeugWaehler
            className="sm:col-span-2"
            klasse="pkw"
            wert={angabe}
            onAenderung={angabeAendern}
            mitMotorisierung={false}
            vorbelegungReihe={reihe || undefined}
            freiHinweis="Nicht in der Liste? Tragen Sie Marke und Modell unten selbst ein."
          >
            <div className="sm:col-span-2">
              <Field label="Marke" required hint={`Höchstens ${MAX_MARKE} Zeichen.`}>
                {({ id, describedBy, invalid }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    invalid={invalid}
                    autoComplete="off"
                    maxLength={MAX_MARKE}
                    value={data.marke}
                    onChange={(e) => freiesFeld('marke', e.target.value)}
                  />
                )}
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Modell" required hint={`Höchstens ${MAX_MODELL} Zeichen.`}>
                {({ id, describedBy, invalid }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    invalid={invalid}
                    autoComplete="off"
                    maxLength={MAX_MODELL}
                    value={data.modell}
                    onChange={(e) => freiesFeld('modell', e.target.value)}
                  />
                )}
              </Field>
            </div>
            <Field label="Baujahr" required hint="Vier Ziffern, zum Beispiel 2019.">
              {({ id, describedBy, invalid }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  value={data.baujahr}
                  onChange={(e) => flow.set('baujahr', e.target.value)}
                />
              )}
            </Field>
          </FahrzeugWaehler>
          <div className="sm:col-span-2">
            <HilfeBlock hilfe={hilfe} stelle="fahrzeug" satz="Marke und Modell stehen im Fahrzeugschein. Als Baujahr reicht das Jahr der Erstzulassung (Feld B). Wir helfen Ihnen beim Suchen." />
          </div>
        </div>
      )}

      {flow.step?.id === 'tasten' && (
        <fieldset className="max-w-3xl space-y-3">
          <legend className="text-body font-semibold text-foreground">Wie viele Tasten hat der Schlüssel?</legend>
          <p className="text-small leading-relaxed text-foreground-muted">
            Die Anzahl der Tasten hilft uns bei der Prüfung. Wenn Sie es nicht wissen, wählen Sie „Weiß ich nicht“; wir klären
            es anhand Ihrer Fotos.
          </p>
          {TASTEN_OPTIONEN.map((option) => (
            <OptionCard
              key={option.wert}
              name="tasten"
              value={option.wert}
              checked={data.tasten === option.wert}
              onSelect={() => flow.set('tasten', option.wert)}
              title={option.titel}
              description={option.satz}
            />
          ))}
        </fieldset>
      )}

      {flow.step?.id === 'unterlagen' && (
        <div className="max-w-3xl space-y-8">
          <p className="text-small leading-relaxed text-foreground-muted">
            Fotografieren Sie den Schlüssel so, wie er jetzt ist, gern auch das gebrochene Teil.
          </p>
          <SchluesselFotoFelder fotos={fotos} onChange={(platz, dateien) => setFotos((alt) => ({ ...alt, [platz]: dateien }))} idVorsilbe="gehaeuse" />
          <PhotoUpload
            category="fahrzeugschein"
            steckplatz="fahrzeugschein"
            id="foto-fahrzeugschein"
            label="Fahrzeugschein (Zulassungsbescheinigung Teil I)"
            description="Als Foto oder als PDF. Bitte vollständig und lesbar, alle vier Ecken im Bild."
            example={EXAMPLE_SCHEIN}
            files={fotoSchein}
            onChange={setFotoSchein}
            required
            allowDocuments
            multiple
            maxFiles={2}
          />
          <p className="text-small leading-relaxed text-foreground-subtle">
            Fotos werden nicht im Browser zwischengespeichert. Nach einem Neuladen der Seite wählen Sie sie bitte erneut aus.
          </p>
          <HilfeBlock hilfe={hilfe} stelle="unterlagen" titel="Unsicher, was Sie hochladen sollen?" satz="Die Unterlagen schützen Sie vor Missbrauch: Wir fertigen Schlüssel nur für Berechtigte." spaeter mitDateien />
        </div>
      )}

      {flow.step?.id === 'kontakt' && (
        <div className="max-w-3xl space-y-5">
          <Field
            label="Kurze Beschreibung Ihres Anliegens"
            required
            hint={`Ein Satz genügt, zum Beispiel: Gehäuse gebrochen, die Elektronik funktioniert noch. Mindestens ${BESCHREIBUNG_MIN} Zeichen.`}
          >
            {({ id, describedBy, invalid }) => (
              <TextArea id={id} aria-describedby={describedBy} invalid={invalid} rows={3} value={data.beschreibung} onChange={(e) => flow.set('beschreibung', e.target.value)} />
            )}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Anrede (freiwillig)">
                {({ id, describedBy }) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    autoComplete="honorific-prefix"
                    value={data.anrede}
                    onChange={(e) => flow.set('anrede', e.target.value)}
                  />
                )}
              </Field>
            </div>
            <Field label="Vorname" required>
              {({ id, describedBy, invalid }) => (
                <TextInput id={id} aria-describedby={describedBy} invalid={invalid} autoComplete="given-name" value={data.vorname} onChange={(e) => flow.set('vorname', e.target.value)} />
              )}
            </Field>
            <Field label="Nachname" required>
              {({ id, describedBy, invalid }) => (
                <TextInput id={id} aria-describedby={describedBy} invalid={invalid} autoComplete="family-name" value={data.nachname} onChange={(e) => flow.set('nachname', e.target.value)} />
              )}
            </Field>
            <Field label="E-Mail" required hint="Hierhin schicken wir die Rückmeldung zu Ihrer Anfrage.">
              {({ id, describedBy, invalid }) => (
                <TextInput id={id} type="email" inputMode="email" aria-describedby={describedBy} invalid={invalid} autoComplete="email" value={data.email} onChange={(e) => flow.set('email', e.target.value)} />
              )}
            </Field>
            <Field label="Telefon" required>
              {({ id, describedBy, invalid }) => (
                <TextInput id={id} type="tel" inputMode="tel" aria-describedby={describedBy} invalid={invalid} autoComplete="tel" value={data.telefon} onChange={(e) => flow.set('telefon', e.target.value)} />
              )}
            </Field>
          </div>
          <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-6">
            <div className="sm:col-span-2">
              <Field label="Postleitzahl (freiwillig)" hint="Fünf Ziffern.">
                {({ id, describedBy, invalid }) => (
                  <TextInput id={id} inputMode="numeric" maxLength={5} aria-describedby={describedBy} invalid={invalid} autoComplete="postal-code" value={data.plz} onChange={(e) => flow.set('plz', e.target.value)} />
                )}
              </Field>
            </div>
            <div className="sm:col-span-4">
              <Field label="Ort (freiwillig)">
                {({ id, describedBy }) => (
                  <TextInput id={id} aria-describedby={describedBy} autoComplete="address-level2" value={data.ort} onChange={(e) => flow.set('ort', e.target.value)} />
                )}
              </Field>
            </div>
          </div>
        </div>
      )}

      {flow.step?.id === 'absenden' && (
        <div className="max-w-3xl space-y-6">
          {leistungFehlt && (
            <OffenerSchritt text={LEISTUNG_OFFEN} schritt="Fahrzeug" onGehe={() => flow.goTo('fahrzeug')} />
          )}
          {unterlagenFehlen && (
            <OffenerSchritt text={blockedHints.absenden} schritt="Fotos" onGehe={() => flow.goTo('unterlagen')} />
          )}
          <Alert tone="legal" title="Noch kein Vertrag">
            Mit dem Absenden stellen Sie eine Anfrage. Preis und Ablauf nennen wir Ihnen nach der Prüfung.
          </Alert>
          <SummaryList sections={summary} variante="schriftfeld" />
        </div>
      )}
    </FlowShell>
  );
}
