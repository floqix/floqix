import { Tabs } from 'radix-ui';
import { RatingMark } from '@/pages/performance-review/components/RatingMark';
import type { Vital } from '@/pages/performance-review/lib/interfaces/Vital';
import { RatingScale } from './components/RatingScale';

// A tile of option A, for one of its four figures (vital): its name, with how it rates at
// the right, the figure large, a line on what it means, and a scale from fine to a
// problem with a tick where the figure falls (see RatingScale). It's a tab of the tiles:
// picking it opens its details under them.
//
// Its look: a white card with 8px corners, 16px in, its name in 12px medium grey, the
// figure in the page's 21px heading style, the line in 12px grey. The open one has a 2px
// near-black bar along its foot; keyboard focus shows the app's grey outline 2px out.
interface VitalTileProps {
  vital: Vital;
}

export function VitalTile({ vital }: VitalTileProps) {
  return (
    <Tabs.Trigger
      value={vital.name}
      className="group relative flex cursor-pointer flex-col gap-1.5 overflow-hidden rounded-md bg-card px-4 py-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-small font-medium text-muted-foreground">{vital.label}</span>
        <RatingMark rating={vital.rating} />
      </span>
      <span className="text-heading tabular-nums text-foreground">{vital.figure}</span>
      <span className="flex-1 text-small text-pretty text-muted-foreground">{vital.caption}</span>
      <RatingScale value={vital.value} thresholds={vital.thresholds} unit={vital.unit} />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 group-data-[state=active]:bg-primary" />
    </Tabs.Trigger>
  );
}
