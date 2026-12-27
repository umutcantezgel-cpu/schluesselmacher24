import type { Metadata } from 'next';
import Link from 'next/link';

import { getCodeLines, getPageContent, getRubrik } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { TutorialHinweisSeite } from '@/components/tutorial/tutorial-hinweis-seite';
import { tutorialVerweiseFuer } from '@/lib/tutorials/hinweise';
import { GRUPPE_AUF_ANFRAGE, gruppeLieferbar } from '@/lib/codelinie-texte';
import { PROCESS_LABELS } from '@/lib/navigation';
import type { NavLink } from '@/lib/navigation';
import { ButtonLink } from '@/components/ui/button';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { PageHeader } from '@/components/layout/page-header';
import { FraesAblaufAbschnitt } from '@/components/visual/szenen/fraes-szene';
import { nachweisInWorten } from '@/lib/kundenservice/nachweise';
import { Section, SectionHeading } from '@/components/layout/section';
import { LeistungsWissen } from '@/components/leistung/leistungs-wissen';
import { seitenWissen } from '@/lib/leistungen/wissen';
import { KleineZeichnung } from '@/components/ui/kleine-zeichnung';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { WeiterLinks } from '../artikel/artikel-ansicht';

import { HerstellerKacheln } from './hersteller-kacheln';
import { ShopListe } from './shop-liste';
import { shopDaten } from './shop-daten';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { SchlossFilm } from '@/components/schau/schloss-film';
import { SpaetVorladen } from '@/lib/spaet-vorladen';
import { CODE_ANFRAGE_PFAD } from '@/lib/wege/code-anfrage';
import { CodeAnfrageKnopf } from './code-anfrage-knopf';
import { CodeFundstelleAbschnitt } from './code-fundstelle-abschnitt';
import { CodeSchloesser } from './code-schloesser';
import { anfrageAblauf } from './ablauf';

const ROUTE = 'schluessel-nach-code';

/** Interne Verlinkung am Seitenende — feste Ziele plus gepflegte Ziele aus der Datenschicht. */
const BASE_LINKS: NavLink[] = [
  {
    href: '/schluessel-nach-vorlage',
    label: 'Kein Code vorhanden? Schlüssel nach Vorlage',
    description: 'Mit drei Fotos prüfen wir, ob wir den Schlüssel nachfertigen können.',
  },
  {
    href: '/ratgeber/schluesselcode-finden',
    label: 'Wo finde ich den Schlüsselcode?',
    description: 'Typische Fundstellen auf Schloss, Schlüssel und Unterlagen.',
  },
  {
    href: '/gleichschliessende-zylinder',
    label: 'Mehrere Türen mit einem Schlüssel',
    description: 'Gleichschließende Zylinder selbst zusammenstellen.',
  },
  {
    href: '/rechtliches/versand-und-zahlung',
    label: 'Zahlung und Versand',
    description: 'Welche Versandarten und Zahlungswege zur Verfügung stehen.',
  },
  {
    href: '/shop',
    label: 'Alle Shop-Kategorien',
    description: 'Was Sie bei uns direkt bestellen oder anfragen können.',
  },
];

