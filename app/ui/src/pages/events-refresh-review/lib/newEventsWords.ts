import { FigureFormat } from '@/lib/figureFormat';

// How many events are new, in the words that each option says it in: "No new events", "1 new event",
// "3 new events".
export class NewEventsWords {
  static of(count: number) {
    if (count === 0) return 'No new events';
    return `${FigureFormat.count(count)} new ${count === 1 ? 'event' : 'events'}`;
  }
}
