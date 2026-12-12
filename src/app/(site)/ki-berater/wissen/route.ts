import { gedaechtnis } from '@/lib/berater/gedaechtnis';
import { seiteneinleitungen, seitenfragen } from '@/lib/berater/seitenfragen';
import { getCollection, getGuides, getRubriken, getServicePages, getSettings, getTutorials, getVehicleMakes } from '@/lib/data';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';

/**
 * Gedächtnis des KI-Beraters (A-141): alle Karten als JSON. Nur die Seite /ki-berater lädt es, einmal je Besuch;
 * so trägt nicht jede Seite das Wissen im Voraus mit (der Fußverweis lädt die Seite vor). Gesucht wird im
 * Browser, keine Frage geht an den Server. Dieselben Quellen wie die Seiten selbst: Rubriken, Leistungen,
 * Ratgeber, Anleitungen, Automarken, Artikel und Einstellungen, dazu Lexikon, Normen, Kundenservice und die
 * häufigen Fragen und die Einleitungen der Wegseiten.
 * Statisch erzeugt; nach Änderungen im Backend erneuert ihn revalidatePath('/', 'layout') wie den Suchindex.
 */
export const dynamic = 'force-static';

export async function GET() {
  const [settings, artikel, rubriken, leistungen, ratgeber, anleitungen, marken, fragen, seiten] = await Promise.all([
    getSettings(),
    getCollection('standardArticles'),
    getRubriken(),
    getServicePages(),
    getGuides(),
    getTutorials(),
    getVehicleMakes(),
    seitenfragen(),
    seiteneinleitungen(),
  ]);
  const karten = gedaechtnis({
    settings,
    artikel,
    rubriken,
    leistungen,
    ratgeber,
    anleitungen,
    marken,
    zahlarten: onlineZahlarten(),
    seitenfragen: fragen,
    seiten,
  });
  return Response.json({ karten }, { headers: { 'X-Robots-Tag': 'noindex' } });
}
