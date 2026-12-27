import type { Metadata } from 'next';
import Link from 'next/link';

import { getBildstellen, getGuides, getPageContent, getRubrik, getRubriken, getSettings, getTutorials, getVehicleMakes } from '@/lib/data';
import { hinweisMitFoto, mitFoto } from '@/components/ui/bildstelle';
import { hinweisMitRegisterbild } from '@/components/ui/bildstelle-register';
import { seoAdresse } from '@/lib/seo/kanonisch';
import type { InfoHint } from '@/lib/types';
import { formatCents } from '@/lib/format';
import { PROCESS_LABELS } from '@/lib/navigation';
import { ratgeberKarten } from '@/lib/ratgeber/karten';
import { PageHeader } from '@/components/layout/page-header';
import { RubrikAblauf } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading } from '@/components/layout/section';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { Accordion } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { KleineZeichnung } from '@/components/ui/kleine-zeichnung';
import { Bildkarte } from '@/components/ui/bildkarte';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { InfoTip } from '@/components/ui/info-tip';
import { KategorieKachel } from '@/components/ui/kategorie-kachel';
import { Wischleiste } from '@/components/ui/wischleiste';
import { Zahlkreis } from '@/components/ui/zahlkreis';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { KEY_KIND_HINT, ON_SITE_HINT, keyKindDescription, keyKindLabel } from '@/components/autoschluessel/key-kinds';
import { SCHLUESSELARTEN_REIHE } from '@/components/autoschluessel/schluesselarten-reihe';
import { anfrageHref } from '@/components/autoschluessel/fahrzeug-ziel';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { AUFBAU_TEILE } from '@/components/visual/generators/autoschluessel-aufbau';
import { standort } from '@/lib/rechtliches/firma';
import { ANZAHLUNG_BEI_BUCHUNG } from '@/lib/autoschluessel-anfrage';
import { PasstDazu } from '@/components/seo/passt-dazu';
import { AutoFilm } from '@/components/schau/auto-film';
import { bildAusRegister } from '@/bilder/register';
import { AUTOSCHLUESSEL_FAQ } from './faq';

/**
 * Kopfbild der Themenwelt: DE-H1, sobald es eingelesen ist. Bis dahin das freigegebene Kopfbild H02 aus der
 * Hero-Familie (Schlüsselfräse mit Autoschlüssel, Negativraum links), statt der leeren dunklen Fläche (A-121).
 */
const KOPF_BILD = bildAusRegister('DE-H1') ? 'DE-H1' : 'H02';

/*
 * Themenwelt Autoschlüssel (Fusionslauf T2, Musterseite; Dokument 09, Abschnitt 3.1): dunkler Kopf mit
 * dem Bild DE-H1, Ablaufkasten mit Eckdaten und Nachweis (R13), acht Leistungen als Bildkarten, Aufbau
 * eines Funkschlüssels, Schlüsselarten, Fahrzeuge, Fragen, Ratgeber und das dunkle Abschlussband.
 * Alle Texte sind Bestand; Werte nur aus den Einstellungen (G9).
 */

const ROUTE = 'autoschluessel';

/** Ziele, die diese Seite schon verlinkt; „Passt dazu“ zeigt sie nicht noch einmal. */
const AUF_DER_SEITE = [
  '/autoschluessel/anfrage', '/autoschluessel/nachmachen', '/autoschluessel/programmieren', '/autoschluessel/kopieren',
  '/autoschluessel/schluesselbart-fraesen', '/autoschluessel/funkschluessel', '/autoschluessel/smart-key',
  '/autoschluessel/fahrzeugoeffnung', '/autoschluessel/schluesselverlust', '/autoschluessel/marken', '/motorradschluessel', '/roller-und-kleinstfahrzeuge',
  '/e-scooter', '/seniorenmobile', '/fahrradschluessel', '/ratgeber/autoschluessel-verloren-was-tun',
  '/ratgeber/unterschied-kopie-und-programmierung', '/schluessel-nach-vorlage', '/service-und-termin/terminstatus',
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Autoschlüssel-Werkstatt in Wetzlar',
    description:
      page?.seo.description
      ?? 'Autoschlüssel nachmachen, programmieren und reparieren in Wetzlar. Wir klären zuerst, '
        + 'was Ihr Fahrzeug braucht. Danach buchen Sie einen festen Termin.',
    ...seoAdresse(page?.seo, { canonical: '/autoschluessel' }),
  };
}

