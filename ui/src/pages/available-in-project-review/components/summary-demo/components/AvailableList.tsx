import { useState } from 'react';
import { AvailableWords } from '../../../lib/availableWords';
import type { DemoTask } from '../../../lib/demoTask';
import type { AvailableItem } from '../../../lib/interfaces/AvailableItem';
import { EveryProjectFold } from '../../EveryProjectFold';
import { AvailableRow } from './AvailableRow';

// What Claude has in task's project, in the panel that the line beside the project opens:
// what the project adds, a line to each (AvailableRow), under Skills, MCP servers and
// Plugins, and then what every project has, folded away, or unfolded at once when the
// project adds nothing.
//
// Its look: each heading in 12px medium grey, 8px in, as the rows are.
interface AvailableListProps {
  task: DemoTask;
}

export function AvailableList({ task }: AvailableListProps) {
  const [everywhereOpen, setEverywhereOpen] = useState(task.own().length === 0);

  function rows(items: AvailableItem[]) {
    return AvailableWords.byKind(items).map(({ kind, title, items: ofKind }) => (
      <section key={kind} aria-label={title} className="flex flex-col">
        <h3 className="px-2 pt-1.5 pb-0.5 text-small font-medium text-muted-foreground">{title}</h3>
        {ofKind.map((item) => (
          <AvailableRow key={item.name} item={item} named={item.kind === 'skill' && task.names(item.name)} onPick={() => task.pickSkill(item.name)} onCheck={task.check} />
        ))}
      </section>
    ));
  }

  return (
    <>
      {rows(task.own())}
      <div className={`flex flex-col gap-1 px-2 ${task.own().length > 0 ? 'border-t border-divider pt-1.5 pb-1' : 'py-1'}`}>
        <EveryProjectFold task={task} items={task.everywhere()} open={everywhereOpen} onOpenChange={setEverywhereOpen}>
          <div className="-mx-2 flex flex-col gap-2">{rows(task.everywhere())}</div>
        </EveryProjectFold>
      </div>
    </>
  );
}
