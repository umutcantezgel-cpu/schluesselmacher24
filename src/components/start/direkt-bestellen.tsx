import Link from 'next/link';

import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { ProduktKarte } from '@/components/shop/produkt-karte';
import { Section, SectionHeading, type SektionsLink } from '@/components/layout/section';
import { ButtonLink } from '@/components/ui/button';
import { fotoDerStelle, mitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { Wischleiste } from '@/components/ui/wischleiste';
import { ArtikelKachel, type ListenArtikel } from '@/app/(site)/artikel/artikel-kachel';
import { abPreisJeSystem } from '@/app/(site)/shop/kategorie-weg';
import { formatCents } from '@/lib/format';
import { SYSTEM_BILD, kategorieBildId } from '@/lib/shop/kategorie-bild';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { PREISE_IN_ABSTIMMUNG, preiseBestaetigt } from '@/lib/zylindersystem/kern';
import type { ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { MAGTEC_POSITION } from '@/lib/abus-magtec/kern';
import type { Kaufkarte } from '@/components/shop/zylinder-kauf-abschnitt';

/*
 * Abschnitt „Direkt bestellen“ der Startseite (A-110, Plan E1-12): direkt nach den Aufgaben-Kacheln. Karten für
 * die Kaufwege, dann bis zu vier Standardartikel. Alles aus den Daten: Preise mit Pflichtzusatz, Ab-Preise aus
 * der Preisliste, keine Strukturdaten, keine Bestseller. Desktop vier Spalten, mobil eine Wischleiste.
 * Schlüssel nach Code führen in die Liste (R13), nie direkt in den Warenkorb. Die gleichschließenden Systeme, der
 * Konfigurator und der Schließplan stehen nur da, wenn ihre Kategorie im Shop sichtbar ist (`zylinder`). Ohne Karte
 * entfällt der Abschnitt ganz.
 */

const SYSTEM_MOTIV = {
  bks: 'Produktfoto BKS PZ 88 Doppelzylinder, Messing vernickelt, Seitenansicht',
  abus: 'Produktfoto ABUS Magtec.1500 Schließzylinder',
} as const;

export interface DirektBestellenProps {
  /** Hintergrund des Abschnitts; die Startseite wechselt die Flächen (`Section`, DESIGN.md „Abschnitt“). */
  tone?: 'default' | 'muted';
  /** Zahl der sichtbaren Hauptkategorien: Zähler des Links „Alle Kategorien im Shop“ (E2-07). */
  anzahlKategorien: number;
  /** Gleichschließende Systeme und Konfigurator zeigen: nur mit sichtbarer Kategorie (`zeigtZylinderSysteme`). */
  zylinder: boolean;
  /** Einleitung unter der Überschrift. */
  lead: string;
  bks: BksPz88Daten;
  /**
   * Ab-Preis der Seite /bks-pz-88 (`pz88SeitenAb`, A-124): Artikel nach Größe und Servicezylinder zusammen. Ohne
   * Angabe gilt der Ab-Preis der Preisliste.
   */
  bksAb?: number | null;
  abus: AbusMagtecDaten;
  /** Bildstellen-Fotos der Produktbilder; ohne Foto zeigt die Karte den ruhigen Platzhalter. */
  fotos: Bildstellenfotos | undefined;
  /** Günstigster Preis der öffentlichen, lieferbaren Codelinien; `undefined`, solange es keine gibt. */
  codeAb?: number;
  /** Höchstens vier öffentliche, bestellbare Standardartikel, schon in Kartenform. */
  artikel: ListenArtikel[];
  /** Ab-Preis des Konfigurators für gleichschließende Zylinder (`abPreisKatalog`); ohne Wert kein Betrag. */
  gzAb?: number | null;
  /**
   * Karte „Schließplan selbst anlegen“ aus `kaufkarten(['schliessplan'], …)` (A-119, V-03); ohne Karte (etwa mit
   * Herstellern im Katalog, dann macht der Planer ein Angebot) entfällt sie. Sie trägt keinen Betrag.
   */
  schliessplan?: Kaufkarte;
}

/** Karte eines gleichschließenden Systems: Ab-Preis mit Pflichtzusatz, sonst der Satz „Preise in Abstimmung“. */
function SystemKarte({
  titel,
  href,
  daten,
  foto,
  bildId,
  wege,
  ab: abVorgabe,
}: {
  titel: string;
  href: string;
  /** Ab-Preis, wenn die Zielseite mehr bietet als die Preisliste des Systems (BKS PZ88, A-124). */
  ab?: number | null;
  daten: ZylinderSystemDaten;
  foto: ReturnType<typeof fotoDerStelle>;
  /** Formbild aus dem Register, solange kein Produktfoto gepflegt ist. */
  bildId: string;
  /**
   * Direkte Wege mit freigegebenen Preisen (Plan „Direkt kaufen“ 12/2026): Der Knopf führt in den ersten Konfigurator,
   * der zweite Weg steht als Textlink darunter. Ohne Freigabe führt „Zusammenstellen“ zur Systemseite.
   */
  wege?: readonly [{ href: string; label: string }, { href: string; label: string }];
}) {
  const ab = abVorgabe === undefined ? abPreisJeSystem(daten) : abVorgabe;
  const direkt = wege && (preiseBestaetigt(daten) || abVorgabe != null) ? wege : undefined;
  return (
    <ProduktKarte
      titel={titel}
      href={href}
      foto={foto}
      bildId={bildId}
      preis={ab === null ? undefined : `ab ${formatCents(ab)}`}
      preisHinweis={ab === null ? undefined : <div className="relative z-10"><PreisHinweis alle /></div>}
      handlung={
        <>
          {ab === null && <p className="mb-3 text-small font-semibold text-foreground">{PREISE_IN_ABSTIMMUNG}.</p>}
          <ButtonLink href={direkt ? direkt[0].href : href} fullWidth prefetch={false}>
            {direkt ? direkt[0].label : 'Zusammenstellen'}
          </ButtonLink>
          {direkt && (
            <Link
              href={direkt[1].href}
              prefetch={false}
              className="mt-2 flex min-h-touch items-center justify-center text-small font-semibold text-accent hover:underline"
            >
              {direkt[1].label}
            </Link>
          )}
        </>
      }
    />
  );
}

/**
 * Wege von BKS PZ88 (A-124): zuerst der Doppelzylinder nach Größe (Shopvorgabe 10.12.2026), dann die
 * Servicezylinder für Einzel- und Sperrschließung, die auf derselben Seite weiter unten stehen.
 */
const BKS_WEGE = [
  { href: '/bks-pz-88', label: 'Größe wählen' },
  { href: '/bks-pz-88#weitere', label: 'Einzel- und Sperrschließung' },
] as const;

/** Die beiden Wege von ABUS Magtec.1500 (A-121): greifen nur mit freigegebenen Preisen, sonst „Zusammenstellen“ zur Systemseite. */
const MAGTEC_WEGE = [
  { href: MAGTEC_POSITION.einzel.konfigurator, label: 'Einzelschließung' },
  { href: MAGTEC_POSITION.sperr.konfigurator, label: 'Gleichschließend' },
] as const;

export function DirektBestellen({ tone = 'default', anzahlKategorien, zylinder, lead, bks, bksAb, abus, fotos, codeAb, artikel, gzAb, schliessplan }: DirektBestellenProps) {
  const link: SektionsLink = { href: '/shop', label: 'Alle Kategorien im Shop', anzahl: anzahlKategorien };
  const bksFoto = fotoDerStelle(mitFoto({ stelle: 'bks-pz-88-produkt', motif: SYSTEM_MOTIV.bks, ratio: '4/3' }, fotos));
  const abusFoto = fotoDerStelle(mitFoto({ stelle: 'abus-magtec-produkt', motif: SYSTEM_MOTIV.abus, ratio: '4/3' }, fotos));

  const karten = [
    ...(zylinder
      ? [
          <SystemKarte key="bks" titel="BKS PZ88 Profilzylinder" href="/bks-pz-88" daten={bks} ab={bksAb} foto={bksFoto} bildId={SYSTEM_BILD['bks-pz-88']} wege={BKS_WEGE} />,
          <SystemKarte key="abus" titel="ABUS Magtec.1500" href="/abus-magtec" daten={abus} foto={abusFoto} bildId={SYSTEM_BILD['abus-magtec']} wege={MAGTEC_WEGE} />,
          // Die Karte steht für die Kategorie (Konfigurator), nicht für ein Produkt: daher ihr Kategoriebild K07.
          <ProduktKarte
            key="konfigurator"
            titel="Gleichschließende Zylinder"
            href="/gleichschliessende-zylinder/konfigurator"
            bildId={kategorieBildId('gleichschliessende-zylinder')}
            preis={gzAb == null ? undefined : `ab ${formatCents(gzAb)}`}
            preisHinweis={gzAb == null ? undefined : <div className="relative z-10"><PreisHinweis alle /></div>}
            handlung={
              <ButtonLink href="/gleichschliessende-zylinder/konfigurator" fullWidth prefetch={false}>
                Zusammenstellen
              </ButtonLink>
            }
          />,
          // Schließplan (A-119, V-03): eine Gleichschließung aus dem Plan, ohne Betrag, weil der Preis erst im Plan entsteht.
          ...(schliessplan
            ? [
                <ProduktKarte
                  key="schliessplan"
                  titel={schliessplan.titel}
                  href={schliessplan.href}
                  text={schliessplan.text}
                  preisErsatz={schliessplan.hinweis}
                  bildId={schliessplan.bildId}
                  handlung={
                    <ButtonLink href={schliessplan.href} fullWidth prefetch={false}>
                      {schliessplan.handlung}
                    </ButtonLink>
                  }
                />,
              ]
            : []),
        ]
      : []),
    ...(codeAb === undefined
      ? []
      : [
          // Die Karte steht für die Liste der Codelinien, nicht für ein Produkt: daher ihr Kategoriebild K01 (A-119).
          <ProduktKarte
            key="code"
            titel="Schlüssel nach Code"
            href="/schluessel-nach-code"
            bildId={kategorieBildId('schluessel-nach-code')}
            preis={`ab ${formatCents(codeAb)}`}
            preisHinweis={<div className="relative z-10"><PreisHinweis alle /></div>}
            handlung={
              <ButtonLink href="/schluessel-nach-code" fullWidth prefetch={false}>
                Schlüssel wählen
              </ButtonLink>
            }
          />,
        ]),
    ...artikel.slice(0, 4).map((a) => <ArtikelKachel key={a.id} article={a} />),
  ];
  if (karten.length === 0) return null;

  return (
    <Section labelledBy="direkt-titel" tone={tone} link={link}>
      <SectionHeading id="direkt-titel" title="Direkt bestellen" lead={lead} link={link} />
      <Wischleiste labelledBy="direkt-titel" spalten={4}>
        {karten}
      </Wischleiste>
      {/* Pflichtzusatz zu den Artikelpreisen (R9, G9); ohne Standardartikel steht kein Artikelpreis da. */}
      {artikel.length > 0 && <PreisHinweis alle className="mt-6" />}
    </Section>
  );
}