const TRANSPONDER_HINT: InfoHint = {
  title: 'Transponder und Wegfahrsperre',
  body:
    'Im Schlüssel sitzt ein kleiner Chip, der Transponder. Beim Starten fragt das Fahrzeug diesen '
    + 'Chip ab. Passt die Antwort nicht, bleibt die Wegfahrsperre aktiv. Dann springt der Motor nicht '
    + 'an, auch wenn der Bart passt und die Tür aufgeht.',
  figure: {
    stelle: 'autoschluessel-transponder',
    bildId: 'L02',
    motif: 'Makroaufnahme: geöffnetes Schlüsselgehäuse mit sichtbarem Transponder',
    ratio: '3/2',
    note: 'Eigene Werkstattaufnahme, Chip deutlich erkennbar.',
  },
};

const BART_HINT: InfoHint = {
  title: 'Der Schlüsselbart',
  body:
    'Der Bart ist der Teil aus Metall, der ins Schloss passt. Wir fräsen ihn nach einer Vorlage '
    + 'oder nach passenden Fahrzeugdaten. Mit der Elektronik im Schlüssel hat er nichts zu tun.',
  figure: {
    stelle: 'autoschluessel-bart-zeichnung',
    motif: 'Messzeichnung: Schlüsselbart mit Einschnitten und Bezeichnung der Positionen',
    ratio: '3/2',
  },
};

const SMART_KEY_HINT: InfoHint = {
  title: 'Smart Key und Keyless',
  body:
    'Hier erkennt das Fahrzeug den Schlüssel, sobald er in der Nähe ist. '
    + 'Sie öffnen und starten, ohne den Schlüssel in die Hand zu nehmen. Beschaffung und Anlernen '
    + 'sind aufwendiger als bei einem einfachen Funkschlüssel.',
};

interface Topic {
  term: string;
  href: string;
  body: string;
  hint?: InfoHint;
}

interface TopicGroup {
  title: string;
  lead: string;
  topics: Topic[];
}

const TOPIC_GROUPS: TopicGroup[] = [
  {
    title: 'Schlüssel anfertigen',
    lead: 'Wenn Sie einen zusätzlichen oder neuen Schlüssel für Ihr Fahrzeug brauchen.',
    topics: [
      {
        term: 'Autoschlüssel nachmachen',
        href: '/autoschluessel/nachmachen',
        body: 'Ein vollständiger weiterer Schlüssel. Wir fräsen den Bart und lernen die Elektronik an.',
      },
      {
        term: 'Zweitschlüssel',
        href: '/autoschluessel/nachmachen',
        body: 'Ein zusätzlicher Schlüssel, solange noch mindestens einer funktioniert.',
      },
      {
        term: 'Ersatzschlüssel nach Verlust',
        href: '/autoschluessel/nachmachen',
        body: 'Sie haben keinen Schlüssel mehr. Was machbar ist, prüfen wir für jeden Fall einzeln.',
      },
      {
        term: 'Autoschlüssel kopieren',
        href: '/autoschluessel/kopieren',
        body: 'Wir kopieren nur den Bart nach Ihrem Schlüssel. Ohne Elektronik startet die Kopie das Fahrzeug nicht.',
      },
      {
        term: 'Schlüsselbart fräsen',
        href: '/autoschluessel/schluesselbart-fraesen',
        body: 'Wir fräsen den Teil aus Metall nach einer Vorlage oder nach passenden Fahrzeugdaten.',
        hint: BART_HINT,
      },
    ],
  },
  {
    title: 'Elektronik und Programmierung',
    lead: 'Hier geht es darum, dass Ihr Fahrzeug den Schlüssel erkennt.',
    topics: [
      {
        term: 'Programmieren und anlernen',
        href: '/autoschluessel/programmieren',
        body: 'Wir tragen den Schlüssel im Fahrzeug ein. Dafür muss das Fahrzeug vor Ort sein.',
        hint: ON_SITE_HINT,
      },
      {
        term: 'Transponder und Wegfahrsperre',
        href: '/autoschluessel/programmieren',
        body: 'Der Chip im Schlüssel entscheidet, ob der Motor startet.',
        hint: TRANSPONDER_HINT,
      },
      {
        term: 'Funkschlüssel',
        href: '/autoschluessel/funkschluessel',
        body: 'Damit öffnen und schließen Sie per Taste. Der Funk arbeitet getrennt von der Wegfahrsperre.',
      },
      {
        term: 'Smart Key und Keyless',
        href: '/autoschluessel/smart-key',
        body: 'Öffnen und starten, ohne den Schlüssel in die Hand zu nehmen. Planen Sie mehr Vorlauf und mehr Zeit am Fahrzeug ein.',
        hint: SMART_KEY_HINT,
      },
    ],
  },
  {
    title: 'Reparatur und Sonderfälle',
    lead: 'Wenn Ihr Schlüssel nicht mehr richtig funktioniert oder nicht greifbar ist.',
    topics: [
      {
        term: 'Gehäuse, Tasten und Batterie',
        href: '/autoschluessel/funkschluessel',
        body: 'Bei gebrochenem Gehäuse, klemmenden Tasten oder schwacher Batterie. Die vorhandene Elektronik bleibt, wenn sie in das neue Gehäuse passt.',
      },
      {
        term: 'Schlüsselverlust',
        href: '/autoschluessel/schluesselverlust',
        body: 'Prüfen Sie zuerst, was noch vorhanden ist. Beauftragen Sie uns danach. Das spart Zeit.',
      },
      {
        term: 'Fahrzeugöffnung',
        href: '/autoschluessel/fahrzeugoeffnung',
        body: 'Wir öffnen Ihr Fahrzeug, ohne etwas zu beschädigen. Das ist eine eigene Leistung und ersetzt keinen Ersatzschlüssel.',
      },
    ],
  },
];


