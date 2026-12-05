'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

import type { CodeLine, ImageSlot, UploadRef } from '@/lib/types';
import { unitPriceForCodeLine } from '@/lib/pricing';
import { formatCents, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useCartStore } from '@/lib/store/cart';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { WerkstattZeile, type WerkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { Alert } from '@/components/ui/alert';
import { Button, ButtonLink } from '@/components/ui/button';
import { Field } from '@/components/forms/field';
import { QuantityInput, TextInput } from '@/components/forms/controls';
import { alsUpload, uploadErgebnisVon, uploadsAbwarten, type PickedFile } from '@/components/forms/photo-upload';
import { aktuellerStand, hatNutzbareDatei, mitUploadHinweis, uploadGescheitert } from '@/components/forms/upload-stand';
import { PhotoUploadAlleZeichnungen as PhotoUpload } from '@/components/forms/photo-upload-voll';
import { codeFotoKategorie } from '@/lib/wege/nachweis';
import { codeAnfragePfad } from '@/lib/wege/code-anfrage';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphWarenkorb } from '@/components/visual/glyphen/warenkorb';
import { LiveSchluessel } from '@/components/visual/interaktiv/live-schluessel';

export interface BestellFormularProps {
  line: CodeLine;
  /** Werkstatt unter der Zwischensumme — ohne gepflegten Standort entfällt die Zeile. */
  werkstatt?: WerkstattAngaben;
  /** Code aus der Adresse (`?code=`), nur als Vorbelegung; schon gegen das Format geprüft. */
  anfangsCode?: string | null;
  /**
   * Text zur Fundstelle des Codes, wie ihn die Seite zeigt (Ratgebersatz und bereinigter Hinweis der
   * Linie aus `codelinienTexte`). Fehlt er, gilt der Hinweis der Linie.
   */
  fundstelle?: string;
}

/**
 * Bestellung einer Codelinie: Code prüfen, Stückzahl wählen, Warenkorb füllen.
 *
 * Die Prüfung des Codes läuft beim Tippen mit, der Fehlertext erscheint aber
 * erst, wenn das Feld verlassen wurde — sonst wird schon während der ersten
 * Zeichen bemängelt.
 */
