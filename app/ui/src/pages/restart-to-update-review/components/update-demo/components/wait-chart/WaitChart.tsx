import type { DemoScene } from '../../../../lib/interfaces/DemoScene';
import { WaitRow } from './components/WaitRow';

// How much of the wait for the new version something on screen accounts for, as a bar for how it is now
// and one for the option (letter), on one scale: the part while something says that Floqix is being
// updated in blue, then the part while nothing does in grey, with how long both take at its end. The
// option's has a line at where the demo has got to (elapsed). As it is now, nothing says so at all, for
// now seconds.
interface WaitChartProps {
  letter: string;
  scenes: DemoScene[];
  now: number;
  elapsed: number;
}

export function WaitChart({ letter, scenes, now, elapsed }: WaitChartProps) {
  const seconds = (some: DemoScene[]) => some.reduce((sum, { lasts = 0 }) => sum + lasts, 0);
  const total = seconds(scenes);
  const shown = seconds(scenes.filter(({ AppView, OtherWindow }) => AppView !== undefined || OtherWindow !== undefined));
  const longest = Math.max(now, total);

  return (
    <div className="flex flex-col gap-2 border-t border-divider pt-3">
      <p className="text-small font-medium text-foreground">From the click until Floqix is open again</p>
      <div className="flex flex-col gap-1.5">
        <WaitRow label="Now" shown={0} total={now} longest={longest} />
        <WaitRow label={`With ${letter}`} shown={shown} total={total} longest={longest} at={elapsed} />
      </div>
      <p aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-small text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full bg-accent-blue" />
          Something on screen says it's updating
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full bg-tile-remove" />
          Nothing does
        </span>
      </p>
    </div>
  );
}
