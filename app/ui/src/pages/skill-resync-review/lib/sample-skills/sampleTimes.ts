// Times for the demos' sample data, counted back from when the page opened, so that "2d ago"
// stays true whenever you open it.
export class SampleTimes {
  private static readonly HOUR = 3_600_000;
  private static readonly OPENED = Date.now();

  // The time that many days ago, a little over, so it reads as whole days.
  static daysAgo(days: number) {
    return SampleTimes.OPENED - (days * 24 + 2) * SampleTimes.HOUR;
  }
}
