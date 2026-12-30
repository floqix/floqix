import { MeterBar } from '@/components/common/MeterBar';
import { MeterSizes } from '@/components/common/lib/meter-size/meterSizes';
import type { CopyFilter } from '../lib/copy-filter/copyFilter';
import { CopyFilters } from '../lib/copy-filter/copyFilters';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';

// How a skill's copies are, as one bar with a part for each group (see CopyFilters), over what each
// part is and how many projects are in it. Each of those is a button that has the table show only
// that group, and again all of them (picked, onPick).
interface SyncMeterProps {
  copies: SkillCopy[];
  picked?: CopyFilter;
  onPick: (filter?: CopyFilter) => void;
}

export function SyncMeter({ copies, picked, onPick }: SyncMeterProps) {
  const groups = CopyFilters.ALL.map((filter) => ({ filter, count: copies.filter((copy) => filter.matches(copy)).length })).filter(({ count }) => count > 0);

  return (
    <div className="flex flex-col gap-1.5">
      <MeterBar size={MeterSizes.LARGE} total={copies.length} parts={groups.map(({ filter, count }) => ({ value: count, tone: filter.tone }))} />
      <div role="group" aria-label="Show only" className="-mx-1.5 flex flex-wrap items-center gap-0.5">
        {groups.map(({ filter, count }) => (
          <button
            key={filter.label}
            type="button"
            aria-pressed={picked === filter}
            onClick={() => onPick(picked === filter ? undefined : filter)}
            className={[
              'flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
              picked === filter ? 'bg-interactive-active text-foreground' : 'text-muted-foreground hover:bg-interactive-hover',
            ].join(' ')}
          >
            <span aria-hidden="true" className={`size-1.5 rounded-full ${filter.tone.fillClass}`} />
            <span className="tabular-nums">
              {count} {filter.label.toLowerCase()}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
