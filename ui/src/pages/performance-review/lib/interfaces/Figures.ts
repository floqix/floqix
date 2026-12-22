import type { PerformanceReading } from '../../../../lib/interfaces/PerformanceReading.ts';
import type { PageMeasures } from '../../../../lib/interfaces/PageMeasures.ts';
import type { PageNow } from '../../../../lib/interfaces/PageNow.ts';
import type { Tab } from '../../../../lib/interfaces/Tab.ts';
import type { TimeSpan } from './TimeSpan.ts';

// What the Performance page reads, as the review's options show it (see SampleFigures):
// what the page measured since Clear (measures, see PageMeasures), with the time of the
// latest read (now) and the wall-clock time of Clear (since, a Date.now() time); the main
// process's readings over the last two minutes, as the page keeps them (readings), and
// since Clear (readingsSinceClear), which a timeline needs; the page as it is now (page);
// the chats (tabs), the one you typed in (typedIn), and when another chat was working
// (otherChatWorking), which the page doesn't record yet.
export interface Figures {
  measures: PageMeasures;
  now: number;
  since: number;
  readings: PerformanceReading[];
  readingsSinceClear: PerformanceReading[];
  page: PageNow;
  tabs: Tab[];
  typedIn: number;
  otherChatWorking: TimeSpan[];
}
