import type { DemoBus } from '../../../lib/demoBus';
import { EventSubject } from '../../../lib/eventSubject';
import type { DemoEvent } from '../../../lib/interfaces/DemoEvent';
import type { TimelineLane } from './interfaces/TimelineLane';
import type { TimelineSegment } from './interfaces/TimelineSegment';

// What option D's timeline draws between two times: a lane for each session that something
// happened in then, in the order the sessions first did something, and under those, one for the
// other events.
export class TimelineLanes {
  private static readonly STATE_CHANGED = 'SessionStateChangedEvent';

  static of(bus: DemoBus, start: number, end: number): TimelineLane[] {
    const events = bus.events();
    const sessions = Map.groupBy(
      events.filter((event) => event.type === TimelineLanes.STATE_CHANGED),
      (event) => String(event.details.process),
    );
    const lanes = [...sessions].map(([process, itsEvents]) => ({
      key: process,
      name: EventSubject.nameOf(itsEvents[0]) ?? process,
      host: bus.hosts.length > 1 ? bus.hostOf(itsEvents[0].hostId)?.name : undefined,
      segments: TimelineLanes.segmentsOf(itsEvents, { start, end, reachedUntil: bus.hostOf(itsEvents[0].hostId)?.offlineSince ?? end }),
    }));
    const others = events
      .filter((event) => event.type !== TimelineLanes.STATE_CHANGED && event.occurredAt >= start)
      .map((event) => ({ event, from: event.occurredAt, to: event.occurredAt, ongoing: false, left: (event.occurredAt - start) / (end - start), width: 0 }));
    return [...lanes.filter(TimelineLanes.isBusy), ...(others.length > 0 ? [{ key: 'others', name: 'Other events', segments: others }] : [])];
  }

  // The segment that a key moves to from the one whose event has the ID id: the one before or
  // after it in its lane, the lane's first or last, or the nearest in the lane above or below.
  static beside(lanes: TimelineLane[], id: number, key: string) {
    const at = lanes.findIndex((lane) => lane.segments.some((segment) => segment.event.id === id));
    if (at === -1) return undefined;
    const { segments } = lanes[at];
    const index = segments.findIndex((segment) => segment.event.id === id);
    const nearest = (lane: TimelineLane | undefined) => lane?.segments.toSorted((a, b) => Math.abs(a.from - segments[index].from) - Math.abs(b.from - segments[index].from))[0];
    const moves: Record<string, TimelineSegment | undefined> = {
      ArrowLeft: segments[index - 1],
      ArrowRight: segments[index + 1],
      Home: segments[0],
      End: segments.at(-1),
      ArrowUp: nearest(lanes[at - 1]),
      ArrowDown: nearest(lanes[at + 1]),
    };
    return moves[key];
  }

  // The segments of a session's events (the earliest first) between start and end. The last goes
  // on until now, or for as long as the app could reach its host (reachedUntil), but for one that
  // says its claude has exited, which is a moment.
  private static segmentsOf(events: DemoEvent[], { start, end, reachedUntil }: { start: number; end: number; reachedUntil: number }): TimelineSegment[] {
    return events
      .map((event, index) => {
        const next = events[index + 1];
        const ongoing = next === undefined && event.details.state !== 'exited' && reachedUntil === end;
        const to = event.details.state === 'exited' ? event.occurredAt : (next?.occurredAt ?? Math.max(reachedUntil, event.occurredAt));
        const from = Math.max(event.occurredAt, start);
        return { event, from: event.occurredAt, to, ongoing, left: (from - start) / (end - start), width: Math.max(0, (to - from) / (end - start)) };
      })
      .filter((segment) => segment.to >= start);
  }

  // Whether a session did anything while the lane goes on, rather than only wait for you.
  private static isBusy({ segments }: TimelineLane) {
    return segments.some(({ event, left }) => left > 0 || event.details.state !== 'idle');
  }
}
