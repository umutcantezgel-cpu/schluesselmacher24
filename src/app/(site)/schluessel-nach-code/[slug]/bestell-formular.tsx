'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

import type { CodeLine, UploadRef, Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';
import { unitPriceForCodeLine } from '@/lib/pricing';
import { formatCents, formatNumber } from '@/lib/format';
import { useCartStore } from '@/lib/store/cart';
import { VERSANDPARTNER_SATZ } from '@/lib/versand/versandpartner';
import { BriefkastenHinweis, istBriefkastenLinie } from '@/components/recht/briefkasten-hinweis';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { WerkstattZeile, type WerkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { ZahlartenZeile } from '@/components/vertrauen/zahlarten-zeile';
import { Alert } from '@/components/ui/alert';
import { Button, ButtonLink } from '@/components/ui/button';
import { Verfuegbarkeit } from '@/components/ui/verfuegbarkeit';
import { Kaufbox } from '@/components/shop/kaufbox';
import { KaufLeiste } from '@/components/shop/kauf-leiste';
import { LEERE_SCHLUESSELFOTOS, SchluesselFotoFelder, type SchluesselFotos } from '@/components/autoschluessel/schluessel-fotos';
import { feldFokussieren } from '@/components/forms/feld-fehler';
import { KartenNachweis, LEERE_KARTENFOTOS, fehlendeKartenseiten, kartenAlsUploads, kartenFrageFeld, type KartenFotos } from '@/components/forms/karten-nachweis';
import { alsUpload, uploadErgebnisVon, uploadsAbwarten, type PickedFile } from '@/components/forms/photo-upload';
import { aktuelleFelder, hatNutzbareDatei, mitUploadHinweis, uploadGescheitert } from '@/components/forms/upload-stand';
import { KARTENANTWORT_FEHLT, SCHLUESSEL_STECKPLAETZE, codeFragtKarte, codeVerlangtKarte, type KartenAntwort } from '@/lib/wege/nachweis';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphWarenkorb } from '@/components/visual/glyphen/warenkorb';
import { LiveSchluessel } from '@/components/visual/interaktiv/live-schluessel';

import { CodeFeld } from './code-feld';
import { StaffelTabelle } from './staffel-tabelle';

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
 * Codefeld, bei Briefkästen der Haftungshinweis (REQ-21), drei empfohlene
 * Schlüsselfotos (REQ-16) und die Pflichtfrage nach der Sicherungskarte (REQ-18, E-06, R13), dann Stückzahl
 * und Knopf.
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
  const [fotos, setFotos] = useState<SchluesselFotos>(LEERE_SCHLUESSELFOTOS);
  const [karte, setKarte] = useState<KartenFotos>(LEERE_KARTENFOTOS);
  const [kartenAntwort, setKartenAntwort] = useState<KartenAntwort>('');
  /** Der Knopf wurde ohne Antwort auf die Kartenfrage gedrückt: Die Meldung steht dann an der Frage (E-06). */
  const [frageGeprueft, setFrageGeprueft] = useState(false);
  const [added, setAdded] = useState(false);

  // Kennungen für Box, Kaufleiste und die Verknüpfung von Knopf und Sperrgrund (A-110).
  const kennung = useId();
  const boxId = `${kennung}-box`;
  const knopfId = `${kennung}-knopf`;
  const sperrId = `${kennung}-sperrgrund`;
  const mengeId = `${kennung}-menge`;
  const mengeHinweisId = `${kennung}-menge-hinweis`;
  /** Bereich des Pflichtnachweises; Sprung- und Fokusziel der Kaufleiste, wenn nur noch das Foto fehlt (A-110). */
  const nachweisBereichId = `${kennung}-nachweis-bereich`;
  const bestaetigungId = `${kennung}-bestaetigt`;
  const fotoHinweisId = `${kennung}-foto-hinweis`;
  const briefkastenId = `${kennung}-briefkasten`;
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

  const mitFotos = line.photoUpload !== 'nein';
  const karteVerlangt = codeVerlangtKarte(line);
  const karteNoetig = karteVerlangt || kartenAntwort === 'ja';
  const antwortFehlt = codeFragtKarte(line) && kartenAntwort === '';
  // Beide Seiten der Karte; ein gescheiterter Upload zählt nicht (FA-QA-01-UPLOAD).
  const karteFehlt = karteNoetig ? fehlendeKartenseiten(karte) : undefined;
  const fotoHinweis = mitFotos && codeValid && !Object.values(fotos).some(hatNutzbareDatei);
  const briefkasten = istBriefkastenLinie(line);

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

  const canSubmit = codeValid && !karteFehlt && !antwortFehlt;
  const nurNachweisFehlt = codeValid && Boolean(karteFehlt);
  // Es fehlt nur die Antwort: Der Knopf bleibt bedienbar und führt zur Frage (E-06).
  const nurAntwortFehlt = codeValid && antwortFehlt;
  const frageFeld = kartenFrageFeld(`foto-${line.slug}`);

  useEffect(() => {
    if (!added || !scrollZiel.current) return;
    scrollZiel.current = false;
    document.getElementById(bestaetigungId)?.scrollIntoView({ block: 'nearest' });
  }, [added, bestaetigungId]);

  async function handleAdd() {
    const ausLeiste = leisteAusgeloest.current;
    leisteAusgeloest.current = false;
    setTouched(true);
    if (nurAntwortFehlt) {
      setFrageGeprueft(true);
      feldFokussieren(frageFeld);
      return;
    }
    if (!canSubmit) return;

    // Laufende Uploads abschließen, damit Kennung und Schlüssel mitgehen.
    await uploadsAbwarten();
    // Der Stand aus dem Klick kennt Uploads nicht, die während des Wartens scheiterten. Ist die Karte danach nicht
    // hochgeladen, bleibt der Artikel draußen; das Formular zeigt dann den Hinweis am Knopf (FA-QA-01-UPLOAD).
    const fotosJetzt = aktuelleFelder(fotos, uploadErgebnisVon);
    const karteJetzt = aktuelleFelder(karte, uploadErgebnisVon);
    if (karteNoetig && fehlendeKartenseiten(karteJetzt)) return;
    const uploadedAt = new Date().toISOString();
    const photoRefs: UploadRef[] = [
      ...SCHLUESSEL_STECKPLAETZE.flatMap((platz) =>
        fotosJetzt[platz].map((datei) => ({ id: datei.id, ...alsUpload(datei, 'schluesselfoto', platz), uploadedAt })),
      ),
      ...(karteNoetig ? kartenAlsUploads(karteJetzt) : []),
    ];

    addCodeKey({
      codeLineId: line.id,
      code: normalized,
      qty,
      unitPriceCents,
      photoRefs,
      // Die Antwort geht mit in den Vorgang: Der Server prüft bei „ja“ beide Seiten, „Weiß ich nicht“ klärt die Werkstatt.
      ...(kartenAntwort ? { sicherungskarte: kartenAntwort } : {}),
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
    : !codeValid
      ? 'Bitte tragen Sie zuerst den Schlüsselcode ein.'
      : antwortFehlt
        ? KARTENANTWORT_FEHLT
        : mitUploadHinweis(karteFehlt ?? '', uploadGescheitert(karte.vorderseite, karte.rueckseite));

  /** Wohin die Kaufleiste führt, solange noch etwas fehlt. */
  const sprung = nurAntwortFehlt
    ? { text: 'Frage beantworten', zielId: frageFeld, fokusId: frageFeld }
    : nurNachweisFehlt
      ? { text: 'Nachweis ergänzen', zielId: nachweisBereichId, fokusId: nachweisBereichId }
      : { text: 'Code eingeben', zielId: boxId, fokusId: codeFeldId };

  const preisText = formatCents(unitPriceCents);

  // Sicherungskarte und Berechtigungsnachweis (REQ-18, R13)
  const kartenNachweis = mitFotos && (
    <KartenNachweis
      idVorsilbe={`foto-${line.slug}`}
      verlangt={karteVerlangt}
      hinweis={line.photoUploadHint}
      antwort={kartenAntwort}
      onAntwort={(antwort) => {
        setKartenAntwort(antwort);
        markDirty();
      }}
      fotos={karte}
      onFotos={(seite, dateien) => {
        setKarte((alt) => ({ ...alt, [seite]: dateien }));
        markDirty();
      }}
      bereichId={nachweisBereichId}
      fehler={frageGeprueft && antwortFehlt ? KARTENANTWORT_FEHLT : undefined}
    />
  );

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
            disabled={!canSubmit && !nurAntwortFehlt}
            aria-describedby={[sperrgrund && sperrId, briefkasten && briefkastenId].filter(Boolean).join(' ') || undefined}
          >
            <GlyphWarenkorb size={18} />
            In den Warenkorb
          </Button>
        }
        vorKnopf={
          <>
            {tiers.length > 1 && <StaffelTabelle name={line.name} stufen={tiers} aktiv={activeTierIndex} />}

            <CodeFeld
              line={line}
              code={code}
              gueltig={codeValid}
              fehler={codeError}
              anfrageZeigen={anfrageZeigen}
              fundstelle={fundstelle}
              fotoHinweisId={fotoHinweis ? fotoHinweisId : undefined}
              feldRef={codeFeldRef}
              onCode={(next) => {
                setCode(next);
                markDirty();
              }}
              onVerlassen={() => {
                setTouched(true);
                // Schreibweise angleichen, sobald das Feld verlassen wird.
                if (normalized !== code) setCode(normalized);
              }}
            />

            {/* Direkt am Codefeld, damit ihn auch sieht, wer über die Kaufleiste am Telefon bestellt (REQ-21). */}
            {briefkasten && <BriefkastenHinweis id={briefkastenId} />}

            {/* Live-Schlüssel: das Profil folgt dem eingegebenen Code (B-15) */}
            <LiveSchluessel code={codeValid ? normalized : ''} />

            {/* Verlangt die Linie die Karte, steht die Pflicht vor den freiwilligen Fotos, sonst folgt die Frage danach. */}
            {karteVerlangt && kartenNachweis}

            {/* Drei Fotos in der gemeinsamen Station (REQ-16): empfohlen, nie Pflicht. */}
            {mitFotos && (
              <div>
                <p className="mb-5 text-small leading-relaxed text-foreground-muted">
                  {(!karteVerlangt && line.photoUploadHint)
                    || 'Fotos helfen uns, Profil und Beschriftung vor der Fertigung abzugleichen.'}{' '}
                  Haben Sie keinen Schlüssel mehr?{' '}
                  {karteVerlangt ? 'Dann genügen der Code und die Sicherungskarte.' : 'Dann genügt der Code.'}
                </p>
                <SchluesselFotoFelder
                  fotos={fotos}
                  onChange={(platz, dateien: PickedFile[]) => {
                    setFotos((alt) => ({ ...alt, [platz]: dateien }));
                    markDirty();
                  }}
                  pflicht={false}
                  art="zylinder"
                  idVorsilbe={`foto-${line.slug}`}
                />
              </div>
            )}

            {!karteVerlangt && kartenNachweis}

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
      {/* Fehlt bei gültigem Code nur noch Antwort oder Pflichtnachweis, führt die Leiste dorthin statt zum Codefeld (R13, E-06). */}
      <KaufLeiste
        knopfId={knopfId}
        zielId={sprung.zielId}
        preis={preisText}
        preisZusatz="je Stück"
        aktion={canSubmit ? { text: 'In den Warenkorb', ausfuehren: leisteAusfuehren } : undefined}
        sprungText={sprung.text}
        fokusId={sprung.fokusId}
      />
    </div>
  );
}
