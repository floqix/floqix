import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { RowPlace } from '../../../lib/rowPlace';

// Keeps option C's log at its end as events come in at it, until you scroll up or open a line:
// then the lines you read stay where they are, until you scroll to the end or ask for the latest.
export class LogFollow {
  // How near its end the log counts as at it, in px.
  private static readonly NEAR = 4;
  // The selector of its lines.
  private static readonly LINES = 'button[aria-expanded]';

  private element: HTMLElement | null = null;
  // The ID of the latest event when it stopped following, or null while it follows.
  private stoppedAt: number | null = null;
  // The first line in sight, once it doesn't follow.
  private held: RowPlace | null = null;
  // Whether the next scroll is its own, made to bring what you opened into view.
  private revealing = false;
  private readonly listeners = new Set<() => void>();

  // One for the component that calls it, which draws again as the log starts or stops following.
  static useLogFollow() {
    const [follow] = useState(() => new LogFollow());
    useSyncExternalStore(follow.subscribe, follow.current);
    useLayoutEffect(() => follow.keepPlace());
    return follow;
  }

  // The ref of the element that scrolls.
  readonly ref = (element: HTMLElement | null) => {
    this.element = element;
  };

  follows() {
    return this.stoppedAt === null;
  }

  // Whether an event with the ID id came after the log stopped following.
  isNew(id: number) {
    return this.stoppedAt !== null && id > this.stoppedAt;
  }

  // The log has scrolled.
  scrolled(latestId: number) {
    const log = this.element;
    if (!log) return;
    this.held = RowPlace.firstInSight(log, LogFollow.LINES);
    if (this.revealing) {
      this.revealing = false;
      return;
    }
    const atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < LogFollow.NEAR;
    this.stop(atEnd ? null : (this.stoppedAt ?? latestId));
  }

  // You've opened a line, whose body is in element: the log stays here, with all of it in view.
  opened(element: HTMLElement, latestId: number) {
    const log = this.element;
    if (!log) return;
    const before = log.scrollTop;
    element.scrollIntoView({ block: 'nearest' });
    this.revealing = log.scrollTop !== before;
    this.held = RowPlace.firstInSight(log, LogFollow.LINES);
    this.stop(this.stoppedAt ?? latestId);
  }

  // Goes to the end, and follows it again.
  toEnd() {
    this.stop(null);
    this.keepPlace();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly current = () => this.stoppedAt;

  private stop(at: number | null) {
    if (at === this.stoppedAt) return;
    this.stoppedAt = at;
    for (const listener of this.listeners) listener();
  }

  // Once lines have come in or gone: stays at the end while it follows, or else at the line
  // you're on.
  private keepPlace() {
    if (!this.follows()) this.held?.restore();
    else if (this.element) this.element.scrollTop = this.element.scrollHeight;
  }
}
