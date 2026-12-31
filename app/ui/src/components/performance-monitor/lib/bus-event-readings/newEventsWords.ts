import { FigureFormat } from '../../../../lib/figureFormat.ts';

// How many events a Refresh of the Events tab found that weren't there before, in words.
export class NewEventsWords {
  // "No new events", "1 new event", "1,532 new events".
  static of(count: number) {
    if (count <= 0) return 'No new events';
    return `${FigureFormat.count(count)} new ${count === 1 ? 'event' : 'events'}`;
  }
}