/** Die acht Leistungen als Bildkarten 4:3 (Dokument 09, Abschnitt 3.1); Titel und Text aus den Begriffen oben. */
const LEISTUNGS_KARTEN: ReadonlyArray<{ term: string; bildId: string }> = [
  { term: 'Autoschlüssel nachmachen', bildId: 'L08' },
  { term: 'Programmieren und anlernen', bildId: 'L09' },
  { term: 'Autoschlüssel kopieren', bildId: 'L06' },
  { term: 'Funkschlüssel', bildId: 'L04' },
  { term: 'Smart Key und Keyless', bildId: 'L12' },
  { term: 'Schlüsselbart fräsen', bildId: 'L10' },
  { term: 'Schlüsselverlust', bildId: 'L11' },
  { term: 'Fahrzeugöffnung', bildId: 'L14' },
];

/** Bilder der vier Schlüsselarten in der Reihenfolge der Reihe (Dokument 12: K15 bis K18). */
const SCHLUESSELART_BILD = ['K15', 'K16', 'K17', 'K18'] as const;

/** Die anderen Fahrzeugklassen mit ihren Bildern (Dokument 12, Abschnitt 3.3: F02 bis F06). */
const ANDERE_FAHRZEUGE = [
  ['motorradschluessel', 'F02'],
  ['roller-und-kleinstfahrzeuge', 'F03'],
  ['e-scooter', 'F04'],
  ['seniorenmobile', 'F05'],
  ['fahrradschluessel', 'F06'],
] as const;

/** Weiterlesen: Wege, die keine Karte und kein Knopf auf dieser Seite schon zeigt. */
const ZUM_NACHLESEN = [
  { href: '/autoschluessel/anfrage', label: 'Termin anfragen', description: 'Kostenlos anfragen, nach der Prüfung Termin buchen' },
  { href: '/autoschluessel/marken', label: 'Marken und Modelle', description: 'Schlüsselarten je Fahrzeug nachschlagen' },
  { href: '/schluessel-nach-vorlage', label: 'Schlüssel nach Vorlage', description: 'Für Schlüssel ohne Fahrzeugbezug' },
  { href: '/service-und-termin/terminstatus', label: 'Terminstatus', description: 'Stand Ihres Auftrags ansehen' },
];

