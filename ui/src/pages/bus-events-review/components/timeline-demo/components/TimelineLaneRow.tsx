import { FigureFormat } from '@/lib/figureFormat';
import { EventSubject } from '../../../lib/eventSubject';
import { EventTime } from '../../../lib/eventTime';
import { EventWords } from '../../../lib/eventWords';
import type { TimelineLane } from '../lib/interfaces/TimelineLane';
import type { TimelineSegment } from '../lib/interfaces/TimelineSegment';
import { SegmentShape } from './SegmentShape';

// A lane of the timeline (lane): its name and its host, and beside them, or over it in a narrow
// timeline, its segments, each a button that picks the event it began with (onPick), marked while
// it's the one picked (pickedId). Only one segment of the whole timeline is in the Tab order
// (tabStopId), as the arrow keys move between them. A hairline goes through it at each of the
// axis' times (ticks, from 0 to 1).
interface TimelineLaneRowProps {
  lane: TimelineLane;
  ticks: number[];
  pickedId: number | null;
  tabStopId: number | undefined;
  onPick: (id: number) => void;
}

export function TimelineLaneRow({ lane, ticks, pickedId, tabStopId, onPick }: TimelineLaneRowProps) {
  return (
    <div className="grid grid-cols-[168px_minmax(0,1fr)] items-center @max-lg:grid-cols-1">
      <p title={lane.name} className="flex min-w-0 flex-col pr-3 text-small @max-lg:flex-row @max-lg:gap-1.5 @max-lg:pt-1.5">
        <span className="truncate text-foreground">{lane.name}</span>
        {lane.host && <span className="shrink-0 truncate text-muted-foreground">{lane.host}</span>}
      </p>
      <div role="group" aria-label={lane.name} className="relative h-9 @max-lg:h-7">
        {ticks.map((left) => (
          <span key={left} aria-hidden="true" style={{ left: `${left * 100}%` }} className="absolute inset-y-0 w-px bg-divider" />
        ))}
        {lane.segments.map((segment) => (
          <SegmentButton
            key={segment.event.id}
            segment={segment}
            picked={segment.event.id === pickedId}
            tabStop={segment.event.id === tabStopId}
            onPick={() => onPick(segment.event.id)}
          />
        ))}
      </div>
    </div>
  );
}

// A segment's button, at its place in the lane and at least 3px wide, or its icon's 14, which stay
// within the lane at its end. It's as tall as the lane, so a thin one is still easy to hit.
// Picked, it has a near-black outline.
interface SegmentButtonProps {
  segment: TimelineSegment;
  picked: boolean;
  tabStop: boolean;
  onPick: () => void;
}

function SegmentButton({ segment, picked, tabStop, onPick }: SegmentButtonProps) {
  const { event, from, to, ongoing, left, width } = segment;
  const least = event.details.state === undefined ? 14 : 3;
  const lasted = to > from ? `, for ${FigureFormat.seconds((to - from) / 1_000)}${ongoing ? ' so far' : ''}` : '';

  function handleClick() {
    onPick();
  }

  return (
    <button
      type="button"
      data-segment={event.id}
      aria-pressed={picked}
      aria-label={`${EventWords.spoken(event)}, ${EventSubject.nameOf(event) ?? ''}, ${EventTime.toSecond(event.occurredAt)}${lasted}`}
      tabIndex={tabStop ? 0 : -1}
      onClick={handleClick}
      style={{ left: `min(${left * 100}%, calc(100% - ${least}px))`, width: `${width * 100}%`, minWidth: least }}
      className="group/segment absolute inset-y-0 flex cursor-pointer items-center outline-none"
    >
      <span
        className={`flex w-full items-center rounded-[4px] group-focus-visible/segment:outline-2 group-focus-visible/segment:outline-offset-2 group-focus-visible/segment:outline-ring ${picked ? 'outline-2 outline-offset-1 outline-foreground' : ''}`}
      >
        <SegmentShape event={event} />
      </span>
    </button>
  );
}
