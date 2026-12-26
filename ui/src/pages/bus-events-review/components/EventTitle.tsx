import { EventWords } from '../lib/eventWords';
import type { DemoEvent } from '../lib/interfaces/DemoEvent';

// What happened in an event, in a few words: what something went from in grey, and what it went to
// in medium near-black, such as Idle → Running, or the event's type when nothing changed. Screen
// readers hear the event's type first, and "to" for the arrow.
interface EventTitleProps {
  event: DemoEvent;
}

export function EventTitle({ event }: EventTitleProps) {
  const change = EventWords.change(event);

  return (
    <>
      <span className="sr-only">{EventWords.spoken(event)}</span>
      <span aria-hidden="true">
        {change?.from && <span className="font-normal text-muted-foreground">{change.from} → </span>}
        <span className="font-medium text-foreground">{change ? change.to : EventWords.type(event.type)}</span>
      </span>
    </>
  );
}
