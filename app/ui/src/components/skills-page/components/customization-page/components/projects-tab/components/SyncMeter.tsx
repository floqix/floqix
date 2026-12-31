import { MeterSizes } from '@/components/common/lib/meter-size/meterSizes';
import { MeterBar } from '@/components/common/MeterBar';
import type { CopyFilter } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/copy-filter/copyFilter';
import { CopyFilters } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/copy-filter/copyFilters';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';

// How your projects' copies are, taken together (copies), over the Projects tab's table: a bar with
// a part for each group they're in (see CopyFilters), and under it what each part is, with how many
// projects are in it. Each of those is a button that has the table show only its projects, and
// pressed again, all of them (picked, onPick).
//
// Its look: MeterBar's large bar, as wide as the table, and 6px under it the groups in 12px grey,
// each after a dot in its colour, and darkening as you point at it. The one picked is filled, with
// near-black text.
interface SyncMeterProps {
  copies: ProjectCopy[];
  picked?: CopyFilter;
  onPick: (filter?: CopyFilter) => void;
}

export function SyncMeter({ copies, picked, onPick }: SyncMeterProps) {
  const groups = CopyFilters.groupsOf(copies);

  return (
    <div className="flex flex-col gap-1.5">
      <MeterBar size={MeterSizes.LARGE} total={copies.length} parts={groups.map(({ filter, count }) => ({ value: count, tone: filter.tone }))} />
      <div role="group" aria-label="Show only" className="-mx-1.5 flex min-h-7 flex-wrap items-center gap-0.5">
        {groups
          .filter(({ count }) => count > 0)
          .map(({ filter, count }) => (
            <button
              key={filter.label}
              type="button"
              aria-pressed={picked === filter}
              onClick={() => onPick(picked === filter ? undefined : filter)}
              className={[
                'flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small tabular-nums outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
                picked === filter ? 'bg-interactive-active text-foreground' : 'text-muted-foreground hover:bg-interactive-hover',
              ].join(' ')}
            >
              <span aria-hidden="true" className={`size-1.5 rounded-full ${filter.tone.fillClass}`} />
              {count} {filter.label}
            </button>
          ))}
      </div>
    </div>
  );
}
