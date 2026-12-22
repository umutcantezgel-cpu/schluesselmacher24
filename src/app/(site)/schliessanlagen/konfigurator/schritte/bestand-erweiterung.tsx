'use client';

import { HORIZON_LABELS, type ProjectData } from '@/lib/projektanfrage/schliessanlage-daten';
import type { InfoHint } from '@/lib/types';
import { Field } from '@/components/forms/field';
import { TextArea, TextInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { hinweisMitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';

import { Question, type Ablauf } from './bausteine';

const HINT_SECURITY_CARD: InfoHint = {
  title: 'Sicherungskarte',
  body:
    'Zu vielen Anlagen gehört eine Karte oder ein Nachweisdokument. Nur wer diesen Nachweis '
    + 'vorlegt, kann weitere Schlüssel für die Anlage bestellen. Wenn Sie die Karte nicht finden, '
    + 'wählen Sie „Nicht bekannt“. Wir prüfen dann, welche Wege es gibt.',
  figure: {
    stelle: 'schliessanlagen-sicherungskarte',
    motif: 'Schemazeichnung Sicherungskarte mit Anlagennummer, neutral ohne Herstellerbezug',
    ratio: '3/2',
  },
};

const HINT_EXPANSION: InfoHint = {
  title: 'Warum wir jetzt danach fragen',
  body:
    'Die Schließanlage kann immer nach System bis zu einem gewissen Grad erweitert werden. '
    + 'Wenn wir schon jetzt wissen, was Sie vorhaben, planen wir passende Reserven ein.',
};

/** Schritt 3: vorhandene Anlage und ihre Sicherungskarte (R13). */
export function SchrittBestand({ flow, bildstellen }: { flow: Ablauf; bildstellen?: Bildstellenfotos }) {
  const d = flow.data;
  const bestand = (value: ProjectData['hasExisting'], title: string, description?: string) => (
    <OptionCard
      name="bestand"
      value={value}
      checked={d.hasExisting === value}
      onSelect={() => flow.set('hasExisting', value)}
      title={title}
      description={description}
    />
  );
  const karte = (value: ProjectData['securityCard'], title: string) => (
    <OptionCard
      name="sicherungskarte"
      value={value}
      checked={d.securityCard === value}
      onSelect={() => flow.set('securityCard', value)}
      title={title}
    />
  );

  return (
    <div className="grid gap-6">
      <Question title="Gibt es bereits eine Schließanlage?" required>
        {bestand('nein', 'Nein, wir fangen neu an')}
        {bestand('ja', 'Ja, eine Anlage ist vorhanden', 'Dann prüfen wir zuerst, ob sich die vorhandene Anlage erweitern lässt.')}
        {bestand('unbekannt', 'Das ist mir nicht bekannt')}
      </Question>

      {d.hasExisting === 'ja' && (
        <div className="grid gap-6 border-t border-border pt-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Hersteller" hint="Steht oft seitlich auf dem Schlüssel oder auf dem Zylinder.">
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  value={d.existingManufacturer}
                  maxLength={200}
                  onChange={(e) => flow.set('existingManufacturer', e.target.value)}
                />
              )}
            </Field>
            <Field label="System oder Anlagennummer" hint="Falls bekannt, sonst leer lassen.">
              {({ id, describedBy }) => (
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  value={d.existingSystem}
                  maxLength={200}
                  onChange={(e) => flow.set('existingSystem', e.target.value)}
                />
              )}
            </Field>
          </div>

          <Question title="Ist eine Sicherungskarte vorhanden?" required info={hinweisMitFoto(HINT_SECURITY_CARD, bildstellen)}>
            {karte('ja', 'Ja, die Karte liegt vor')}
            {karte('nein', 'Nein, sie ist nicht vorhanden')}
            {karte('unbekannt', 'Nicht bekannt')}
          </Question>

          <p className="text-small text-foreground-muted">Den alten Schließplan laden Sie später im Schritt Unterlagen hoch.</p>
        </div>
      )}
    </div>
  );
}

/** Schritt 4: spätere Ergänzungen und wie sicher sie sind. */
export function SchrittErweiterung({ flow }: { flow: Ablauf }) {
  const d = flow.data;
  return (
    <div className="grid gap-6">
      <Question
        title="Was soll später ergänzt werden können?"
        info={HINT_EXPANSION}
        hint="Mehrfachauswahl möglich. Nichts auswählen ist auch eine Antwort."
      >
        <OptionCard
          name="erweiterung-tueren"
          value="tueren"
          multiple
          checked={d.expandDoors}
          onSelect={() => flow.set('expandDoors', !d.expandDoors)}
          title="Weitere Türen"
          description="Anbau, Umbau, zusätzliche Nebenräume oder Außenanlagen."
        />
        <OptionCard
          name="erweiterung-nutzer"
          value="nutzer"
          multiple
          checked={d.expandUsers}
          onSelect={() => flow.set('expandUsers', !d.expandUsers)}
          title="Weitere Nutzer"
          description="Neue Mitarbeitende, Mietparteien oder Dienstleister."
        />
      </Question>

      <Question title="Wie sicher ist diese Erweiterung?" required>
        {(['keine', 'absehbar', 'wahrscheinlich', 'offen'] as const).map((value) => (
          <OptionCard
            key={value}
            name="horizont"
            value={value}
            checked={d.expansionHorizon === value}
            onSelect={() => flow.set('expansionHorizon', value)}
            title={HORIZON_LABELS[value]}
          />
        ))}
      </Question>

      <Field label="Was ist konkret geplant?" hint="Zum Beispiel: Dachgeschoss wird ausgebaut, zweiter Standort ab kommendem Jahr.">
        {({ id, describedBy }) => (
          <TextArea
            id={id}
            aria-describedby={describedBy}
            value={d.expansionNote}
            maxLength={2000}
            onChange={(e) => flow.set('expansionNote', e.target.value)}
          />
        )}
      </Field>
    </div>
  );
}
