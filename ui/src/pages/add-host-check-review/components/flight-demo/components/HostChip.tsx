import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { Servers } from '@mynaui/icons-react';

// How long the host waits over the address before it sets off, as the popups fade under
// it, and how long it travels, in ms.
const WAIT_MS = 90;
const TRAVEL_MS = 520;

// The host (name) on its way from the Add a host popup to its row in the sidebar, in
// option C. It shows over the popup's address field (from: its place in the demo's
// window, windowRef), its name over the address as it was typed, as the popups fade
// under it: a white card with a faint edge and a soft shadow, as what floats in the app
// has, of the row's server and name, as wide as the row. Then it travels in a straight
// line to the row (targetRef) over 520ms, setting off quickly and slowing as it comes
// in, as Material's container transform moves an element to its new place, while its
// card fades out over the last half of the way, so what lands is the row's server and
// name, just where the row has them. Then onLanded, for the row to show in its place.
interface HostChipProps {
  name: string;
  from: { left: number; top: number };
  windowRef: RefObject<HTMLDivElement | null>;
  targetRef: RefObject<HTMLDivElement | null>;
  onLanded: () => void;
}

export function HostChip({ name, from, windowRef, targetRef, onLanded }: HostChipProps) {
  const chipRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLSpanElement>(null);
  // The latest onLanded, for the flight to call when it ends.
  const landed = useRef(onLanded);

  useLayoutEffect(() => {
    landed.current = onLanded;
  });

  useEffect(() => {
    const running: Animation[] = [];
    const timer = window.setTimeout(() => {
      const frame = windowRef.current?.getBoundingClientRect();
      const target = targetRef.current?.getBoundingClientRect();
      const chip = chipRef.current;
      if (!frame || !target || !chip) {
        landed.current();
        return;
      }
      const to = `translate(${target.left - frame.left - from.left}px, ${target.top - frame.top - from.top}px)`;
      const travel = chip.animate([{ transform: 'translate(0px, 0px)' }, { transform: to }], {
        duration: TRAVEL_MS,
        easing: 'cubic-bezier(0.2, 0, 0, 1)',
        fill: 'forwards',
      });
      running.push(travel);
      const card = cardRef.current?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: TRAVEL_MS, fill: 'forwards' });
      if (card) running.push(card);
      travel.onfinish = () => landed.current();
    }, WAIT_MS);
    return () => {
      window.clearTimeout(timer);
      for (const animation of running) animation.cancel();
    };
  }, [from, windowRef, targetRef]);

  return (
    <div
      ref={chipRef}
      aria-hidden="true"
      style={{ left: from.left, top: from.top }}
      className="absolute z-30 flex h-9 w-56 animate-in items-center gap-2 rounded-lg pr-3 pl-2.5 text-label text-muted-foreground fade-in-0 zoom-in-95 duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
    >
      <span ref={cardRef} className="absolute inset-0 rounded-[inherit] border border-border-overlay bg-popover shadow-popover" />
      <Servers size={14} className="relative shrink-0" />
      <span className="relative min-w-0 truncate">{name}</span>
    </div>
  );
}
