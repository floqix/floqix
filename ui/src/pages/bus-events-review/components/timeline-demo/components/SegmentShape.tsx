import { EventIcon } from '../../EventIcon';
import type { DemoEvent } from '../../../lib/interfaces/DemoEvent';

// How each state looks on the timeline, by its shape as well as its colour: running is a solid bar,
// requires action a hollow one, idle a thin line, and exited an upright line.
const SHAPES: Record<string, string> = {
  running: 'h-3 w-full min-w-[3px] rounded-[3px] bg-working',
  requires_action: 'h-3 w-full min-w-[3px] rounded-[3px] border-2 border-needs-input bg-card',
  idle: 'h-0.5 w-full bg-status-quiet',
  exited: 'h-3 w-0.5 bg-muted-foreground',
};

// What a segment of the timeline looks like, for its event (event): its session's state, or, for
// any other event, its type's icon.
interface SegmentShapeProps {
  event: DemoEvent;
}

export function SegmentShape({ event }: SegmentShapeProps) {
  const shape = SHAPES[String(event.details.state)];
  if (!shape) return <EventIcon event={event} />;
  return <span aria-hidden="true" className={`block ${shape}`} />;
}
