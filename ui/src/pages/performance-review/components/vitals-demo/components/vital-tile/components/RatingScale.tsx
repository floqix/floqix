import { PerformanceRatings, type Thresholds } from '@/pages/performance-review/lib/performanceRatings';

// Where a figure (value) falls between fine and a problem (thresholds, in unit), as
// PageSpeed Insights marks a figure on its bar: a 4px track in three thirds, green,
// orange and red, 2px apart, with a near-black tick ringed in the card's white where the
// figure is (see PerformanceRatings.placeOf), and the thresholds in small grey figures
// under the thirds' edges. It's a picture of the figure written above it, so screen
// readers skip it.
interface RatingScaleProps {
  value: number;
  thresholds: Thresholds;
  unit: 'ms' | '%';
}

export function RatingScale({ value, thresholds, unit }: RatingScaleProps) {
  const place = PerformanceRatings.placeOf(value, thresholds);
  const written = thresholds.map((threshold) => (unit === '%' ? `${threshold}%` : `${threshold} ms`));

  return (
    <span aria-hidden="true" className="flex flex-col gap-1.5 pt-1">
      <span className="relative flex h-1 gap-0.5">
        <span className="flex-1 rounded-l-full bg-success" />
        <span className="flex-1 bg-warning" />
        <span className="flex-1 rounded-r-full bg-destructive" />
        <span
          className="absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-2 ring-card"
          style={{ left: `${100 * place}%` }}
        />
      </span>
      <span className="relative h-4 text-micro tabular-nums text-passive">
        <span className="absolute left-1/3 -translate-x-1/2">{written[0]}</span>
        <span className="absolute left-2/3 -translate-x-1/2">{written[1]}</span>
      </span>
    </span>
  );
}
