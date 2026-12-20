// The line one of the CPU section's graphs draws (see CpuGraph), and the area under it,
// in the graph's own units: a point for each reading so far, the newest at the right
// edge, so the line grows in from the right, against a top that clears every value.
// Nothing here reads the page, so its test runs it in Node.
export class GraphLine {
  // The graph's size in its own units. It's drawn as wide as its card, so only the shape
  // counts.
  static readonly WIDTH = 600;
  static readonly HEIGHT = 56;

  // The top of the graph, in percent: the first of 10, 25, 50 and 100 that clears every
  // value, so a quiet computer still draws a shape, which the label on the top line keeps
  // from reading as a busy one.
  readonly ceiling: number;
  // Each reading's point, as x,y, and how far across the first of them is.
  private readonly points: string[];
  private readonly first: number;

  // The line through the readings so far (values, in percent, the oldest first), slots
  // readings across, against a top that clears the one now (value) too.
  constructor(values: number[], value: number, slots: number) {
    this.ceiling = GraphLine.ceilingOf([...values, value]);
    const step = GraphLine.WIDTH / Math.max(1, slots - 1);
    this.first = GraphLine.WIDTH - step * (values.length - 1);
    this.points = values.map((each, index) => {
      const y = GraphLine.HEIGHT - (Math.min(this.ceiling, Math.max(0, each)) / this.ceiling) * GraphLine.HEIGHT;
      return `${(this.first + index * step).toFixed(1)},${y.toFixed(1)}`;
    });
  }

  // The line, as an SVG path's d, or '' until there are two points to join.
  path() {
    return this.points.length > 1 ? `M${this.points.join(' L')}` : '';
  }

  // The area under the line, as an SVG polygon's points, or '' until there's a line.
  area() {
    if (this.points.length < 2) return '';
    return [...this.points, `${GraphLine.WIDTH},${GraphLine.HEIGHT}`, `${this.first.toFixed(1)},${GraphLine.HEIGHT}`].join(' ');
  }

  private static ceilingOf(values: number[]) {
    const peak = Math.max(0, ...values);
    return [10, 25, 50].find((step) => peak <= step) ?? 100;
  }
}
