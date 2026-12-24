// The line a graph draws through its readings, and the area under it, in the graph's own
// units, as the Performance page's GraphLine draws one, but against any top (ceiling), and,
// for a share stacked on others, from a floor of its own: a point for each reading, the
// newest at the right edge, slots readings across, so the line grows in from the right.
// Where there was nothing to read (undefined), as between two commands an agent runs, the
// line breaks, rather than drop to a zero that nothing took.
export class GraphShape {
  // The graph's size in its own units. It's drawn as wide and tall as its box, so only the
  // shape counts.
  static readonly WIDTH = 600;
  static readonly HEIGHT = 100;

  // The tops a graph of a share in percent picks from, as the Performance page's do.
  private static readonly PERCENT_TOPS = [10, 25, 50, 100];

  // And those a graph of memory picks from, in bytes.
  private static readonly MEMORY_TOPS = [0.25, 0.5, 1, 2, 4, 8, 16, 32, 64].map((gigabytes) => gigabytes * 1024 ** 3);

  // The stretches with no reading missing, each as its points along the top and along the
  // floor, as x,y.
  private readonly stretches: { tops: string[]; floors: string[] }[] = [];

  // values, the oldest first, each drawn on top of the one in floor at the same place, or
  // from the bottom when there's none.
  constructor(values: readonly (number | undefined)[], slots: number, ceiling: number, floor?: readonly number[]) {
    const shown = values.slice(-slots);
    const under = floor?.slice(-slots);
    const across = GraphShape.WIDTH / Math.max(1, slots - 1);
    const first = GraphShape.WIDTH - across * (shown.length - 1);
    const pointAt = (index: number, value: number) => {
      const share = Math.min(1, Math.max(0, value / ceiling));
      return `${(first + index * across).toFixed(1)},${(GraphShape.HEIGHT * (1 - share)).toFixed(2)}`;
    };
    shown.forEach((value, index) => {
      if (value === undefined) return;
      if (index === 0 || shown[index - 1] === undefined) this.stretches.push({ tops: [], floors: [] });
      const base = under?.[index] ?? 0;
      this.stretches.at(-1)?.tops.push(pointAt(index, value + base));
      this.stretches.at(-1)?.floors.push(pointAt(index, base));
    });
  }

  // The first of the tops, from the smallest, that clears every value (values), in
  // percent, so a quiet machine still draws a shape.
  static percentCeiling(values: readonly number[]) {
    const peak = Math.max(0, ...values);
    return GraphShape.PERCENT_TOPS.find((top) => peak <= top) ?? 100;
  }

  // The same for memory (values), in bytes.
  static memoryCeiling(values: readonly number[]) {
    const peak = Math.max(0, ...values);
    return GraphShape.MEMORY_TOPS.find((top) => peak <= top) ?? peak;
  }

  // The line, as an SVG path's d, or '' until there are two points to join.
  line() {
    return this.drawn()
      .map(({ tops }) => `M${tops.join(' L')}`)
      .join(' ');
  }

  // The area under the line down to its floor, as an SVG path's d, or '' until there's a
  // line.
  area() {
    return this.drawn()
      .map(({ tops, floors }) => `M${[...tops, ...floors.toReversed()].join(' L')} Z`)
      .join(' ');
  }

  // The stretches long enough to draw.
  private drawn() {
    return this.stretches.filter(({ tops }) => tops.length > 1);
  }
}
