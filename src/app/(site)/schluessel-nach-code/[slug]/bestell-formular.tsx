'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

import type { CodeLine, ImageSlot, UploadRef, Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';
import { unitPriceForCodeLine } from '@/lib/pricing';
import { formatCents, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useCartStore } from '@/lib/store/cart';
import { VERSANDPARTNER_SATZ } from '@/lib/versand/versandpartner';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { WerkstattZeile, type WerkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { ZahlartenZeile } from '@/components/vertrauen/zahlarten-zeile';
import { Alert } from '@/components/ui/alert';
import { Button, ButtonLink } from '@/components/ui/button';
import { Verfuegbarkeit } from '@/components/ui/verfuegbarkeit';
import { Kaufbox } from '@/components/shop/kaufbox';
import { KaufLeiste } from '@/components/shop/kauf-leiste';
import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';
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
  /** Verfügbarkeit der Linie (A-110): unter dem Knopf, wie in der Kaufbox. */
  verfuegbarkeit?: VerfuegbarkeitWert;
  /** Gepflegte Lieferzeit; ohne Angabe entfällt die Zeile (A-110). */
  lieferzeit?: string;
  /** Online angebotene Zahlarten aus `onlineZahlarten()` (wie im Warenkorb-Umfeld), `null` ohne Online-Zahlung. */
  zahlarten?: readonly string[] | null;
}

/**
 * Bestellung einer Codelinie: Code prüfen, Stückzahl wählen, Warenkorb füllen.
 *
 * Die Prüfung des Codes läuft beim Tippen mit, der Fehlertext erscheint aber
 * erst, wenn das Feld verlassen wurde — sonst wird schon während der ersten
 * Zeichen bemängelt.
 *
 * Aufbau wie eine Kaufbox (A-110, Plan E1-06): Preis je Stück oben, Staffel,
 * Codefeld, Berechtigungsnachweis, dann Stückzahl und Knopf in einer Zeile.
 * Felder, Prüfungen und das Absenden bleiben unverändert.
 */
export function BestellFormular({
  line,
  werkstatt,
  anfangsCode,
  fundstelle,
  verfuegbarkeit,
  lieferzeit,
  zahlarten,
}: BestellFormularProps) {
  const [code, setCode] = useState(anfangsCode ?? '');
  const [touched, setTouched] = useState(false);
  const [qty, setQty] = useState(1);
  const [photos, setPhotos] = useState<PickedFile[]>([]);
  const [photoTouched, setPhotoTouched] = useState(false);
  const [added, setAdded] = useState(false);

  // Kennungen für Box, Kaufleiste und die Verknüpfung von Knopf und Sperrgrund (A-110).
  const kennung = useId();
  const boxId = `${kennung}-box`;
  const knopfId = `${kennung}-knopf`;
  const sperrId = `${kennung}-sperrgrund`;
  const mengeId = `${kennung}-menge`;
  const mengeHinweisId = `${kennung}-menge-hinweis`;
  const nachweisId = `${kennung}-nachweis`;
  /** Bereich des Pflichtnachweises; Sprung- und Fokusziel der Kaufleiste, wenn nur noch das Foto fehlt (A-110). */
  const nachweisBereichId = `${kennung}-nachweis-bereich`;
  const bestaetigungId = `${kennung}-bestaetigt`;
  // Die Kaufleiste setzt den Fokus auf das Codefeld (A-110); dessen Kennung kommt aus der Feld-Hülle und steht erst nach dem Mount fest.
  const [codeFeldId, setCodeFeldId] = useState<string | undefined>(undefined);
  const codeFeldRef = useCallback((feld: HTMLInputElement | null) => setCodeFeldId(feld?.id), []);
  // Merker (A-110): Die Aufnahme kam von der Kaufleiste; dann scrollt das Formular zur Bestätigung.
  const leisteAusgeloest = useRef(false);
  const scrollZiel = useRef(false);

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
  const nurNachweisFehlt = codeValid && photoMissing;

  useEffect(() => {
    if (!added || !scrollZiel.current) return;
    scrollZiel.current = false;
    document.getElementById(bestaetigungId)?.scrollIntoView({ block: 'nearest' });
  }, [added, bestaetigungId]);

  async function handleAdd() {
    const ausLeiste = leisteAusgeloest.current;
    leisteAusgeloest.current = false;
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
    scrollZiel.current = ausLeiste;
    setAdded(true);
  }

  /**
   * Kaufleiste (A-110): ruft dieselbe Funktion auf wie der Knopf der Box. Ob die Position schon im Warenkorb
   * liegt, steht erst nach dem Warten auf die Uploads fest; darum meldet die Funktion `false`, und die
   * Bestätigung zeigt das Formular selbst.
   */
  function leisteAusfuehren(): boolean {
    leisteAusgeloest.current = true;
    void handleAdd();
    return false;
  }

  /** Jede Änderung nach dem Hinzufügen bezieht sich auf einen neuen Artikel. */
  function markDirty() {
    if (added) setAdded(false);
  }

  // Warum der Knopf gesperrt ist; über `aria-describedby` mit dem Knopf verknüpft (A-110).
  const sperrgrund = canSubmit
    ? undefined
    : codeValid
      ? mitUploadHinweis('Bitte fügen Sie noch das Foto Ihrer Sicherungskarte hinzu.', uploadGescheitert(photos))
      : 'Bitte tragen Sie zuerst den Schlüsselcode ein.';

  const preisText = formatCents(unitPriceCents);

  // Berechtigungsnachweis (R13): derselbe Upload wie bisher, nur im Kasten der Box, wenn er Pflicht ist.
  const nachweisFeld = showPhotoUpload ? (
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
  ) : null;

  return (
    <div>
      <div>
        <h2 className="text-title-sm font-semibold text-foreground">Schlüssel nach Code bestellen</h2>
        <p className="mt-1 text-small leading-relaxed text-foreground-muted">
          Wir fertigen nur nach dem Code, den Sie hier eintragen.
        </p>
      </div>

      <Kaufbox
        id={boxId}
        className="mt-5"
        preis={preisText}
        preisZusatz="je Stück"
        preisHinweis={<PreisHinweis />}
        lieferzeit={lieferzeit}
        menge={{
          wert: qty,
          min: 1,
          max: line.maxQty,
          beiAenderung: (next) => {
            setQty(next);
            markDirty();
          },
          id: mengeId,
          bezeichnung: 'Stückzahl',
          beschreibtVon: mengeHinweisId,
        }}
        knopf={
          <Button
            type="button"
            id={knopfId}
            size="lg"
            fullWidth
            onClick={handleAdd}
            disabled={!canSubmit}
            aria-describedby={sperrgrund ? sperrId : undefined}
          >
            <GlyphWarenkorb size={18} />
            In den Warenkorb
          </Button>
        }
        vorKnopf={
          <>
            {/* Staffel (A-110): die Tabelle bleibt vollständig im Markup (Preis-Schnappschuss) */}
            {tiers.length > 1 && (
              <div>
                <p className="text-small font-semibold text-foreground">Staffelpreise</p>
                <p className="mb-2 mt-1 text-small leading-normal text-foreground-muted">
                  Ab bestimmten Stückzahlen sinkt der Preis je Schlüssel. Die Zwischensumme passt sich sofort an.
                </p>
                <div className="table-scroll">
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
              </div>
            )}

            {/* Schlüsselcode (A-110): Feld, Live-Prüfung und Schlüsselbild wie bisher */}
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
                      ref={codeFeldRef}
                      id={id}
                      aria-describedby={describedBy}
                      invalid={invalid}
                      value={code}
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      placeholder={line.codeExample}
                      className={cn('font-mono', codeValid && 'pr-11')}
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
            <LiveSchluessel code={codeValid ? normalized : ''} />

            {/* Berechtigungsnachweis (R13, A-110): Pflichtkarte im Kasten in info-Tönen, freiwilliges Foto ohne Kasten */}
            {nachweisFeld &&
              (photoRequired ? (
                <section
                  id={nachweisBereichId}
                  tabIndex={-1}
                  aria-labelledby={nachweisId}
                  className="scroll-mt-28 rounded-karte bg-info-soft p-4 focus:outline-hidden sm:p-5"
                >
                  <h3 id={nachweisId} className="text-small font-semibold text-foreground">
                    Berechtigungsnachweis
                  </h3>
                  <div className="mt-3">{nachweisFeld}</div>
                </section>
              ) : (
                nachweisFeld
              ))}

            {/* Sichtbares Label und Höchstmenge direkt über dem Mengenwähler, wie auf der Artikelseite (A-110). */}
            <div>
              <label htmlFor={mengeId} className="text-small font-semibold text-foreground">
                Stückzahl
              </label>
              <p id={mengeHinweisId} className="mt-1 text-small leading-snug text-foreground-muted">
                Höchstens {formatNumber(line.maxQty)} Stück je Bestellung.
              </p>
            </div>
          </>
        }
        nachKnopf={
          <>
            {sperrgrund && (
              <p id={sperrId} className="flex items-start gap-2 text-small leading-snug text-foreground-muted">
                <GlyphInfo size={16} className="mt-0.5 shrink-0" />
                <span>{sperrgrund}</span>
              </p>
            )}

            {/* Bestätigung; die Kennung dient dem Scrollen, wenn die Kaufleiste die Aufnahme ausgelöst hat */}
            <div id={bestaetigungId} aria-live="polite">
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

            <div>
              <dl className="border-t border-border pt-2">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-bold text-foreground">Zwischensumme</dt>
                  <dd className="text-[1.25rem] font-bold leading-7 tabular-nums text-foreground sm:text-[1.5rem] sm:leading-8">
                    {formatCents(totalCents)}
                  </dd>
                </div>
              </dl>
              {/* Pflichtzusatz direkt an der Zwischensumme (R9, A-110): der Hinweis oben steht bei der Staffel weit weg. */}
              <PreisHinweis className="mt-1" />
            </div>

            {verfuegbarkeit && <Verfuegbarkeit wert={verfuegbarkeit} />}
          </>
        }
        hinweis={
          <div className="flex flex-col gap-3">
            <ZahlartenZeile zahlarten={zahlarten ?? null} />
            <p className="text-caption leading-snug text-foreground-muted">
              {VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb. Sie wird dort mit den Kosten ausgewiesen.
            </p>
            <WerkstattZeile {...werkstatt} className="border-t border-border pt-3" />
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
        }
      />

      {/* Feste Kaufleiste am Smartphone (A-110, E1-07): zeigt sich, solange der Knopf der Box nicht im Bild ist */}
      {/* Fehlt bei gültigem Code nur noch der Pflichtnachweis, führt die Leiste dorthin statt zum Codefeld (R13, A-110). */}
      <KaufLeiste
        knopfId={knopfId}
        zielId={nurNachweisFehlt ? nachweisBereichId : boxId}
        preis={preisText}
        preisZusatz="je Stück"
        aktion={canSubmit ? { text: 'In den Warenkorb', ausfuehren: leisteAusfuehren } : undefined}
        sprungText={nurNachweisFehlt ? 'Nachweis ergänzen' : 'Code eingeben'}
        fokusId={nurNachweisFehlt ? nachweisBereichId : codeFeldId}
      />
    </div>
  );
}