const AUFBAU_TEXTE: Record<number, { text: string; links: { href: string; label: string }[] }> = {
  1: {
    text: 'Der gefräste Bart öffnet die Tür. Zum Starten braucht es meist auch den Transponder.',
    links: [
      { href: '/autoschluessel/schluesselbart-fraesen', label: 'Schlüsselbart fräsen' },
      { href: '/autoschluessel/kopieren', label: 'Autoschlüssel kopieren' },
    ],
  },
  2: {
    text: 'Er meldet den Schlüssel bei der Wegfahrsperre an. Ohne angelernten Transponder startet das Fahrzeug nicht. Zum Anlernen muss das Fahrzeug vor Ort sein.',
    links: [{ href: '/autoschluessel/programmieren', label: 'Programmieren und anlernen' }],
  },
  3: {
    text: 'Der Sender öffnet und schließt das Fahrzeug per Taste.',
    links: [{ href: '/autoschluessel/funkschluessel', label: 'Funkschlüssel' }],
  },
  4: {
    text: 'Bei den meisten Fahrzeugen bleibt die Programmierung beim Batteriewechsel erhalten.',
    links: [{ href: '/autoschluessel/funkschluessel', label: 'Batteriewechsel' }],
  },
  5: {
    text: 'Bei gebrochenem Gehäuse oder klemmenden Tasten bleibt die vorhandene Elektronik erhalten.',
    links: [{ href: '/autoschluessel/funkschluessel', label: 'Gehäuse tauschen' }],
  },
};

const AUFBAU_LEISTUNGEN = AUFBAU_TEILE.map((teil) => ({ ...teil, ...AUFBAU_TEXTE[teil.nr] }));

