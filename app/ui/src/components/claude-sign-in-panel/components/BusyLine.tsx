import type { ReactNode } from 'react';
import { Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';

// What signing Claude in is waiting on or doing (children), in 12px grey after a 16px
// near-black spinner, which turns once a second and holds still under reduced motion.
interface BusyLineProps {
  children: ReactNode;
}

export function BusyLine({ children }: BusyLineProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  return (
    <p className="grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2 text-small-relaxed text-muted-foreground">
      <span className="mt-[1.6px] grid size-4 place-items-center">
        <Spinner ref={spin} size={16} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0 text-foreground" />
      </span>
      <span className="min-w-0">{children}</span>
    </p>
  );
}
