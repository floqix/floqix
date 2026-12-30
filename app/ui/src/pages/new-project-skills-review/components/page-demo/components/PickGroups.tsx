import type { DemoApp } from '../../../lib/demo-app/demoApp';
import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { PickRow } from '../../PickRow';

// The rows to pick from (items), in a card. In Project settings, those that the project had as the
// page opened come first, under a heading of their own. They stay there as you check and uncheck
// them, so that no row moves under the pointer.
interface PickGroupsProps {
  demo: DemoApp;
  draft: ProjectDraft;
  items: DemoCustomization[];
}

export function PickGroups({ demo, draft, items }: PickGroupsProps) {
  const had = new Set(demo.isNew() ? [] : draft.started.picks);
  const inProject = items.filter((item) => had.has(item.id));
  const others = items.filter((item) => !had.has(item.id));

  return (
    <div className="flex flex-col gap-4">
      {inProject.length > 0 && <PickGroup demo={demo} draft={draft} title="In this project" items={inProject} />}
      {others.length > 0 && <PickGroup demo={demo} draft={draft} title={inProject.length > 0 ? 'Not in this project' : undefined} items={others} />}
    </div>
  );
}

// One of the groups: its heading, if it needs one (title), over its rows (items).
interface PickGroupProps {
  demo: DemoApp;
  draft: ProjectDraft;
  title?: string;
  items: DemoCustomization[];
}

function PickGroup({ demo, draft, title, items }: PickGroupProps) {
  return (
    <section aria-label={title} className="flex flex-col gap-1.5">
      {title && <h3 className="px-3 text-small font-medium text-muted-foreground">{title}</h3>}
      <ul className="flex flex-col divide-y divide-border rounded-md bg-card">
        {items.map((item) => (
          <PickRow key={item.id} demo={demo} draft={draft} item={item} />
        ))}
      </ul>
    </section>
  );
}
