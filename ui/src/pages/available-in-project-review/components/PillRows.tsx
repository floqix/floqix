import { AvailableWords } from '../lib/availableWords';
import type { DemoTask } from '../lib/demoTask';
import type { AvailableItem } from '../lib/interfaces/AvailableItem';
import { AvailablePills } from './available-pills/AvailablePills';

// How the rows' labels look: as Project's, over the rows under it, or as the label of the
// list of skills under the description.
const LABELS = {
  project: 'text-control text-muted-foreground',
  description: 'text-small font-medium text-muted-foreground',
};

// Rows of what Claude has in task's project (items), one each for skills, MCP servers and
// plugins, leaving out the kinds there are none of: the kind's name, then a pill to each (see
// AvailablePills). They go in a grid of two columns, the labels in its first, as under the
// project or under the description (under), so that all its rows line up. While claude is
// asked about another project, they keep their room, unseen (hidden).
//
// Its look: rows 6px apart, each 24px tall at least, its pills 6px apart, wrapping.
interface PillRowsProps {
  items: AvailableItem[];
  task: DemoTask;
  under: keyof typeof LABELS;
  addsSkills?: boolean;
  hidden?: boolean;
}

export function PillRows({ items, task, under, addsSkills = false, hidden = false }: PillRowsProps) {
  if (items.length === 0) return null;

  return (
    <div className={`col-span-2 grid grid-cols-subgrid gap-y-1.5 ${hidden ? 'invisible' : ''}`}>
      {AvailableWords.byKind(items).map(({ kind, title, items: ofKind }) => (
        <div key={kind} role="group" aria-label={title} className="col-span-2 grid grid-cols-subgrid">
          <span className={`flex h-6 items-center ${LABELS[under]}`}>{title}</span>
          <div className="flex min-w-0 flex-wrap gap-1.5">
            <AvailablePills items={ofKind} task={task} addsSkills={addsSkills} />
          </div>
        </div>
      ))}
    </div>
  );
}
