import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { FigureFormat } from '@/lib/figureFormat';

// When an event happened (a Date.now() time), on the 24-hour clock that the app writes a message's
// time on.
export class EventTime {
  private static readonly SECONDS = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  private static readonly EXACT = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    hourCycle: 'h23',
  });
  private static readonly DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

  // To the second: "14:05:12".
  static toSecond(at: number) {
    return EventTime.SECONDS.format(at);
  }

  // To the millisecond: "14:05:12.408".
  static exact(at: number) {
    return EventTime.EXACT.format(at);
  }

  // The day, when that isn't today: "Yesterday" or "Dec 21".
  static otherDay(at: number) {
    const day = ChatTime.day(at);
    if (day === 'Today') return undefined;
    return day === 'Yesterday' ? day : EventTime.DATE.format(at);
  }

  // Since when the page has kept events, to start its line with: "Since 09:12, 5 h ago", or
  // "Since yesterday at 17:21".
  static since(at: number) {
    const day = ChatTime.day(at);
    const time = ChatTime.timeOfDay(at);
    if (day === 'Today') return `Since ${time}, ${FigureFormat.ago(at, Date.now())}`;
    return `Since ${day === 'Yesterday' ? 'yesterday' : day} at ${time}`;
  }
}
