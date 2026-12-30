import { useState } from 'react';
import type { DemoApp } from '../lib/demo-app/demoApp';
import type { ProjectDraft } from '../lib/projectDraft';
import { CopyStatus } from './CopyStatus';
import { ResyncButton } from './ResyncButton';

// What needs something of you among the project's copies, a line each, under a field that has no room
// to say it: its name, how its copy is, and Resync. The lines are those there were as it opened, so
// one you've put right says so, rather than go. One you take off the project goes with it.
interface CopyProblemsProps {
  demo: DemoApp;
  draft: ProjectDraft;
}

export function CopyProblems({ demo, draft }: CopyProblemsProps) {
  const [atOpen] = useState(() => demo.library().items.filter((item) => demo.copyOf(item.id)?.state.action));
  const shown = atOpen.filter((item) => draft.picks().has(item.id));
  if (shown.length === 0) return null;

  return (
    <ul aria-label="Copies to look at" className="flex flex-col gap-1">
      {shown.map((item) => {
        const copy = demo.copyOf(item.id);
        return (
          <li key={item.id} tabIndex={-1} className="flex min-h-7 items-center gap-3 outline-none">
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
              <span className="truncate text-small font-medium text-foreground">{item.name}</span>
              {copy && <CopyStatus copy={copy} />}
            </span>
            <ResyncButton demo={demo} item={item} />
          </li>
        );
      })}
    </ul>
  );
}
