import { RadioItem } from '@/components/common/RadioItem';
import type { StartingPoint } from '../lib/starting-point/startingPoint';

// One of what a project's skills can start the same as (point), as a tile with a radio button: its
// name over what it has. A click anywhere on it picks it, and while it's picked, its edge is dark.
interface StartingPointTileProps {
  point: StartingPoint;
}

export function StartingPointTile({ point }: StartingPointTileProps) {
  return (
    <label className="flex min-w-0 cursor-pointer items-center gap-2.5 rounded-md border border-border bg-card px-3 py-2 hover:border-border-strong has-data-[state=checked]:border-primary">
      <RadioItem value={point.name} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-control font-medium text-foreground">{point.name}</span>
        <span className="truncate text-caption text-muted-foreground">{point.note}</span>
      </span>
    </label>
  );
}
