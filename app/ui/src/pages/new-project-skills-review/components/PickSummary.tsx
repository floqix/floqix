import type { DemoApp } from '../lib/demo-app/demoApp';
import { PickWords } from '../lib/pickWords';
import type { ProjectDraft } from '../lib/projectDraft';

// What's picked, at the foot of a form, where it stays in sight however long the list is: for a new
// project, the first names of it, unless the form lists what's picked anyway (listed), and in Project
// settings, what Save would add and remove, or nothing until there's a change. It's on one line, and
// whole in its tooltip.
interface PickSummaryProps {
  demo: DemoApp;
  draft: ProjectDraft;
  listed?: boolean;
}

export function PickSummary({ demo, draft, listed = false }: PickSummaryProps) {
  const library = demo.library();
  const picked = library.withIds(draft.picks());
  let words = PickWords.changes(library, new Set(draft.started.picks), draft.picks());
  let whole = words;
  if (demo.isNew()) {
    words = picked.length > 0 ? PickWords.names(picked, 4) : 'No skills picked';
    whole = PickWords.names(picked);
    if (listed || library.isEmpty()) words = whole = '';
  }

  return (
    <p role="status" title={whole || undefined} className="min-w-0 flex-1 truncate text-small text-muted-foreground">
      {words}
    </p>
  );
}
