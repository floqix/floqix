import { useRef, type KeyboardEvent } from 'react';
import type { DemoEvent } from '../../../lib/interfaces/DemoEvent';
import type { TimelineLane } from '../lib/interfaces/TimelineLane';
import { TimelineAxis } from '../lib/timelineAxis';
import { TimelineLanes } from '../lib/timelineLanes';
import { PickedEvent } from './PickedEvent';
import { SegmentShape } from './SegmentShape';
import { TimelineLaneRow } from './TimelineLaneRow';

// The states, with an event that stands for each, for the key to the timeline's shapes.
const KEY: { label: string; event: DemoEvent }[] = [
  ['Running', 'running'],
  ['Requires action', 'requires_action'],
  ['Idle', 'idle'],
  ['Exited', 'exited'],
].map(([label, state]) => ({ label, event: { is: 'event', id: 0, hostId: 0, type: 'SessionStateChangedEvent', occurredAt: 0, details: { state } } }));

// Option D's timeline (lanes, from start to end): what each shape means, the times across the top,
// a lane for each session, and what the segment you've picked says (pickedId, onPick). A click
// picks one, and so do the arrow keys: Left and Right along a lane, Up and Down to the nearest in
// the one beside it, Home and End to its ends. When nothing happened between start and end, it only
// says so.
interface TimelineProps {
  lanes: TimelineLane[];
  start: number;
  end: number;
  pickedId: number | null;
  onPick: (id: number) => void;
}

export function Timeline({ lanes, start, end, pickedId, onPick }: TimelineProps) {
  const lanesRef = useRef<HTMLDivElement>(null);
  const segments = lanes.flatMap((lane) => lane.segments);
  const picked = segments.find((segment) => segment.event.id === pickedId);
  const tabStop = picked ?? lanes[0]?.segments.at(-1);
  const ticks = TimelineAxis.of(start, end);

  function handleKeyDown(event: KeyboardEvent) {
    const from = tabStop?.event.id;
    const next = from === undefined ? undefined : TimelineLanes.beside(lanes, from, event.key);
    if (!next) return;
    event.preventDefault();
    onPick(next.event.id);
    lanesRef.current?.querySelector<HTMLElement>(`[data-segment="${next.event.id}"]`)?.focus();
  }

  if (lanes.length === 0) return <p className="px-4 py-2.5 text-control text-muted-foreground">Nothing happened in that time.</p>;
  return (
    <div className="@container flex flex-col">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 px-4 pt-3 pb-2 text-small text-muted-foreground">
        {KEY.map(({ label, event }) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className="flex w-4 items-center justify-center">
              <SegmentShape event={event} />
            </span>
            {label}
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-[168px_minmax(0,1fr)] px-4 @max-lg:order-1 @max-lg:grid-cols-1 @max-lg:pt-3">
        <div aria-hidden="true" className="relative col-start-2 h-5 text-caption text-muted-foreground tabular-nums @max-lg:col-start-1">
          {ticks.map(({ at, left, label }) => (
            <span key={at} style={{ left: `${left * 100}%` }} className="absolute -translate-x-1/2">
              {label}
            </span>
          ))}
        </div>
      </div>
      <div ref={lanesRef} role="group" aria-label="Timeline of the sessions" onKeyDown={handleKeyDown} className="flex flex-col px-4 pb-3 @max-lg:order-1">
        {lanes.map((lane) => (
          <TimelineLaneRow key={lane.key} lane={lane} ticks={ticks.map(({ left }) => left)} pickedId={pickedId} tabStopId={tabStop?.event.id} onPick={onPick} />
        ))}
      </div>
      <PickedEvent segment={picked} />
    </div>
  );
}
