import type { Metadata } from 'next';

import { ANFRAGE_FORMULAR } from '@/lib/fahrzeuge/anfrage-klassen';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { seoDerSeite } from '@/lib/seo/seiten-seo';
import { FahrzeugAnfrageSeite, seitenMetadata } from '@/components/fahrzeug-anfrage/seiten';
import { KlassenSeitenDaten } from '@/components/seo/seiten-daten';

export async function generateMetadata(): Promise<Metadata> {
  // Eigene kanonische Adresse dieser Seite; noindex nach dem Schalter der Klasse (seitenMetadata).
  return { ...(await seitenMetadata('roller', 'anfrage')), ...seoAdresse(await seoDerSeite(ANFRAGE_FORMULAR['roller'].anfrage), { canonical: ANFRAGE_FORMULAR['roller'].anfrage }) };
}

/** Anfrage der Klasse „roller“ im gemeinsamen Ablauf (FA-KERN-02B); `?reihe=<Kennung>` belegt das Fahrzeug vor (FZ-30). */
export default async function AnfragePage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> } = {}) {
  const suchparameter = await props.searchParams;
  return (
    <>
      <KlassenSeitenDaten klasse="roller" art="anfrage" />
      <FahrzeugAnfrageSeite klasse="roller" suchparameter={suchparameter} />
    </>
  );
}
