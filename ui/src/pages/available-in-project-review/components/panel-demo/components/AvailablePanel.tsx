import { useState } from 'react';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { AvailableWords } from '../../../lib/availableWords';
import type { DemoTask } from '../../../lib/demoTask';
import type { AvailableItem } from '../../../lib/interfaces/AvailableItem';
import { CheckNote } from '../../CheckNote';
import { EveryProjectFold } from '../../EveryProjectFold';
import { DetailRow } from './DetailRow';

// Everything Claude has in task's project, in the app's side panel, beside the task or over
// it (covering), with its ✕ (onClose): what the project adds, under Skills, MCP servers and
// Plugins with how many there are of each, a row to each (DetailRow), and then what every
// project has, folded away unless the project adds nothing. A search over it narrows them
// all, and unfolds that. A click on a skill names it in the description (onPick).
interface AvailablePanelProps {
  task: DemoTask;
  covering: boolean;
  onPick: (name: string) => void;
  onClose: () => void;
}

export function AvailablePanel({ task, covering, onPick, onClose }: AvailablePanelProps) {
  const [query, setQuery] = useState('');
  // Whether you've unfolded what every project has or folded it away, or undefined until you
  // do either: it's folded unless there's nothing else to show.
  const [everywhereChosen, setEverywhereChosen] = useState<boolean | undefined>(undefined);
  const words = query.trim().toLowerCase();
  const own = matching(task.own());
  const everywhere = matching(task.everywhere());
  const project = task.projectName();
  const host = task.hostName();
  const everywhereOpen = words !== '' || (everywhereChosen ?? task.own().length === 0);

  // Those of items whose name or description has the words searched for.
  function matching(items: AvailableItem[]) {
    return items.filter((item) => `${AvailableWords.name(item)} ${item.description}`.toLowerCase().includes(words));
  }

  function sections(items: AvailableItem[]) {
    return AvailableWords.byKind(items).map(({ kind, title, items: ofKind }) => (
      <SidePanelSection key={kind} title={`${title} (${ofKind.length})`}>
        <div className="-mx-2 flex flex-col">
          {ofKind.map((item) => (
            <DetailRow key={item.name} item={item} named={item.kind === 'skill' && task.names(item.name)} onPick={() => onPick(item.name)} onCheck={task.check} />
          ))}
        </div>
      </SidePanelSection>
    ));
  }

  function list() {
    if (!task.answered()) return <CheckNote task={task} subject={project} />;
    if (own.length + everywhere.length === 0) return <p className="text-control font-medium text-foreground">Nothing matches.</p>;
    return (
      <>
        {sections(own)}
        {task.own().length === 0 && project && <p className="text-small-relaxed text-muted-foreground">{project} adds nothing of its own.</p>}
        {everywhere.length > 0 && (
          <div className="flex flex-col gap-4">
            <EveryProjectFold task={task} items={everywhere} open={everywhereOpen} onOpenChange={setEverywhereChosen}>
              {sections(everywhere)}
            </EveryProjectFold>
          </div>
        )}
      </>
    );
  }

  return (
    <SidePanel
      title="What Claude has"
      subtitle={`${project ? `In ${project}` : 'With no project'}${host ? `, on ${host}` : ''}`}
      actions={
        // Its icon lines up with the title, 5px in from its button's edge.
        <div className="-ml-[5px]">
          <ToolbarSearch label="Search" query={query} onQueryChange={setQuery} />
        </div>
      }
      storageKey="available-in-project-review-width"
      covering={covering}
      onClose={onClose}
    >
      {list()}
    </SidePanel>
  );
}
