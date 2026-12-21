import { InView } from '@/components/visual/motion/in-view';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { cn } from '@/lib/cn';

export interface MassleisteProps {
  className?: string;
}

/**
 * Maßleiste über der ersten Zwischenüberschrift eines Ratgebers (zwischen den Abschnitten trennt die Profillinie): eine Haarlinie wie ein Lineal mit kleinen Teilstrichen und
 * einem längeren Strich am Anfang, ohne Zahlen (Meide-Liste: keine Zähler). Beim ersten Erscheinen zieht sie sich
 * von links nach rechts auf (`scaleX`, 600 ms, nur `transform`). Ruhig, bei „Bewegung reduzieren“ und ohne
 * JavaScript steht sie sofort ganz da (Stil in `massleiste.css`). Dekorativ, darum `aria-hidden`; die Überschrift
 * darunter trägt die Information.
 */
export function Massleiste({ className }: MassleisteProps) {
  return (
    <InView kennung="B-39" className={cn('sm24-massleiste h-3 w-full text-accent', className)}>
      <div aria-hidden="true" className="sm24-massleiste-zug relative h-full w-full" style={motionStyle(0, 0.6)}>
        <span className="absolute inset-x-0 bottom-0 h-px bg-current" />
        <span className="absolute inset-x-0 bottom-0 h-1.5 bg-[repeating-linear-gradient(90deg,currentColor_0_1px,transparent_1px_8px)]" />
        <span className="absolute bottom-0 left-0 h-3 w-px bg-current" />
      </div>
    </InView>
  );
}
