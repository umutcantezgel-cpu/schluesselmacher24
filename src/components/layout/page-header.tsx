import type { ReactNode } from 'react';
import Image from 'next/image';
import { bildAusRegister } from '@/bilder/register';
import { RubrikAnkunft } from '@/components/rubrik/rubrik-ankunft';
import { HeroBild } from '@/components/layout/hero-bild';
import { Bildrahmen, type BildrahmenProps } from '@/components/ui/bildrahmen';
import { IrisReveal } from '@/components/visual/motion/iris-reveal';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import type { AreaKey, Rubrik } from '@/lib/types';
import { cn } from '@/lib/cn';
import { mitWortfugen } from '@/lib/wortfugen';
import { Breadcrumbs, type Crumb } from './breadcrumbs';

/*
 * Seitenkopf des Fusionslaufs (Dokument 09, Abschnitt 2.3; Fusionsauftrag T2 und T3).
 * - `erzaehl` (Leistungsseite): links Themenzeile, H1, Lead, bis drei Haken, ein Hauptknopf und ein
 *   Textlink; rechts das Kopfbild (609 / 503 px). Mobil: Brotkrumen, Bild, Text. Ohne Bild bis 797 px.
 * - `themenwelt`: dunkler Kopf mit Negativraum; das Bild der Hero-Familie (DE-H2 bis DE-H7) liegt ab 768 px als
 *   Fläche dahinter, am Telefon als Streifen darunter. Ohne freigegebenes Bild bleibt die dunkle Fläche.
 * - `arbeit`: ruhig und kompakt für Abläufe, Warenkorb, Kasse und Rechtstexte, ohne Bild.
 * Kein Fach-Icon, keine Profillinie, keine Mono-Augenbraue, keine Einblendung, kein Rand.
 */

/** Kopfbild: Echtfoto (Bildstelle, Medien) vor Bild-ID aus dem Register; fehlt beides, zeigt der Rahmen den Platzhalter. */
export interface KopfBild {
  bildId?: string;
  foto?: BildrahmenProps['foto'];
  /** Format der Bildstelle (Dokument 09, Abschnitt 2.3). */
  ratio?: '4/3' | '3/2' | '16/9';
}

export interface PageHeaderProps {
  /**
   * Themenzeile über der H1: Prozess („Direkt kaufen“, „Geführte Anfrage“) oder Kennung, in normaler
   * Schreibung, ohne Mono und Versalien (A-092-27).
   */
  eyebrow?: string;
  title: string;
  lead?: string;
  /** Zusatzklassen der Einleitung, etwa `korb-leer:hidden` im Leerzustand von Warenkorb und Kasse. */
  leadClassName?: string;
  crumbs?: Crumb[];
  /** Aktionen: ein Hauptknopf, daneben höchstens ein Textlink (Dokument 09, Abschnitt 2.3). */
  actions?: ReactNode;
  /** Zusatzinhalt unter dem Text, z. B. Eckdaten. */
  children?: ReactNode;
  /** @deprecated Kein Fach-Icon mehr im Kopf (Dokument 09, Abschnitt 4); die Angabe ändert nichts. */
  bereich?: AreaKey;
  /**
   * Rubrik dieser Seite (Ziel einer Hub-Kachel, B-35): Nach dem Tipp im Hub liegt der Fokus auf der h1.
   * Nur für Rubriken mit Status „live“. Ein Fach-Icon zeichnet der Kopf nicht mehr.
   */
  rubrik?: Pick<Rubrik, 'id' | 'icon' | 'status'> | null;
  /** `erzaehl` (Standard): Leistungskopf; `themenwelt`: dunkler Kopf; `arbeit`: kompakt ohne Bild. */
  art?: 'erzaehl' | 'arbeit' | 'themenwelt';
  /** Kopfbild (Leistungsseite) bzw. Bild der Hero-Familie (Themenwelt). */
  bild?: KopfBild;
  /** Bis drei Haken aus belegten Seitendaten, keine Werbesätze (R4). */
  haken?: string[];
  /** Funktionszeichnung, die als Funktion bleibt (Dokument 09, Abschnitt 4); steht, wenn kein Bild gesetzt ist. */
  funktion?: ReactNode;
  /**
   * Auftritt des Kopfbildes (Motion-Paket M6): `iris` öffnet es beim ersten Bild als Blende (B-49), in der
   * Bildspalte wie im dunklen Themenwelt-Kopf (Bild der Hero-Familie, etwa DE-H1 bis DE-H5).
   */
  bildAuftritt?: 'iris';
  /**
   * @deprecated Kopfzeichnung des alten Kopfes. Steht nur noch, bis die Route auf `bild` oder `funktion`
   * umgestellt ist (Dokument 09, Abschnitt 6: jeder Zwischenstand bleibt lauffähig).
   */
  visual?: ReactNode;
  /** @deprecated Ohne Wirkung; mobil steht ein Bild immer vor dem Text, eine Zeichnung danach. */
  handlungZuerst?: boolean;
  /**
   * Werkstatt-Rätsel (A-190, `WerkstattRaetsel`) neben dem Text: Text und Rätsel teilen die Breite im goldenen Schnitt
   * (1,618 : 1), am Telefon steht das Rätsel unter dem Text. Nur für Köpfe ohne Bild und ohne Zeichnung auf
   * Übersichtsseiten, nie in Abläufen (DESIGN.md, Werkstatt-Spiel).
   */
  raetsel?: ReactNode;
}

