// The clicks on the version in option C's Updates tab, which show the In development tab
// once there have been seven, as tapping the build number seven times shows Android's
// Developer options. Each click replaces it with a new one (clicked), so the demo can
// keep it as React state.
export class VersionClicks {
  private static readonly NEEDED = 7;
  // The click from which the version counts down the ones left, as Android starts its
  // count a few taps in, so a stray click or two says nothing.
  private static readonly COUNTDOWN_FROM = 3;
  private readonly count: number;

  constructor(count = 0) {
    this.count = count;
  }

  clicked() {
    return new VersionClicks(this.count + 1);
  }

  showsTab() {
    return this.count >= VersionClicks.NEEDED;
  }

  // What the version says under it while the clicks count down, such as "4 more clicks
  // to show features in development", from the third click on; null before then and
  // once the tab shows.
  countdown() {
    const left = VersionClicks.NEEDED - this.count;
    if (this.count < VersionClicks.COUNTDOWN_FROM || left <= 0) return null;
    return left === 1
      ? '1 more click to show features in development.'
      : `${left} more clicks to show features in development.`;
  }
}
