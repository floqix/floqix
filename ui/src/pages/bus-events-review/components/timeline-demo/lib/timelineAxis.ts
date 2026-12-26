import { ChatTime } from '@/components/claude-input/lib/chatTime';

// The times along the top of option D's timeline: a few round ones, such as each quarter of an
// hour, however long it is.
export class TimelineAxis {
  private static readonly MINUTE = 60_000;
  // How far apart they may be, in minutes.
  private static readonly STEPS = [1, 2, 5, 15, 30, 60, 120, 180, 360, 720, 1_440, 2_880];
  private static readonly MOST = 4;

  // The times between start and end (Date.now() times), each with where it is from the left, from 0
  // to 1. None is so near an end that its words wouldn't fit.
  static of(start: number, end: number) {
    const step = (TimelineAxis.STEPS.find((minutes) => (end - start) / (minutes * TimelineAxis.MINUTE) <= TimelineAxis.MOST) ?? 2_880) * TimelineAxis.MINUTE;
    // Round by the clock on the wall, which the time zone puts off from round Date.now() times.
    const offset = new Date(start).getTimezoneOffset() * TimelineAxis.MINUTE;
    const first = Math.ceil((start - offset) / step) * step + offset;
    return Array.from({ length: TimelineAxis.MOST + 1 }, (_, index) => first + index * step)
      .map((at) => ({ at, left: (at - start) / (end - start), label: ChatTime.timeOfDay(at) }))
      .filter(({ left }) => left > 0.03 && left < 0.95);
  }
}
