import { getCollection, getSettings } from '@/lib/data';
import { erzeugePdf } from '@/lib/pdf/erzeuge-pdf';
import { SCHLIESSPLAN_DATEINAME, schliessplanBlatt } from '@/lib/pdf/schliessplan';
import { bauformenAusKatalog, lieferZeilen, lieferprofilAus, planAusFormular } from '@/lib/projektanfrage/schliessanlage';
import { leseBegrenzt } from '@/lib/server/anfrage-koerper';
import { LIMITS, RATE_LIMIT_MESSAGE, allowRequest } from '@/lib/server/rate-limit';

/**
 * Eigener Schließplan als PDF, schon vor dem Absenden der Anfrage (REQ-37). Der Plan kommt als Formularfeld `plan`
 * im Körper eines POST, nie in der Adresse: Türnamen stehen so in keinem Verlauf und in keinem Protokoll. Der Server
 * prüft ihn mit den Regeln des Konfigurators, speichert nichts und bekommt keine Kontaktdaten.
 */
const KOPF = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };

/** 100 Türen mal 50 Schlüssel bleiben weit darunter; größere Körper lesen wir nicht ein. */
const HOECHSTENS_BYTES = 500_000;

function textAntwort(text: string, status: number) {
  return new Response(text, { status, headers: { ...KOPF, 'content-type': 'text/plain; charset=utf-8' } });
}

export async function POST(request: Request) {
  if (!(await allowRequest(LIMITS.schliessplanPdf))) return textAntwort(RATE_LIMIT_MESSAGE, 429);
  const ungueltig = textAntwort('Der Schließplan ist noch nicht vollständig. Bitte schließen Sie dieses Fenster und prüfen Sie Türen und Schlüssel im Konfigurator.', 400);
  const koerper = await leseBegrenzt(request, HOECHSTENS_BYTES);
  if (koerper === 'zu-gross') return ungueltig;
  try {
    const formular = new Response(koerper, { headers: { 'content-type': request.headers.get('content-type') ?? '' } });
    const feld = await formular.formData().then((daten) => daten.get('plan'), () => null);
    const bauformen = bauformenAusKatalog(await getCollection('cylinderCatalog'));
    const plan = planAusFormular(feld, bauformen);
    if (!plan) return ungueltig;
    const lieferprofil = lieferprofilAus((await getSettings()).keyProfile);
    const lieferung = [
      { name: 'Marke', wert: plan.system ?? 'Keine Angabe' },
      ...lieferZeilen(lieferprofil).map((zeile) => ({ name: zeile.label, wert: zeile.value })),
    ];
    const daten = await erzeugePdf(schliessplanBlatt(plan, { lieferung }));
    return new Response(new Uint8Array(daten), {
      headers: { ...KOPF, 'content-type': 'application/pdf', 'content-disposition': `attachment; filename="${SCHLIESSPLAN_DATEINAME}"` },
    });
  } catch (fehler) {
    console.error('Schließplan-PDF fehlgeschlagen', fehler);
    return textAntwort('Das PDF ließ sich gerade nicht erzeugen. Bitte versuchen Sie es später noch einmal.', 500);
  }
}
