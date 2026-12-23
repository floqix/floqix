// The line a demo's graph draws through readings, and the area under it, in the graph's own
// units, as the Performance page's GraphLine does, but against any top (ceiling), for
// figures that aren't percentages, such as memory: a point for each reading, the newest
// at the right edge, slots readings across, so the line grows in from the right.
export class SparkPath {
  // The graph's size in its own units. It's drawn as wide and tall as its box, so only the
  // shape counts.
  static readonly WIDTH = 600;
  static readonly HEIGHT = 56;

  // The tops a graph picks from, the first that clears every value: for a share in
  // percent, as the Performance page's CPU graphs have them, and for memory, in bytes.
  static readonly PERCENT_TOPS = [10, 25, 50, 100];
  static readonly MEMORY_TOPS = [0.5, 1, 2, 4, 8, 16, 32].map((gigabytes) => gigabytes * 1024 ** 3);

  // Each reading's point, as x,y, and how far across the first of them is.
  private readonly points: string[];
  private readonly first: number;

  constructor(values: readonly number[], slots: number, ceiling: number) {
    const step = SparkPath.WIDTH / Math.max(1, slots - 1);
    this.first = SparkPath.WIDTH - step * (values.length - 1);
    this.points = values.map((value, index) => {
      const y = SparkPath.HEIGHT - (Math.min(ceiling, Math.max(0, value)) / Math.max(ceiling, Number.EPSILON)) * SparkPath.HEIGHT;
      return `${(this.first + index * step).toFixed(1)},${y.toFixed(1)}`;
    });
  }

  // The first of tops (from the smallest) that clears every value, or the largest.
  static ceilingOf(values: readonly number[], tops: readonly number[]) {
    const peak = Math.max(0, ...values);
    return tops.find((top) => peak <= top) ?? tops[tops.length - 1];
  }

  // The line, as an SVG path's d, or '' until there are two points to join.
  line() {
    return this.points.length > 1 ? `M${this.points.join(' L')}` : '';
  }

  // The area under the line, as an SVG polygon's points, or '' until there's a line.
  area() {
    if (this.points.length < 2) return '';
    return [...this.points, `${SparkPath.WIDTH},${SparkPath.HEIGHT}`, `${this.first.toFixed(1)},${SparkPath.HEIGHT}`].join(' ');
  }
}
