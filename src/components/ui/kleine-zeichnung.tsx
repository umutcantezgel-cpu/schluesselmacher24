import { bildAusRegister } from '@/bilder/register';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { cn } from '@/lib/cn';

/*
 * Kleine Zeichnung (DE-01 bis DE-10, Runde 4) neben einem Hinweis oder unter einem Ablauf. Sie steht nur,
 * wenn das Bild im Register ist; sonst bleibt die Stelle wie bisher. Der Rahmen ist durchsichtig, damit der
 * weiße Grund des Freistellers in der Fläche darunter aufgeht (`mix-blend-multiply` im Bildrahmen).
 */
export function KleineZeichnung({
  bildId,
  groesse = 88,
  nurAbSm = true,
  className,
}: {
  bildId: string;
  /** Kantenlänge in px; die Zeichnungen sind für 88 px und mehr gezeichnet. */
  groesse?: number;
  /** Unter 640 px ausblenden, damit schmale Kästen ihren Text behalten. */
  nurAbSm?: boolean;
  className?: string;
}) {
  if (!bildAusRegister(bildId)) return null;
  return (
    <div
      className={cn('shrink-0', nurAbSm && 'hidden sm:block', className)}
      style={{ width: groesse }}
      data-zeichnung={bildId}
    >
      <Bildrahmen
        bildId={bildId}
        ratio="1/1"
        einpassen="contain"
        sizes={`${groesse}px`}
        radius="keiner"
        className="bg-transparent"
      />
    </div>
  );
}
