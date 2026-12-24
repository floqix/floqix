import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';

// A graph you can point at to look back in time: what it draws (children), slots readings
// across, the newest at its right edge, and a hairline over the moment pointed at. Which
// moment that is, as how many readings back from the newest (back), or none (undefined),
// belongs to whoever draws the graph, so the same moment can show in several graphs and in
// the figures beside them; pointing at one, and leaving, go to onBackChange. It takes the
// keyboard too: the left and right arrows move through time a reading at a time, Home to
// the oldest, and End or Escape back to now. A screen reader hears it as a slider named
// label, with the moment and what was taken then (words). Of several graphs of the same
// time, one is enough for the keyboard: the others are only for pointing at (pointOnly).
//
// Its look: the hairline 1px, in 28% near-black, full height; keyboard focus shows the
// app's grey outline 2px out.
interface TimeCursorProps {
  label: string;
  words: string;
  slots: number;
  back: number | undefined;
  onBackChange: (back: number | undefined) => void;
  pointOnly?: boolean;
  children: ReactNode;
}

export function TimeCursor({ label, words, slots, back, onBackChange, pointOnly = false, children }: TimeCursorProps) {
  const oldest = slots - 1;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const across = Math.min(1, Math.max(0, (event.clientX - box.left) / Math.max(1, box.width)));
    onBackChange(Math.round((1 - across) * oldest));
  }

  function handlePointerLeave() {
    onBackChange(undefined);
  }

  function handleBlur() {
    onBackChange(undefined);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const from = back ?? 0;
    if (event.key === 'ArrowLeft') onBackChange(Math.min(oldest, from + 1));
    else if (event.key === 'ArrowRight') onBackChange(from <= 1 ? undefined : from - 1);
    else if (event.key === 'Home') onBackChange(oldest);
    else if (event.key === 'End' || (event.key === 'Escape' && back !== undefined)) onBackChange(undefined);
    else return;
    event.preventDefault();
  }

  const slider = {
    role: 'slider',
    tabIndex: 0,
    'aria-label': label,
    'aria-valuemin': -oldest * SessionSimulation.STEP_SECONDS,
    'aria-valuemax': 0,
    'aria-valuenow': -(back ?? 0) * SessionSimulation.STEP_SECONDS,
    'aria-valuetext': `${LoadWords.ago(back ?? 0)}: ${words}`,
  };

  return (
    <div
      {...(pointOnly ? {} : slider)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className="relative cursor-crosshair rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {children}
      {back === undefined ? null : (
        <span aria-hidden="true" style={{ left: `${100 * (1 - back / Math.max(1, oldest))}%` }} className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-resize-line" />
      )}
    </div>
  );
}
