import type { ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { DemoSync } from '@/pages/skill-sync-review/lib/demoSync';

// A demo: what to try in it (hint), with buttons that make happen what would otherwise
// happen outside the page, then a copy of the Skills page's panel, with its title and
// what the option draws (children), and beside them the details that are open (panel).
// Where there's no room for both, the details take the list's place until they're closed.
interface DemoFrameProps {
  hint: string;
  sync: DemoSync;
  children: ReactNode;
  panel?: ReactNode;
}

export function DemoFrame({ hint, sync, children, panel }: DemoFrameProps) {
  function handleEdit() {
    const skill = DemoSync.SKILLS.find((each) => each.name === 'explain-codebase');
    if (skill) sync.edit(skill);
  }

  function handleReconnect() {
    sync.reconnect();
  }

  function handleStartOver() {
    sync.startOver();
  }

  return (
    <div className="@container/demo flex flex-col gap-3">
      <p className="text-small-relaxed text-pretty text-muted-foreground">{hint}</p>
      <div className="flex flex-wrap items-center gap-1">
        <button type="button" onClick={handleEdit} className={PageButtons.SECONDARY_SM}>
          Edit explain-codebase
        </button>
        <button type="button" onClick={handleReconnect} className={PageButtons.SECONDARY_SM}>
          Reconnect gpu-box
        </button>
        <button type="button" onClick={handleStartOver} className={PageButtons.QUIET_SM}>
          Start over
        </button>
      </div>
      <div className="flex h-[540px] overflow-hidden rounded-[12px] border border-border bg-background">
        <div className={`min-w-0 flex-1 overflow-y-auto px-4 pt-6 pb-6 [scrollbar-width:thin] ${panel ? 'hidden @min-[44rem]/demo:block' : ''}`}>
          <div className="flex flex-col gap-1 px-2 pb-4">
            <h4 className="text-heading text-foreground">Skills</h4>
            <p className="text-control text-pretty text-muted-foreground">Skills you've found on your local machine, each a folder with a SKILL.md in it.</p>
          </div>
          {children}
        </div>
        {panel && <div className="w-full shrink-0 overflow-y-auto border-border [scrollbar-width:thin] @min-[44rem]/demo:w-[360px] @min-[44rem]/demo:border-l">{panel}</div>}
      </div>
    </div>
  );
}