/** Titel und Beschreibung ohne lieferbares Codeprodukt (A-046, FA-INHALT-03I): nichts ist direkt bestellbar. */
const OHNE_PRODUKTE_SEO = {
  title: 'Schlüssel nach Code anfragen',
  description:
    'Nennen Sie uns den Code auf Ihrem Schloss oder Schlüssel. Wir prüfen, ob wir danach fertigen können, und melden uns. Ihr Originalschlüssel bleibt bei Ihnen.',
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const [page, lines] = await Promise.all([getPageContent(ROUTE), getCodeLines()]);
  // Ohne lieferbares Produkt versprechen Suchergebnis und Strukturdaten keine Bestellung (R4, R8);
  // auch wenn Produkte da sind, aber keines lieferbar ist (wie der Kopf, L-14).
  if (!gruppeLieferbar(lines)) {
    return { ...OHNE_PRODUKTE_SEO, ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }) };
  }
  return {
    title: page?.seo.title ?? 'Schlüssel nach Code bestellen',
    description:
      page?.seo.description
      ?? 'Für Haustür, Briefkasten, Vorhangschloss oder Spind: Code eingeben, Stückzahl wählen, bestellen. '
        + 'Ihr Originalschlüssel bleibt bei Ihnen.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

export default async function SchluesselNachCodePage() {
  // Rubrik dieser Seite: Ziel des Übergangs aus der Hub-Kachel (B-35)
  const rubrik = await getRubrik('schluessel-nach-code');
  const [page, { lines, stamm, hersteller, kategorien }, tutorials] = await Promise.all([
    getPageContent(ROUTE),
    shopDaten(),
    tutorialVerweiseFuer('schluessel-nach-code'),
  ]);

  // Gepflegte interne Links ergänzen die festen Ziele, ohne sie zu doppeln.
  const extraLinks: NavLink[] = (page?.seo.internalLinks ?? []).filter(
    (link) => !BASE_LINKS.some((base) => base.href === link.href),
  );
  const links = [...BASE_LINKS, ...extraLinks];
  // Hersteller und Kategorien als feste Links (Erg. Leitfaden §3): jede Linie mit Hersteller ist auch ohne Suche erreichbar.
  const kategorienMitLinien = kategorien.filter((k) => k.lines.length > 0);
  // Ohne echte Codeprodukte (A-046): ehrlicher Leerzustand mit Code-Anfrage statt Produktliste.
  const ohneProdukte = lines.length === 0;
  // Direktkauf im Kopf nur, wenn mindestens ein Produkt lieferbar ist (FA-INHALT-03I, L-14).
  const direktkauf = gruppeLieferbar(lines);
  // Ablauf mit Kaufschritten (Rubrikdaten) nur beim Direktkauf; sonst die Schritte der Code-Anfrage.
  const ablaufRubrik = direktkauf || !rubrik ? rubrik : { id: rubrik.id, ablauf: anfrageAblauf(rubrik) };

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: '/schluessel-nach-code',
          name: page?.headline ?? 'Schlüssel nach Code',
          description: direktkauf ? page?.seo.description : OHNE_PRODUKTE_SEO.description,
          crumbs: [{ href: '/schluessel-nach-code', label: 'Schlüssel nach Code' }],
        })}
      />

      {/* Ziele des Kopfs erst nach dem großen Moment vorladen (D-044) */}
      <SpaetVorladen ziele={['/schluessel-nach-vorlage']} />

      <PageHeader
        rubrik={rubrik}
        eyebrow={direktkauf ? PROCESS_LABELS.direktkauf.label : 'Auf Anfrage'}
        title={page?.headline ?? 'Schlüssel nach Code'}
        lead={
          ohneProdukte
            ? 'Für Haustür (Profilzylinder, der Schließzylinder im Türschloss), Briefkasten, Vorhangschloss oder Spind: Nennen Sie uns den Code Ihres Schlosses. Wir prüfen ihn und melden uns. Ihr Originalschlüssel bleibt bei Ihnen.'
            : direktkauf
              ? (page?.subline ?? 'Für Haustür (Profilzylinder), Briefkasten, Vorhangschloss oder Spind: Code eingeben, Stückzahl wählen, bestellen.')
              : `Schlüssel für Haustür (Profilzylinder), Briefkasten, Vorhangschloss oder Spind. ${GRUPPE_AUF_ANFRAGE}`
        }
        crumbs={[{ href: '/schluessel-nach-code', label: 'Schlüssel nach Code' }]}
        bereich="schluessel-nach-code"
        actions={
          ohneProdukte ? (
            <CodeAnfrageKnopf size="lg" pfeil>
              Code anfragen
            </CodeAnfrageKnopf>
          ) : direktkauf ? (
            <ButtonLink href="#codelinien" size="lg" pfeil>
              Nach Code bestellen
            </ButtonLink>
          ) : (
            <ButtonLink href="#codelinien" size="lg" pfeil>
              Schlüssel finden
            </ButtonLink>
          )
        }
        bild={{ bildId: 'L16', ratio: '16/9' }}
      >
        {/* Hinweis als Zeile mit Glyphe, ohne Rahmen und Fettung (K-006, E6-BEFUND2-H05, U2) */}
        <div role="note" className="flex max-w-measure items-start gap-3 text-small leading-relaxed text-foreground-muted">
          <GlyphInfo size={18} className="mt-0.5 shrink-0 text-foreground-muted" />
          <div className="min-w-0">
            <p className="text-foreground">Ihr Originalschlüssel bleibt bei Ihnen</p>
            <p className="mt-2">
              Sie müssen Ihren Schlüssel nicht einschicken. Wir fertigen den neuen Schlüssel nur
              nach dem Code, den Sie uns nennen. So können Sie Ihr Schloss weiter benutzen.
            </p>
            <p className="mt-2">
              Kein Code vorhanden?{' '}
              <Link
                href="/schluessel-nach-vorlage"
                prefetch={false}
                className="font-semibold text-accent hover:underline"
              >
                Dann hilft Ihnen Schlüssel nach Vorlage.
              </Link>
            </p>
          </div>
        </div>
      </PageHeader>

      {ohneProdukte ? (
        /* Leerzustand (A-046): Ohne Codeprodukte prüfen wir den Code auf Anfrage. Die Seite sagt nur, was heute gilt (L-15, L-16). */
        <Section id="codelinien" tight labelledBy="trefferliste-titel">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-gutter">
            <div className="min-w-0 lg:col-span-7">
              <SectionHeading
                id="trefferliste-titel"
                title="Code anfragen"
                lead={
                  page?.intro
                  ?? 'Viele Schlösser tragen einen aufgedruckten oder eingeprägten Code. Nach diesem Code fertigen wir den passenden Schlüssel.'
                }
              />
              <div role="note" className="mt-8 flex max-w-measure items-start gap-3 border-t border-border pt-6">
                <GlyphInfo size={18} className="mt-1 shrink-0 text-foreground-muted" />
                <div className="min-w-0">
                  <p className="text-body font-semibold text-foreground">Direkt bestellen können Sie hier derzeit nicht.</p>
                  <p className="mt-2 text-body text-foreground-muted">
                    Wir prüfen Ihren Code auf Anfrage. Nennen Sie uns den Hersteller,
                    den Code genau wie aufgedruckt und die Stückzahl. Drei Fotos Ihres Schlüssels helfen
                    uns, sind aber freiwillig. Außerdem bestätigen Sie, dass Sie den Schlüssel nachmachen lassen dürfen.
                    So schützen wir Ihr Schloss vor Unbefugten. Wir melden uns mit einem Angebot oder einer Rückfrage.
                  </p>
                  <div className="mt-6">
                    <CodeAnfrageKnopf pfeil>
                      Code anfragen
                    </CodeAnfrageKnopf>
                  </div>
                </div>
                <KleineZeichnung bildId="DE-05" groesse={120} className="ml-auto" />
              </div>
            </div>
            <CodeSchloesser className="lg:col-span-5" />
          </div>
        </Section>
      ) : (
        <>
      {/* Herstellerkacheln über der Liste (M3-T01): Startseite › Schlüssel nach Code › Hersteller › Produkt */}
      <HerstellerKacheln hersteller={hersteller} kategorien={kategorienMitLinien} />

      <Section id="codelinien" tight labelledBy="trefferliste-titel">
        <SectionHeading
          id="trefferliste-titel"
          title="Passenden Schlüssel finden"
          lead={
            page?.intro
            ?? 'Suchen Sie nach Anwendung, Schlüsseltyp, Hersteller oder Ihrem Code. Mit den Filtern grenzen Sie '
              + 'die Liste weiter ein.'
          }
        />

        <PreisHinweis alle className="mt-4" />
        <ShopListe lines={lines} hersteller={stamm} className="mt-6" />
        {/* Code passt zu keiner Linie (FA-11-17): die Anfrage steht dauerhaft neben den Produkten. */}
        <p className="mt-6 text-small text-foreground-muted">
          Passt Ihr Code zu keinem Produkt, prüfen wir ihn auf Anfrage:{' '}
          <Link href={CODE_ANFRAGE_PFAD} prefetch={false} className="font-semibold text-accent hover:underline">
            Code anfragen
          </Link>
        </p>
        <CodeSchloesser nebeneinander className="mt-10" />
      </Section>
        </>
      )}

      {/* Fundstelle des Codes mit dem Hinweis zu Briefkästen (REQ-20, REQ-21); die Flächen danach wechseln (K-006) */}
      <CodeFundstelleAbschnitt tone="muted" />

      {/* Der Schlüssel im Schloss: aufgeschnittener Zylinder, der dem Blättern folgt (A-197) */}
      <SchlossFilm
        aktionen={
          direktkauf ? (
            <ButtonLink href="#codelinien" size="lg" pfeil>
              Schlüssel finden
            </ButtonLink>
          ) : (
            <CodeAnfrageKnopf size="lg" pfeil>
              Code anfragen
            </CodeAnfrageKnopf>
          )
        }
      />

      {/* Ablauf aus den Rubrikdaten (G-10, G-11); ohne Direktkauf die Schritte der Anfrage (FA-INHALT-03I).
          Als Fräs-Szene: je Schritt eine Zeichnung, der Nachweis beim Auftrag (R13). */}
      <FraesAblaufAbschnitt
        rubrik={ablaufRubrik}
        tone="default"
        nachweis={rubrik ? nachweisInWorten(rubrik) : undefined}
        titel={direktkauf ? 'Vom Code zum fertigen Schlüssel' : 'Vom Code zur Anfrage'}
        lead={
          direktkauf
            ? undefined
            : 'Heute beginnt alles mit Ihrer Anfrage. Wir prüfen Ihren Code und melden uns mit einem Angebot oder einer Rückfrage.'
        }
        aktion={
          !direktkauf ? (
            <CodeAnfrageKnopf variant="outline">
              Code anfragen
            </CodeAnfrageKnopf>
          ) : (
            <ButtonLink href="#codelinien" variant="outline">
              Schlüssel finden
            </ButtonLink>
          )
        }
      />

      {/* Ton wechselt zum Ablauf darüber (K-006) */}
      <Section tone="muted" tight labelledBy="weiter-titel">
        <SectionHeading
          id="weiter-titel"
          title="Passende Bereiche und Erklärungen"
          lead="Hier geht es weiter, wenn der Code fehlt oder mehrere Türen zusammengehören."
        />
        <SeitenMotiv seite="/schluessel-nach-code" className="mt-8" />

        {/* Tutorial-Hinweis (FA-INHALT-01B): erscheint nur mit veröffentlichtem, zugeordnetem Tutorial. */}
        <TutorialHinweisSeite verweise={tutorials} ort="schluessel-nach-code" className="mt-8 max-w-3xl" />

        {/* Weiterführende Ziele als Textlinks mit Pfeil, ohne Nummern und Icons */}
        <div className="mt-8">
          <WeiterLinks links={links} />
        </div>
      </Section>

      {/* Begriffe, die die Seite selbst nennt, mit dem Satz aus dem Lexikon (A-164) */}
      <LeistungsWissen wissen={seitenWissen('/schluessel-nach-code')} tone="default" />
    </>
  );
}
