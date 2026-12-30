import type { DemoApp } from '../../../lib/demo-app/demoApp';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { PickedRow } from '../../PickedRow';

// What's picked, under the form, in the order you picked it, each with an ✕, and in Project settings,
// how its copy is.
interface PickedListProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function PickedList({ demo, draft }: PickedListProps) {
  const picked = demo.library().inOrderOf(draft.picks());
  return (
    <section aria-label="In this project" className="flex flex-col gap-1.5">
      <h2 className="flex items-baseline justify-between gap-2 text-control font-semibold text-foreground">
        In this project
        {picked.length > 0 && <span className="text-small font-normal text-muted-foreground tabular-nums">{picked.length}</span>}
      </h2>
      {picked.length === 0 ? (
        <p className="text-small-relaxed text-muted-foreground">No skills picked yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-md bg-card">
          {picked.map((item) => (
            <PickedRow key={item.id} demo={demo} draft={draft} item={item} />
          ))}
        </ul>
      )}
    </section>
  );
}