/** Anzeigebreiten des Kopfbilds (Dokument 09, Abschnitt 2.3). */
const KOPFBILD_SIZES = '(min-width: 1024px) 503px, 100vw';

/**
 * Am Telefon steht das Kopfbild flach (2:1), damit Überschrift, Einleitung und Hauptknopf in den ersten
 * Bildschirm passen: In 4:3 stand der Knopf bei 390 × 844 px auf 20 Seiten an oder unter der Aktionsleiste (A-177).
 */
const KOPFBILD_TELEFON = 'max-md:aspect-[2/1]';

/**
 * Lange Köpfe (Titel und Einleitung zusammen ab 175 Zeichen, auch nach Pflege im Admin) schoben den Knopf trotzdem
 * halb unter die Leiste: 6 von 44 Seiten mit Kopfbild, alle ab 179 Zeichen; bis 167 Zeichen blieben mindestens 27 px
 * Luft. Dort steht das Bild am Telefon 3:1, 56 px flacher (A-177).
 */
const KOPFBILD_TELEFON_FLACH = 'max-md:aspect-[3/1]';
const LANGER_KOPF = 175;

/** Sichtbare Länge: Wortverbinder und weiche Trennstriche (`namenZusammen`, `mitWortfugen`) zählen nicht mit. */
const sichtbareLaenge = (text = '') => text.replace(/[\u00ad\u2060]/g, '').length;

function Haken({ punkte }: { punkte: string[] }) {
  return (
    <ul className="mt-6 space-y-2">
      {punkte.slice(0, 3).map((punkt) => (
        <li key={punkt} className="flex items-start gap-2.5 text-body text-foreground">
          <GlyphHaken size={20} aria-hidden="true" className="mt-[3px] shrink-0 text-accent" />
          <span>{punkt}</span>
        </li>
      ))}
    </ul>
  );
}

