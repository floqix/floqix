import { FigureFormat } from '@/lib/figureFormat';
import { EventSubject } from '../../../lib/eventSubject';
import { EventTime } from '../../../lib/eventTime';
import { EventWords } from '../../../lib/eventWords';
import { EventIcon } from '../../EventIcon';
import { EventTitle } from '../../EventTitle';
import type { TimelineSegment } from '../lib/interfaces/TimelineSegment';

// What the timeline says of the segment you've picked (segment), under it: its event, what it's
// about and what it means, when it happened, and how long the state it began lasted. Before you've
// picked one, it says how. In a narrow timeline, whose lanes are taller, it's over them, so it's in
// sight as you pick. It has room for its longest words, so nothing moves as you do.
interface PickedEventProps {
  segment: TimelineSegment | undefined;
}

export function PickedEvent({ segment }: PickedEventProps) {
  if (!segment) {
    return (
      <p className="flex min-h-22 items-center border-t border-border px-4 text-control text-pretty text-muted-foreground @max-lg:min-h-32 @max-lg:border-b">
        Pick a bar, with a click or the arrow keys, to read the event that began it.
      </p>
    );
  }
  const { event, from, to, ongoing } = segment;

  return (
    <div className="flex min-h-22 items-start justify-between gap-4 border-t border-border px-4 py-3 @max-lg:min-h-32 @max-lg:flex-col @max-lg:justify-start @max-lg:gap-1 @max-lg:border-b">
      <span className="flex min-w-0 items-start gap-2">
        <span className="flex h-5 items-center">
          <EventIcon event={event} />
        </span>
        <span className="relative min-w-0 text-control">
          <EventTitle event={event} />
          <span className="block text-pretty text-muted-foreground">
            {EventSubject.nameOf(event) && `${EventSubject.nameOf(event)}. `}
            {EventWords.meaning(event)}
          </span>
        </span>
      </span>
      <span className="shrink-0 text-right text-small text-muted-foreground tabular-nums @max-lg:flex @max-lg:gap-1.5 @max-lg:pl-5.5">
        <span className="block text-foreground">{EventTime.exact(event.occurredAt)}</span>
        {to > from && `for ${FigureFormat.seconds((to - from) / 1_000)}${ongoing ? ' so far' : ''}`}
      </span>
    </div>
  );
}