export function BestellFormular({ line, werkstatt, anfangsCode, fundstelle }: BestellFormularProps) {
  const [code, setCode] = useState(anfangsCode ?? '');
  const [touched, setTouched] = useState(false);
  const [qty, setQty] = useState(1);
  const [photos, setPhotos] = useState<PickedFile[]>([]);
  const [photoTouched, setPhotoTouched] = useState(false);
  const [added, setAdded] = useState(false);

  const addCodeKey = useCartStore((state) => state.addCodeKey);

  const pattern = useMemo(() => {
    try {
      return new RegExp(line.codePattern);
    } catch {
      // Unbrauchbares Muster in den Daten darf die Bestellung nicht blockieren.
      return null;
    }
  }, [line.codePattern]);

  const trimmed = code.trim();

  // Kleinbuchstaben werden übernommen, wenn die Großschreibung zum Muster passt.
  const normalized = useMemo(() => {
    if (!pattern || trimmed === '') return trimmed;
    if (pattern.test(trimmed)) return trimmed;
    const upper = trimmed.toUpperCase();
    return pattern.test(upper) ? upper : trimmed;
  }, [pattern, trimmed]);

  const codeValid = trimmed !== '' && (pattern === null || pattern.test(normalized));

  const codeError = !touched || codeValid
    ? undefined
    : trimmed === ''
      ? 'Bitte geben Sie den Schlüsselcode ein.'
      : `Dieser Code hat nicht die richtige Form. So sieht der Code aus: ${line.codeFormatLabel} (zum Beispiel `
        + `${line.codeExample}). Bitte prüfen Sie Ihre Eingabe. Passt Ihr Code trotzdem nicht, fragen Sie ihn `
        + 'über „Code anfragen“ bei uns an.';
  // Unpassender Code: Weg in die Code-Anfrage (FA-11-17), mit Code und Linie vorbelegt.
  const anfrageZeigen = touched && trimmed !== '' && !codeValid;

  const showPhotoUpload = line.photoUpload !== 'nein';
  const photoRequired = line.photoUpload === 'pflicht';
  // Ein gescheiterter Upload zählt nicht als Foto der Karte (FA-QA-01-UPLOAD).
  const photoMissing = photoRequired && !hatNutzbareDatei(photos);

  const unitPriceCents = unitPriceForCodeLine(line, qty);
  const totalCents = unitPriceCents * qty;

  // Grundpreis und Staffel in einer Tabelle — so ist die Ersparnis sichtbar.
  const tiers = useMemo(
    () =>
      [{ minQty: 1, priceCents: line.priceCents }, ...(line.bulkPrices ?? [])].sort(
        (a, b) => a.minQty - b.minQty,
      ),
    [line.priceCents, line.bulkPrices],
  );
  const activeTierIndex = tiers.reduce(
    (best, tier, index) => (qty >= tier.minQty ? index : best),
    0,
  );

  const photoExample: ImageSlot = {
    motif: `Beispielfoto: ${line.keyType} flach liegend, Beschriftung und Profil lesbar`,
    ratio: '4/3',
    note: 'Aufnahme bei Tageslicht ohne Blitz, Schlüssel formatfüllend im Bild.',
  };

  const canSubmit = codeValid && !photoMissing;

  async function handleAdd() {
    setTouched(true);
    setPhotoTouched(true);
    if (!canSubmit) return;

    // Laufende Uploads abschließen, damit Kennung und Schlüssel mitgehen.
    await uploadsAbwarten();
    // Der Stand aus dem Klick kennt Uploads nicht, die während des Wartens scheiterten. Ist die Karte danach nicht
    // hochgeladen, bleibt der Artikel draußen; das Formular zeigt dann den Hinweis am Knopf (FA-QA-01-UPLOAD).
    const fotos = aktuellerStand(photos, uploadErgebnisVon);
    if (photoRequired && !hatNutzbareDatei(fotos)) return;
    const photoRefs: UploadRef[] = fotos.map((file) => ({
      id: file.id,
      ...alsUpload(file, codeFotoKategorie(line)),
      uploadedAt: new Date().toISOString(),
    }));

    addCodeKey({
      codeLineId: line.id,
      code: normalized,
      qty,
      unitPriceCents,
      photoRefs,
    });

    setCode(normalized);
    setAdded(true);
  }

  /** Jede Änderung nach dem Hinzufügen bezieht sich auf einen neuen Artikel. */
  function markDirty() {
    if (added) setAdded(false);
  }

  return (
    /* Optionsbox (Dokument 10, Abschnitt 5.2): Codefeld, Zeichnung zum Code, Stückzahl, Rechnung und Kaufknopf
       auf einer Fläche. */
    <div className="rounded-karte bg-surface-muted p-5 sm:p-6">
      <div>
        <h2 className="text-title-sm font-semibold text-foreground">Schlüssel nach Code bestellen</h2>
        <p className="mt-1 text-small leading-relaxed text-foreground-muted">
          Wir fertigen nur nach dem Code, den Sie hier eintragen.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-6">
        {/* Schlüsselcode */}
        <Field
          label="Schlüsselcode"
          required
          error={codeError}
          hint={`So sieht der Code aus: ${line.codeFormatLabel}, zum Beispiel ${line.codeExample}.`}
          info={{
            title: 'Wo steht der Code?',
            body: fundstelle || line.codeHint,
            figure: line.codeLocationImage,
          }}
        >
          {({ id, describedBy, invalid }) => (
            <>
              <div className="relative">
                <TextInput
                  id={id}
                  aria-describedby={describedBy}
                  invalid={invalid}
                  value={code}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder={line.codeExample}
                  className={cn('font-mono tracking-wide', codeValid && 'pr-11')}
                  onChange={(event) => {
                    setCode(event.target.value);
                    markDirty();
                  }}
                  onBlur={() => {
                    setTouched(true);
                    // Schreibweise angleichen, sobald das Feld verlassen wird.
                    if (normalized !== code) setCode(normalized);
                  }}
                />
                {codeValid && (
                  <span
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-success"
                    aria-hidden
                  >
                    <GlyphHaken size={18} />
                  </span>
                )}
              </div>

              {/* Dauerhafter Bereich, damit die Rueckmeldung vorgelesen wird. */}
              <div aria-live="polite">
                {codeValid && (
                  <p className="text-small font-semibold text-success">
                    Der Code hat die richtige Form.
                  </p>
                )}
              </div>
              {anfrageZeigen && (
                <p className="text-small text-foreground-muted">
                  <Link
                    href={codeAnfragePfad({ code: trimmed, schloss: line.name })}
                    prefetch={false}
                    className="inline-flex min-h-touch items-center font-semibold text-accent hover:underline"
                  >
                    Code anfragen
                  </Link>
                </p>
              )}
            </>
          )}
        </Field>

        {/* Live-Schlüssel: das Profil folgt dem eingegebenen Code (B-15) */}
        <LiveSchluessel code={codeValid ? normalized : ''} className="mt-4" />

        {/* Stückzahl und Staffel */}
        <div>
          <Field
            label="Stückzahl"
            hint={`Höchstens ${formatNumber(line.maxQty)} Stück je Bestellung.`}
            info={{
              title: 'Staffelpreise',
              body:
                'Ab bestimmten Stückzahlen sinkt der Preis je Schlüssel. Die Tabelle unter der '
                + 'Stückzahl zeigt, ab wann welcher Preis gilt. Die Zwischensumme passt sich sofort an.',
            }}
          >
            {({ id }) => (
              <div>
                <QuantityInput
                  id={id}
                  label="Stückzahl"
                  value={qty}
                  min={1}
                  max={line.maxQty}
                  onChange={(next) => {
                    setQty(next);
                    markDirty();
                  }}
                />
              </div>
            )}
          </Field>

          {tiers.length > 1 && (
            <div className="table-scroll mt-4">
              <table className="w-full border-collapse text-small">
                <caption className="sr-only">
                  Staffelpreise für {line.name}: Preis je Stück nach Stückzahl.
                </caption>
                <thead>
                  <tr className="h-10 border-b border-border-strong text-left">
                    <th scope="col" className="pr-4 font-semibold text-foreground-muted">
                      Ab Stückzahl
                    </th>
                    <th scope="col" className="text-right font-semibold text-foreground-muted">
                      Preis je Stück
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tiers.map((tier, index) => (
                    <tr
                      key={`${index}-${tier.minQty}`}
                      className={cn(
                        'h-10 border-b border-border last:border-0',
                        index === activeTierIndex && 'bg-accent-soft',
                      )}
                    >
                      <th
                        scope="row"
                        className={cn(
                          'pl-2 pr-4 text-left font-medium tabular-nums text-foreground-muted',
                          index === activeTierIndex && 'font-bold text-accent',
                        )}
                      >
                        {formatNumber(tier.minQty)} Stück
                        {index === activeTierIndex && (
                          <span className="sr-only">: gilt für Ihre Auswahl</span>
                        )}
                      </th>
                      <td
                        className={cn(
                          'pr-2 text-right tabular-nums text-foreground',
                          index === activeTierIndex && 'font-bold text-accent',
                        )}
                      >
                        {formatCents(tier.priceCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Foto — nur wenn die Codelinie es vorsieht */}
        {showPhotoUpload && (
          <PhotoUpload
            category={codeFotoKategorie(line)}
            kamera="ruhig"
            id={`foto-${line.slug}`}
            label={photoRequired ? 'Foto Ihrer Sicherungskarte' : 'Foto des Schlüssels (freiwillig)'}
            description={
              line.photoUploadHint
              ?? 'Ein Foto hilft uns, Profil und Beschriftung vor der Fertigung abzugleichen.'
            }
            example={photoExample}
            files={photos}
            onChange={(next) => {
              setPhotos(next);
              setPhotoTouched(true);
              markDirty();
            }}
            required={photoRequired}
            error={
              photoTouched && photoMissing
                ? 'Für diesen Schlüssel brauchen wir ein Foto Ihrer Sicherungskarte. Die Karte zeigt, dass Sie diesen Schlüssel bestellen dürfen. Bitte fügen Sie das Foto hinzu.'
                : undefined
            }
          />
        )}

        {/* Preis */}
        <div className="border-t border-border pt-4">
          <dl className="space-y-2 text-small">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-foreground-muted">Preis je Stück</dt>
              <dd className="font-semibold tabular-nums text-foreground">{formatCents(unitPriceCents)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-foreground-muted">Stückzahl</dt>
              <dd className="font-semibold tabular-nums text-foreground">{formatNumber(qty)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-2">
              <dt className="font-bold text-foreground">Zwischensumme</dt>
              <dd className="text-[1.25rem] font-bold leading-7 tabular-nums text-foreground sm:text-[1.5rem] sm:leading-8">
                {formatCents(totalCents)}
              </dd>
            </div>
          </dl>
          <PreisHinweis className="mt-2" />
          <p className="mt-1 text-caption leading-snug text-foreground-muted">
            Die Versandart wählen Sie im Warenkorb. Sie wird dort mit den Kosten ausgewiesen.
          </p>
          <WerkstattZeile {...werkstatt} className="mt-3 border-t border-border pt-3" />
        </div>

        <div>
          {!canSubmit && (
            <p className="mb-3 flex items-start gap-2 text-small leading-snug text-foreground-muted">
              <GlyphInfo size={16} className="mt-0.5 shrink-0" />
              <span>
                {!codeValid
                  ? 'Bitte tragen Sie zuerst den Schlüsselcode ein.'
                  : mitUploadHinweis('Bitte fügen Sie noch das Foto Ihrer Sicherungskarte hinzu.', uploadGescheitert(photos))}
              </span>
            </p>
          )}

          <Button type="button" size="lg" fullWidth onClick={handleAdd} disabled={!canSubmit}>
            <GlyphWarenkorb size={18} />
            In den Warenkorb
          </Button>
        </div>

        {/* Bestätigung */}
        <div aria-live="polite">
          {added && (
            <Alert tone="success" title="Im Warenkorb">
              <p>
                {formatNumber(qty)} × {line.name} mit dem Code{' '}
                <span className="font-mono font-bold">{normalized}</span> wurde in den Warenkorb
                gelegt.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <ButtonLink href="/warenkorb">
                  Zum Warenkorb
                </ButtonLink>
                <ButtonLink href="/schluessel-nach-code" variant="outline">
                  Weiter stöbern
                </ButtonLink>
              </div>
            </Alert>
          )}
        </div>

        <p className="text-caption leading-relaxed text-foreground-muted">
          Die Fertigung erfolgt nach Ihrer Codeangabe. Bei kundenspezifischer Anfertigung kann das
          Widerrufsrecht eingeschränkt sein — Einzelheiten stehen unter{' '}
          <Link
            href="/rechtliches/widerruf"
            className="inline py-1 -my-1 font-semibold text-accent hover:underline"
          >
            Widerruf und Rückgabe
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
