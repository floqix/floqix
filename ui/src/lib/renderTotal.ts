// One part of the app's renders, added up as they're recorded, for the Performance page's
// React renders section (see PagePerformance.recordRender, and renderTotals in
// PageMeasures): how many times it rendered, its time in all and its slowest render's, in
// ms.
export class RenderTotal {
  private count = 0;
  private ms = 0;
  private slowest = 0;

  // A render of the part that took ms.
  record(ms: number) {
    this.count += 1;
    this.ms += ms;
    this.slowest = Math.max(this.slowest, ms);
  }

  // Its renders added up, as PageMeasures has them, as a copy.
  summary() {
    return { count: this.count, ms: this.ms, slowest: this.slowest };
  }
}
