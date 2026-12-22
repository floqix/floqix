// How a figure reads in the review's options: fine, as it should be; worth a look; or a
// problem, the likely cause of a slow app.
export type Rating = 'fine' | 'look' | 'problem';

// The two thresholds a figure is rated by: worth a look from the first, a problem from
// the second.
export type Thresholds = readonly [number, number];

// The thresholds the review's options rate figures by, and how they rate one. Those for
// keys, slow frames and the main process are the ones the page's sections colour their
// figures by now (see TypingSection, FramesSection and MainProcessSection); the app's
// CPU has none there, so its are new.
export class PerformanceRatings {
  // The slowest 1 in 20 keys, in ms.
  static readonly TYPING: Thresholds = [50, 100];

  // The share of the time that went on frames over 50 ms, in percent.
  static readonly FRAMES: Thresholds = [10, 25];

  // How late the main process ran its work, for all but its slowest 1%, in ms.
  static readonly MAIN_PROCESS: Thresholds = [16, 50];

  // The app's share of the computer's CPU, in percent.
  static readonly CPU: Thresholds = [20, 50];

  // The ratings from worst to best.
  private static readonly ORDER: Rating[] = ['problem', 'look', 'fine'];

  // How a figure (value) rates against its thresholds.
  static rate(value: number, [look, problem]: Thresholds): Rating {
    if (value >= problem) return 'problem';
    return value >= look ? 'look' : 'fine';
  }

  // How much worse one rating is than another, for sorting the worst first.
  static compare(a: Rating, b: Rating) {
    return PerformanceRatings.ORDER.indexOf(a) - PerformanceRatings.ORDER.indexOf(b);
  }

  // The worst of some ratings, or fine when there are none.
  static worst(ratings: Rating[]): Rating {
    return ratings.toSorted(PerformanceRatings.compare)[0] ?? 'fine';
  }

  // Where a figure (value) falls on a scale from fine to a problem, from 0 to 1, each
  // rating a third of it: fine from 0 to the first threshold, worth a look to the
  // second, and a problem from there to twice the second, past which it stays at 1.
  static placeOf(value: number, [look, problem]: Thresholds) {
    if (value < look) return Math.max(0, value / look) / 3;
    if (value < problem) return (1 + (value - look) / (problem - look)) / 3;
    return (2 + Math.min(1, (value - problem) / problem)) / 3;
  }
}