/** Einheitlicher Seitenkopf für alle Bereiche. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  leadClassName,
  crumbs,
  actions,
  children,
  rubrik,
  art = 'erzaehl',
  bild,
  haken,
  funktion,
  visual,
  bildAuftritt,
  raetsel,
}: PageHeaderProps) {
  const ankunft = rubrik && rubrik.status === 'live' && art !== 'arbeit' ? rubrik : null;
  const titelGroesse = art === 'themenwelt' ? 'text-display' : art === 'arbeit' ? 'text-headline' : 'text-seitentitel';

  const text = (
    <>
      {eyebrow && <p className="mb-3 text-caption font-semibold text-accent">{eyebrow}</p>}
      <h1
        id={ankunft ? 'seiten-titel' : undefined}
        tabIndex={ankunft ? -1 : undefined}
        className={cn('text-balance font-bold text-foreground focus:outline-hidden md:hyphens-none', titelGroesse)}
      >
        {/* Wörter ab 16 Zeichen passen am Telefon nicht in eine Titelzeile; sie trennen an der Wortfuge
            („Mehrfach-verriegelungen“ statt „Mehrfachver-riegelungen“, A-177). Kürzere bleiben unverändert. Ab md
            schaltet hyphens: none die Fugen ab, dort rutscht ein langes Wort wie bisher ganz in die nächste Zeile. */}
        {mitWortfugen(title, 16)}
      </h1>
      {ankunft && <RubrikAnkunft rubrikId={ankunft.id} titelId="seiten-titel" />}
      {lead && (
        // Am Telefon trennt die Einleitung lange Wörter („Wohnungseingangstüren“), sonst bleibt am Zeilenende ein
        // Loch von einer halben Zeile (A-177); ab md reicht die Breite.
        <p
          className={cn(
            'mt-4 max-w-[38rem] text-pretty text-foreground-muted max-md:hyphens-auto max-md:[hyphenate-limit-chars:10_4_4]',
            art === 'arbeit' ? 'text-body' : 'text-lead',
            leadClassName,
          )}
        >
          {lead}
        </p>
      )}
      {haken && haken.length > 0 && <Haken punkte={haken} />}
      {actions && (
        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
          {actions}
        </div>
      )}
      {children && <div className="mt-8">{children}</div>}
    </>
  );

  if (art === 'themenwelt') {
    // Ab 768 px liegt das Bild als Fläche hinter dem Text und hält die linke Seite frei. Am Telefon ist dafür kein Platz:
    // Dort steht es als eigener Streifen unter dem Text und wächst weich aus dem dunklen Grund, nichts liegt darüber.
    const registerbild = bild?.bildId ? bildAusRegister(bild.bildId) : undefined;
    const mitFlaeche = Boolean(bild?.foto ?? registerbild);
    return (
      <header className="flaeche-dunkel relative isolate flex flex-col overflow-hidden">
        {mitFlaeche ? (
          <div className="relative order-last aspect-[3/2] w-full max-md:[mask-image:linear-gradient(transparent,black_38.2%)] md:absolute md:inset-0 md:-z-10 md:aspect-auto">
            {bild?.foto ? (
              // Ein Foto der Bildstelle (vom Betrieb hochgeladen) geht dem Bild der Hero-Familie vor, wie beim Kopfbild
              // der Leistungsseite. Es trägt keinen geplanten Negativraum, darum dunkelt ein Verlauf die Textseite ab.
              <>
                <Image
                  src={bild.foto.url}
                  alt={bild.foto.alt}
                  fill
                  sizes="100vw"
                  loading="eager"
                  fetchPriority="high"
                  className="object-cover object-[right_center]"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/20 max-md:hidden" />
              </>
            ) : bild?.bildId && bildAuftritt === 'iris' ? (
              <IrisReveal sofort className="absolute inset-0">
                <HeroBild bildId={bild.bildId} />
              </IrisReveal>
            ) : bild?.bildId ? (
              <HeroBild bildId={bild.bildId} />
            ) : null}
            {!bild?.foto && registerbild?.symbolbild ? (
              <p className="absolute bottom-3 right-rand text-caption text-foreground-muted">Symbolbild</p>
            ) : null}
          </div>
        ) : null}
        <div className={cn('shell pt-2 lg:min-h-[520px] lg:pb-20', mitFlaeche ? 'pb-2 md:pb-12' : 'pb-12')}>
          {crumbs && crumbs.length > 0 && <Breadcrumbs crumbs={crumbs} className="mb-2 md:mb-6 lg:mb-12" />}
          <div className="max-w-[695px]">{text}</div>
        </div>
      </header>
    );
  }

  const mitBild = art === 'erzaehl' && Boolean(bild);
  const kopfbildTelefon = sichtbareLaenge(title) + sichtbareLaenge(lead) >= LANGER_KOPF ? KOPFBILD_TELEFON_FLACH : KOPFBILD_TELEFON;
  const zeichnung = art === 'erzaehl' && !mitBild ? (funktion ?? visual) : null;
  const mitSpalte = mitBild || Boolean(zeichnung);
  const mitKrumen = crumbs !== undefined && crumbs.length > 0;
  const mitRaetsel = Boolean(raetsel) && !mitSpalte;

  return (
    <header className="bg-surface">
      {/* Ohne Brotkrumen hält der Kopf oben selbst Abstand, den sonst die Krumenzeile schafft; sonst klebt der Titel
          an der Kopfzeile (/suche, A-177). */}
      <div
        className={cn(
          'shell',
          mitKrumen ? 'pt-2' : 'pt-8 lg:pt-12',
          art === 'arbeit' ? 'pb-6 lg:pb-10' : 'pb-6 lg:pb-14',
        )}
      >
        {mitKrumen && <Breadcrumbs crumbs={crumbs} className="mb-2 lg:mb-4" />}
        {mitSpalte ? (
          // `sm24-kopf-raster`: Telefon quer stellt das Bild neben den Text (globals.css, A-177). Das Bild steht im HTML
          // vor dem Text (Reihenfolge am Telefon) und hat daneben eine feste Rasterzelle: Mit `order` saß es, solange der
          // Text noch nicht eingetroffen war, kurz links und sprang dann nach rechts (CLS 0,136).
          <div className="sm24-kopf-raster grid gap-6 lg:grid-cols-[minmax(0,609px)_minmax(0,503px)] lg:items-center lg:justify-between lg:gap-x-16">
            {mitBild && bild ? (
              bildAuftritt === 'iris' ? (
                <IrisReveal sofort className="sm24-kopf-bild lg:col-start-2 lg:row-start-1">
                  <Bildrahmen
                    bildId={bild.bildId}
                    foto={bild.foto}
                    ratio={bild.ratio ?? '4/3'}
                    sizes={KOPFBILD_SIZES}
                    lcp
                    className={kopfbildTelefon}
                  />
                </IrisReveal>
              ) : (
                <div className="sm24-kopf-bild lg:col-start-2 lg:row-start-1">
                  <Bildrahmen
                    bildId={bild.bildId}
                    foto={bild.foto}
                    ratio={bild.ratio ?? '4/3'}
                    sizes={KOPFBILD_SIZES}
                    lcp
                    className={kopfbildTelefon}
                  />
                </div>
              )
            ) : null}
            <div className="min-w-0 lg:order-1">{text}</div>
            {zeichnung ? <div className="min-w-0 lg:order-2">{zeichnung}</div> : null}
          </div>
        ) : mitRaetsel ? (
          // Goldener Schnitt: Text 1,618 Teile, Rätsel 1 Teil; das Rätsel steht mittig zur Höhe des Texts (A-190).
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.618fr)_minmax(0,1fr)] lg:items-center lg:gap-x-16">
            <div className="min-w-0">{text}</div>
            {raetsel}
          </div>
        ) : (
          <div className="max-w-[797px]">{text}</div>
        )}
      </div>
    </header>
  );
}
