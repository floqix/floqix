import type { PlanLimit } from './PlanLimit';

// A moment of the made-up account's week that a demo shows (see UsageStory.MOMENTS).
export type UsageMoment = 'plenty' | 'nearing' | 'reached';

// A made-up Max account's usage limits at three moments of its week, the same in every
// demo, so the options can be compared on one story. Its week resets on Fridays at
// 8:00 AM. On Saturday afternoon there's plenty left; on Tuesday at 3:05 PM its 5-hour
// limit is reached, 40 minutes before it resets; and on Wednesday morning its weekly
// limit is 84% used, ahead of an even pace, so Claude Code warns. Nothing is read from a
// real account.
export class UsageStory {
  // The moments, in the order a demo offers them, with what it calls each.
  static readonly MOMENTS: { moment: UsageMoment; label: string }[] = [
    { moment: 'plenty', label: 'Plenty left' },
    { moment: 'nearing', label: 'Nearing the weekly limit' },
    { moment: 'reached', label: '5-hour limit reached' },
  ];

  // What the details say first at each moment, as claude.ai's usage page opens: whether
  // the week's use so far, at its pace, reaches the weekly limit before it resets.
  private static readonly OUTLOOKS: Record<UsageMoment, string> = {
    plenty: "On track. You should reach Friday's reset with room to spare.",
    nearing: "Heads up. At this pace, you'll reach your weekly limit before Friday's reset.",
    reached: 'Your 5-hour limit is reached until 3:45 PM. Your week is on track.',
  };

  // Each moment's limits: the 5-hour limit and the weekly limit, which every paid plan
  // has, then the weekly limit on Fable, which Max and Ultra plans have too.
  private static readonly LIMITS: Record<UsageMoment, PlanLimit[]> = {
    plenty: [
      { name: '5-hour limit', short: '5h', called: '5-hour limit', used: 35, passed: 57, resets: '3:45 PM', resetsIn: '2h 10m', state: 'normal' },
      { name: 'Weekly limit', short: 'Week', called: 'weekly limit', used: 14, passed: 18, resets: 'Fri 8:00 AM', resetsIn: '5d 18h', state: 'normal' },
      { name: 'Weekly limit · Fable', short: 'Fable', called: 'weekly Fable limit', used: 9, passed: 18, resets: 'Fri 8:00 AM', resetsIn: '5d 18h', state: 'normal' },
    ],
    nearing: [
      { name: '5-hour limit', short: '5h', called: '5-hour limit', used: 40, passed: 30, resets: '1:50 PM', resetsIn: '3h 30m', state: 'normal' },
      { name: 'Weekly limit', short: 'Week', called: 'weekly limit', used: 84, passed: 73, resets: 'Fri 8:00 AM', resetsIn: '1d 22h', state: 'nearing' },
      { name: 'Weekly limit · Fable', short: 'Fable', called: 'weekly Fable limit', used: 52, passed: 73, resets: 'Fri 8:00 AM', resetsIn: '1d 22h', state: 'normal' },
    ],
    reached: [
      { name: '5-hour limit', short: '5h', called: '5-hour limit', used: 100, passed: 87, resets: '3:45 PM', resetsIn: '40m', state: 'reached' },
      { name: 'Weekly limit', short: 'Week', called: 'weekly limit', used: 55, passed: 61, resets: 'Fri 8:00 AM', resetsIn: '2d 17h', state: 'normal' },
      { name: 'Weekly limit · Fable', short: 'Fable', called: 'weekly Fable limit', used: 30, passed: 61, resets: 'Fri 8:00 AM', resetsIn: '2d 17h', state: 'normal' },
    ],
  };

  // Every limit of the account at a moment, as the details list them.
  static limits(moment: UsageMoment) {
    return UsageStory.LIMITS[moment];
  }

  // What the details say first at a moment: how the week is going.
  static outlook(moment: UsageMoment) {
    return UsageStory.OUTLOOKS[moment];
  }

  // The 5-hour limit and the weekly limit at a moment, which a display that's always on
  // screen shows, as every paid plan has them.
  static mainLimits(moment: UsageMoment) {
    return UsageStory.LIMITS[moment].slice(0, 2);
  }

  // Of some limits, the one that matters most: the one reached, or else the one Claude
  // Code warns of, or else the fullest.
  static nearest(limits: PlanLimit[]) {
    const fullest = limits.reduce((nearer, limit) => (limit.used > nearer.used ? limit : nearer));
    return limits.find((limit) => limit.state === 'reached') ?? limits.find((limit) => limit.state === 'nearing') ?? fullest;
  }

  // Of some limits, the one Claude Code warns of, as it nears or once it's reached, if
  // any.
  static warned(limits: PlanLimit[]) {
    return limits.find((limit) => limit.state !== 'normal');
  }
}
