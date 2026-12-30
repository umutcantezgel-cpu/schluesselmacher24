'use client';

import {
  INSTALLATION_LABELS,
  LIEFERZEIT_KURZ,
  LIEFERZEIT_LANG,
  TIMEFRAME_LABELS,
} from '@/lib/projektanfrage/schliessanlage-daten';
import { BERATUNGSWEGE, KARTEN_LINK_HINWEIS, KARTEN_LINK_TEXT } from '@/lib/beratung/wege';
import type { InfoHint } from '@/lib/types';
import { Field } from '@/components/forms/field';
import { TextArea } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { PhotoUpload, type PickedFile } from '@/components/forms/photo-upload';
import { Alert } from '@/components/ui/alert';
import { InfoTip } from '@/components/ui/info-tip';

import { Question, type Ablauf } from './bausteine';

const HINT_DOCUMENTS: InfoHint = {
  title: 'Welche Unterlagen helfen',
  body:
    'Grundrisse mit eingezeichneten Türen, vorhandene Türlisten und bestehende Schließpläne. '
    + 'Alles freiwillig, jede Unterlage spart eine Rückfrage.',
};

/** Anschrift der Hauptstelle und Adresse der Kartensuche, vom Server aus den Einstellungen (REQ-45). */
export interface Anfahrt {
  zeilen: string[];
  href: string;
}

/** Schritt 7: alter Schließplan und Skizze (REQ-43j), dazu Fotos zu Schlössern und Sonderformen (A-202). Alles freiwillig. */
export function SchrittUnterlagen({
  planFiles,
  onPlanFiles,
  skizzen,
  onSkizzen,
  fotos,
  onFotos,
}: {
  planFiles: PickedFile[];
  onPlanFiles: (files: PickedFile[]) => void;
  skizzen: PickedFile[];
  onSkizzen: (files: PickedFile[]) => void;
  /** Nur, wenn im Plan ein Schloss oder eine Sonderform steht, bei der ein Foto hilft. */
  fotos?: PickedFile[];
  onFotos: (files: PickedFile[]) => void;
}) {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-small font-semibold text-foreground">Unterlagen zu Ihrem Objekt</p>
        <InfoTip hint={HINT_DOCUMENTS} />
      </div>

      <PhotoUpload
        category="dokument"
        id="projekt-schliessplan"
        label="Alter oder ausgefüllter Schließplan"
        description="Freiwillig. Bei einer vorhandenen Anlage hilft auch die Sicherungskarte, Vorder- und Rückseite."
        example={{ motif: 'Beispielfoto: Sicherungskarte von vorn, ganze Karte im Bild, Kartennummer lesbar', ratio: '3/2' }}
        files={planFiles}
        onChange={onPlanFiles}
        multiple
        maxFiles={6}
        allowDocuments
      />

      <PhotoUpload
        category="grundriss"
        id="projekt-skizzen"
        label="Skizze, Grundriss oder Türliste"
        description="Eine Handskizze mit eingezeichneten Türen genügt."
        example={{ motif: 'Beispielbild: Handskizze des Grundrisses, gut lesbar abfotografiert', ratio: '4/3' }}
        files={skizzen}
        onChange={onSkizzen}
        multiple
        maxFiles={8}
        allowDocuments
      />

      {fotos && (
        <PhotoUpload
          category="objektfoto"
          id="projekt-fotos"
          label="Fotos zu Schloss, Hebel oder Zusatzschloss"
          description="Am besten mit einem Lineal im Bild. So prüfen wir, ob alles passt."
          example={{ motif: 'Beispielfoto: ausgebautes Teil neben einem Lineal, Zahlen gut lesbar', ratio: '4/3' }}
          files={fotos}
          onChange={onFotos}
          multiple
          maxFiles={6}
        />
      )}

      <Alert tone="legal" title="Zu Ihren Dateien">
        Wir verwenden hochgeladene Unterlagen ausschließlich zur Bearbeitung Ihres Vorgangs.
        Wie lange sie aufbewahrt werden, steht in unserer Datenschutzerklärung.
      </Alert>
    </div>
  );
}

/** Schritt 8: Montage, Beratungsweg (REQ-45) und Zeitraum mit der Lieferzeit (REQ-43n). */
export function SchrittService({ flow, anfahrt }: { flow: Ablauf; anfahrt?: Anfahrt }) {
  const d = flow.data;
  return (
    <div className="grid gap-6">
      <Question title="Sollen wir die Montage übernehmen?" required>
        {(['ja', 'nein', 'unklar'] as const).map((value) => (
          <OptionCard
            key={value}
            name="montage"
            value={value}
            checked={d.installation === value}
            onSelect={() => flow.set('installation', value)}
            title={INSTALLATION_LABELS[value]}
          />
        ))}
      </Question>

      <Question title="Wie möchten Sie beraten werden?" required>
        {BERATUNGSWEGE.map((weg) => (
          <OptionCard
            key={weg.wert}
            name="beratung"
            value={weg.wert}
            checked={d.consultation === weg.wert}
            onSelect={() => flow.set('consultation', weg.wert)}
            title={weg.titel}
            description={weg.text}
          />
        ))}
      </Question>

      {d.consultation === 'werkstatt' && anfahrt && (
        <div className="rounded-karte bg-surface-muted p-4 text-small text-foreground-muted" role="status">
          <address className="not-italic text-foreground">
            {anfahrt.zeilen.map((zeile) => (
              <span key={zeile} className="block">
                {zeile}
              </span>
            ))}
          </address>
          <a
            href={anfahrt.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-touch items-center font-semibold text-accent underline"
          >
            {KARTEN_LINK_TEXT}
            <span className="sr-only"> (neuer Tab)</span>
          </a>
          <p>{KARTEN_LINK_HINWEIS}</p>
        </div>
      )}

      <Question
        title="In welchem Zeitraum soll das Projekt umgesetzt werden?"
        required
        hint="Ihre Wunschvorstellung. Den machbaren Zeitplan stimmen wir danach mit Ihnen ab."
      >
        {(Object.keys(TIMEFRAME_LABELS) as Array<keyof typeof TIMEFRAME_LABELS>).map((value) => (
          <OptionCard
            key={value}
            name="zeitraum"
            value={value}
            checked={d.timeframe === value}
            onSelect={() => flow.set('timeframe', value)}
            title={TIMEFRAME_LABELS[value]}
          />
        ))}
      </Question>

      <Alert tone="info" title={LIEFERZEIT_KURZ}>
        {LIEFERZEIT_LANG}
      </Alert>

      <Field label="Sonstige Hinweise" hint="Alles, was uns bei der Planung helfen könnte.">
        {({ id, describedBy }) => (
          <TextArea
            id={id}
            aria-describedby={describedBy}
            value={d.serviceNote}
            maxLength={2000}
            onChange={(e) => flow.set('serviceNote', e.target.value)}
          />
        )}
      </Field>
    </div>
  );
}