export default async function AutoschluesselHubPage() {
  // Rubrik dieser Seite: Ziel des Übergangs aus der Hub-Kachel (B-35)
  const rubrik = await getRubrik('autoschluessel');
  const [page, settings, makes, fotos, rubriken, guides, tutorials] = await Promise.all([
    getPageContent(ROUTE),
    getSettings(),
    getVehicleMakes(),
    getBildstellen(),
    getRubriken(),
    getGuides(),
    getTutorials(),
  ]);

  const deposit = formatCents(settings.booking.depositCents);
  const leadDays = settings.booking.leadTimeDays;
  const modelCount = makes.reduce((sum, make) => sum + make.models.length, 0);
  const werkstatt = standort(settings.company)?.city ?? settings.company.city;

  // Der Ablauf kommt aus der Rubrik (G-10, G-11); Anzahlung und Vorlauf setzt er aus den Einstellungen ein.
  const ablaufWerte = { anzahlung: deposit, vorlauf: `${leadDays}\u00a0Tage` };

  // Sichtbarer Kurztext im Seitenkopf, zugleich Beschreibung der Leistung in den Strukturdaten (FA-25-10).
  const kurztext =
    page?.subline
    ?? 'Wir machen Autoschlüssel nach, programmieren und reparieren sie. Sie kommen mit festem Termin in unsere Werkstatt in Wetzlar, gern auch von weiter her.';


  const begriffe = TOPIC_GROUPS.flatMap((group) => group.topics.map((topic) => ({ ...topic, gruppe: group.title })));
  const karten = LEISTUNGS_KARTEN.flatMap(({ term, bildId }) => {
    const topic = begriffe.find((eintrag) => eintrag.term === term);
    return topic ? [{ ...topic, bildId }] : [];
  });
  const weitereBegriffe = begriffe.filter((topic) => !LEISTUNGS_KARTEN.some((karte) => karte.term === topic.term));
  const aufbauFoto = mitFoto(
    {
      stelle: 'autoschluessel-funkschluessel-aufbau',
      motif: 'Funkschlüssel in Einzelteilen: Gehäuse, Platine mit Transponder, Batterie, Bart',
      ratio: '3/2',
    },
    fotos,
  ).bild;
  const andereFahrzeuge = ANDERE_FAHRZEUGE.flatMap(([id, bildId]) => {
    const eintrag = rubriken.find((r) => r.id === id);
    return eintrag && eintrag.status === 'live' ? [{ id, bildId, titel: eintrag.laienname, href: eintrag.ziel }] : [];
  });
  const ratgeber = ratgeberKarten(['R01', 'R02', 'R11'], { guides, tutorials });

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: '/autoschluessel',
          name: page?.headline ?? 'Autoschlüssel',
          service: { name: page?.headline ?? 'Autoschlüssel', description: kurztext },
          description: page?.seo.description,
          crumbs: [{ href: '/autoschluessel', label: 'Autoschlüssel' }],
          faq: page?.faq?.length ? page.faq : AUTOSCHLUESSEL_FAQ,
        })}
      />

      {/* Dunkler Kopf mit Negativraum wie der Hero der Startseite (Fusionslauf T2) */}
      <PageHeader
        art="themenwelt"
        bild={{ bildId: KOPF_BILD }}
        bildAuftritt="iris"
        rubrik={rubrik}
        eyebrow="Themenwelt Autoschlüssel"
        title={page?.headline ?? 'Autoschlüssel'}
        lead={kurztext}
        crumbs={[{ href: '/autoschluessel', label: 'Autoschlüssel' }]}
        haken={[
          PROCESS_LABELS['termin-mit-anzahlung'].label,
          `Werkstatt in ${werkstatt}`,
          `Vorlauf ca. ${leadDays}\u00a0Tage`,
        ]}
        actions={
          <>
            {/* Ein Knopftext je Ziel (E4-JURY-02): wie auf der Startseite */}
            <ButtonLink href="/autoschluessel/anfrage" size="lg" pfeil prefetch={false} className="w-full sm:w-auto">
              Termin anfragen
            </ButtonLink>
            <PfeilLink href="/autoschluessel/marken" variante="sektion">
              Fahrzeug nachschlagen
            </PfeilLink>
          </>
        }
      />

      {/* Ablaufkasten wie auf der Startseite (Dokument 08, Abschnitt 7): Pillen und Knopf links, Eckdaten und Nachweis rechts */}
      <Section id="ablauf" labelledBy="ablauf-titel">
        <div className="grid gap-8 rounded-karte bg-surface-muted p-5 sm:p-8 lg:grid-cols-[minmax(0,609px)_minmax(0,1fr)] lg:gap-12 lg:px-12 lg:py-11">
          <div>
            <h2 id="ablauf-titel" className="text-headline font-bold text-foreground">
              So läuft Ihr Auftrag ab
            </h2>
            <p className="mt-3 text-lead text-foreground-muted">
              {page?.intro ?? 'Wir klären zuerst, was Ihr Fahrzeug braucht. Dann nennen wir Ihnen den verbindlichen Preis. Erst danach buchen Sie einen Termin.'}{' '}
              Ihre Eingaben bleiben erhalten, wenn Sie zwischendurch abbrechen.
            </p>
            {rubrik?.status === 'live' && <RubrikAblauf rubrik={rubrik} werte={ablaufWerte} className="mt-6" />}
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
              <ButtonLink href="/autoschluessel/anfrage" size="lg" pfeil className="w-full sm:w-auto">
                Termin anfragen
              </ButtonLink>
              <PfeilLink href="/autoschluessel/marken" variante="sektion">
                Fahrzeug nachschlagen
              </PfeilLink>
            </div>
          </div>
          <div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {[
                { label: ANZAHLUNG_BEI_BUCHUNG, wert: deposit },
                { label: 'Vorlauf', wert: `ca. ${leadDays}\u00a0Tage` },
                { label: 'Werkstatt', wert: werkstatt },
              ].map((feld) => (
                <div key={feld.label}>
                  <dt className="text-caption font-semibold text-foreground-muted">{feld.label}</dt>
                  <dd className="mt-1 text-title font-bold tabular-nums text-foreground">{feld.wert}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-small text-foreground-muted">
              {/* Wortlaut wie vor dem Fusionslauf (G9: Zahlungsaussagen bleiben, nur die Gestalt ist neu). */}
              Die Anzahlung beträgt in der Regel <span className="tabular-nums text-foreground">{deposit}</span>. Sie wird
              vollständig auf den Gesamtpreis angerechnet. Bis zum Termin vergehen etwa{' '}
              <span className="tabular-nums text-foreground">{leadDays}</span>
              {'\u00a0'}Tage, weil wir den passenden Schlüssel erst beschaffen. Bei manchen Fahrzeugen und Leistungen
              können andere Werte gelten. Sie sehen sie im Ablauf, bevor Sie verbindlich buchen.
            </p>
            <div data-nachweis="">
              <Alert tone="nachweis" title="Berechtigung nachweisen" className="mt-6 bg-surface" bild={<KleineZeichnung bildId="DE-10" className="ml-auto self-center" />}>
                Zum Termin zeigen Sie uns Ihren Ausweis und den Fahrzeugschein. Steht das Fahrzeug nicht auf Ihren
                Namen, brauchen wir zusätzlich eine Vollmacht des Halters.
              </Alert>
            </div>
          </div>
        </div>
      </Section>

      {/* Leistungen: acht Bildkarten 4:3, mobil als Wischleiste; die Infotipps bleiben an ihren Begriffen */}
      <Section tone="muted" id="leistungen" labelledBy="leistungen-titel">
        <SectionHeading
          id="leistungen-titel"
          title="Von Anlernen bis Zweitschlüssel"
          lead="Die Begriffe werden oft verwechselt. Hier steht, was jeder Begriff meint. Jede Karte führt zur passenden Leistung."
        />
        <Wischleiste labelledBy="leistungen-titel" spalten={4}>
          {karten.map((karte) => (
            <Bildkarte
              key={karte.term}
              titel={karte.term}
              href={karte.href}
              text={karte.body}
              kicker={karte.gruppe}
              bildId={karte.bildId}
              format="4/3"
              sizes="(min-width: 1024px) 284px, 293px"
              hinweis={karte.hint ? <InfoTip hint={hinweisMitRegisterbild(hinweisMitFoto(karte.hint, fotos))} /> : undefined}
            />
          ))}
        </Wischleiste>
        {weitereBegriffe.length > 0 && (
          <div className="mt-12">
            <h3 className="text-title font-bold text-foreground">Weitere Begriffe</h3>
            <ul className="mt-4 grid gap-x-gutter gap-y-5 md:grid-cols-2">
              {weitereBegriffe.map((topic) => (
                <li key={topic.term}>
                  <div className="flex items-center gap-1.5">
                    <PfeilLink href={topic.href} variante="sektion">
                      {topic.term}
                    </PfeilLink>
                    {topic.hint && <InfoTip hint={hinweisMitRegisterbild(hinweisMitFoto(topic.hint, fotos))} />}
                  </div>
                  <p className="text-body text-foreground-muted">{topic.body}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      {/* Aufbau eines Funkschlüssels: Der Schlüssel zerlegt sich beim Blättern (A-197), darunter Bild L05 links und die
          Teile als Liste rechts (Dokument 09, Abschnitt 3.1) */}
      <div id="aufbau" className="scroll-mt-0 bg-surface">
        <AutoFilm
          titelId="aufbau-titel"
          titel="Was in Ihrem Autoschlüssel steckt"
          lead="Ein Autoschlüssel hat zwei Teile, den Bart aus Metall und die Elektronik. Wir betrachten beide getrennt. Davon hängen Aufwand, Termin und Preis ab."
        />
      </div>
      <Section tight labelledBy="aufbau-titel">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,609px)_minmax(0,1fr)] lg:items-start lg:gap-12">
          <Bildrahmen bildId="L05" foto={aufbauFoto} ratio="3/2" sizes="(min-width: 1024px) 609px, 100vw" />
          <ol className="space-y-5">
            {AUFBAU_LEISTUNGEN.map((teil) => (
              <li key={teil.nr} className="flex gap-4">
                <Zahlkreis n={teil.nr} />
                <div className="min-w-0">
                  <h3 className="text-body font-semibold text-foreground">{teil.name}</h3>
                  <p className="mt-1 text-body text-foreground-muted">{teil.text}</p>
                  <p className="flex flex-wrap gap-x-6">
                    {teil.links.map((link) => (
                      <PfeilLink key={link.label} href={link.href}>
                        {link.label}
                      </PfeilLink>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-8 max-w-[797px] text-body text-foreground-muted">
          Jedes Teil kann einzeln ausfallen. Deshalb grenzen wir die Ursache ein, bevor wir etwas tauschen.
        </p>
      </Section>

      {/* Schlüsselarten: vier Kacheln K15 bis K18, darunter Keyless und die Erklärung (Dokument 09, Abschnitt 3.1) */}
      <Section tone="muted" id="schluesselarten" labelledBy="schluesselarten-titel">
        <SectionHeading id="schluesselarten-titel" title="Welche Schlüsselart Sie haben" lead={KEY_KIND_HINT.body} />
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {SCHLUESSELARTEN_REIHE.map(({ art }, index) => (
            <li key={art}>
              <Bildrahmen bildId={SCHLUESSELART_BILD[index]} ratio="4/3" sizes="(min-width: 1024px) 284px, 50vw" className="bg-surface" />
              <h3 className="mt-3 text-body font-semibold text-foreground">{keyKindLabel(art)}</h3>
              <p className="mt-1 text-small text-foreground-muted">{keyKindDescription(art)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[797px] text-body text-foreground-muted">
          <span className="font-semibold text-foreground">{keyKindLabel('keyless')}: </span>
          {keyKindDescription('keyless')}
        </p>
      </Section>

      {/* Fahrzeuge: Marken als Textkacheln ohne Embleme (R12), die anderen Fahrzeugklassen als Kacheln F02 bis F06 */}
      <Section labelledBy="fahrzeuge-titel" link={{ href: '/autoschluessel/marken', label: 'Alle Marken' }}>
        <SectionHeading
          id="fahrzeuge-titel"
          title="Was für Ihre Marke und Ihr Modell gilt"
          lead={`Für ${makes.length} Marken und ${modelCount} Modelle zeigen wir, welche Schlüsselarten es gibt. Sie sehen auch, ob das Fahrzeug zum Anlernen in die Werkstatt muss.`}
          link={{ href: '/autoschluessel/marken', label: 'Alle Marken' }}
        />
        <ul className="grid grid-cols-2 gap-kachel sm:grid-cols-3 lg:grid-cols-6">
          {makes.slice(0, 12).map((make) => (
            <li key={make.id}>
              <Link
                href={`/autoschluessel/marken/${make.slug}`}
                className="flex min-h-[52px] items-center rounded-feld border border-border bg-surface px-4 text-body font-semibold text-foreground transition-colors duration-quick hover:border-accent hover:text-accent"
              >
                {make.name}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          {/* Ausweg wie auf Markenübersicht und Markenseite (FA-KERN-02B); der Block selbst steht dort. */}
          <PfeilLink href={anfrageHref()} variante="sektion">
            Fahrzeug nicht gefunden?
          </PfeilLink>
        </div>
        {andereFahrzeuge.length > 0 && (
          <div className="mt-12">
            <h3 id="andere-fahrzeuge" className="text-title font-bold text-foreground">
              Schlüssel für andere Fahrzeuge
            </h3>
            <ul aria-labelledby="andere-fahrzeuge" className="mt-4 grid grid-cols-2 gap-kachel md:grid-cols-3 lg:grid-cols-5 lg:gap-6">
              {andereFahrzeuge.map((f) => (
                <li key={f.id}>
                  <KategorieKachel titel={f.titel} href={f.href} bildId={f.bildId} format="4/3" ueberschrift="h3" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      {/* Fragen */}
      <Section tone="muted" labelledBy="fragen-titel">
        <SectionHeading id="fragen-titel" title="Was vor dem Auftrag meist offen ist" />
        <Accordion items={page?.faq?.length ? page.faq : AUTOSCHLUESSEL_FAQ} className="max-w-[797px]" />
      </Section>

      {/* Ratgeber R01, R02 und R11 (Dokument 09, Abschnitt 3.1) */}
      {ratgeber.length > 0 && (
        <Section labelledBy="ratgeber-titel" link={{ href: '/ratgeber', label: 'Alle Ratgeber' }}>
          <SectionHeading id="ratgeber-titel" title="Ratgeber" link={{ href: '/ratgeber', label: 'Alle Ratgeber' }} />
          <Wischleiste labelledBy="ratgeber-titel" spalten={3}>
            {ratgeber.map((karte) => (
              <Bildkarte
                key={karte.href}
                variante="ratgeber"
                bildId={karte.bildId}
                kicker={karte.kicker}
                titel={karte.titel}
                href={karte.href}
                text={karte.text}
              />
            ))}
          </Wischleiste>
        </Section>
      )}

      {/* Zum Nachlesen: Textlinks mit Pfeil, ohne Augenbraue */}
      <Section tone="muted" tight labelledBy="nachlesen-titel">
        <SectionHeading id="nachlesen-titel" title="Zum Nachlesen" lead="Weitere Seiten zum Thema Autoschlüssel." />
        <ul className="grid gap-x-gutter gap-y-4 md:grid-cols-2">
          {ZUM_NACHLESEN.map((link) => (
            <li key={link.href}>
              <PfeilLink href={link.href} variante="sektion">
                {link.label}
              </PfeilLink>
              <p className="text-small text-foreground-muted">{link.description}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Verweisliste aus den Daten: eigene Links und Gegenrichtung (FA-SEO-01C) */}
      {/* Ohne die Ziele, die diese Seite schon zeigt (Leistungen, Fahrzeugklassen, „Zum Nachlesen“). */}
      <PasstDazu pfad={`/${ROUTE}`} eigene={page?.seo.internalLinks} ausser={AUF_DER_SEITE} />

      <AbschlussBand settings={settings} anfrage={{ href: '/autoschluessel/anfrage', label: 'Termin anfragen' }} />
    </>
  );
}
