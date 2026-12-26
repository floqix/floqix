// When an event was received or removed (a Date.now() time), in the system's way of writing it. The
// two are often milliseconds apart, so the time has those too.
export class EventTime {
  private static readonly TIME = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    hourCycle: 'h23',
  });
  private static readonly DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
  private static readonly DATE_AND_YEAR = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  // The time, on the 24-hour clock that the app writes a message's time on: "14:05:12.408".
  static time(at: number) {
    return EventTime.TIME.format(at);
  }

  // The date: "Dec 26", with its year once that's over.
  static date(at: number) {
    const thisYear = new Date(at).getFullYear() === new Date().getFullYear();
    return (thisYear ? EventTime.DATE : EventTime.DATE_AND_YEAR).format(at);
  }

  // Both: "Dec 26, 14:05:12.408".
  static dateAndTime(at: number) {
    return `${EventTime.date(at)}, ${EventTime.time(at)}`;
  }

  // What stands in for the time an event was removed while it has none: a dash while it's still on
  // the bus (onBus), and otherwise that no one knows, as when its host server was killed.
  static noRemoval(onBus: boolean) {
    return onBus ? '–' : 'Unknown';
  }
}
