import type { ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoArtifacts } from '../lib/demoArtifacts';

// The side panel as a demo draws it: its title, what an option puts under that (toolbar),
// and the list (children), which scrolls on its own; and under the panel, two buttons that
// have Claude make a commit and change a preview (demo), to see where each goes.
interface DemoPanelProps {
  demo: DemoArtifacts;
  toolbar?: ReactNode;
  children: ReactNode;
}

export function DemoPanel({ demo, toolbar, children }: DemoPanelProps) {
  function handleAdd() {
    demo.addCommit();
  }

  function handleEdit() {
    demo.editPreview();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="mx-auto flex h-[540px] w-full max-w-[400px] flex-col overflow-hidden rounded-[10px] border border-border bg-background">
        <header className="flex shrink-0 flex-col gap-2 px-4 pt-2.5 pb-3">
          <h4 className="text-subtitle text-foreground">Artifacts</h4>
          {toolbar}
        </header>
        <div tabIndex={0} role="region" aria-label="Artifacts" className="min-h-0 flex-1 overflow-y-auto pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          {children}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={handleAdd} className={DIALOG_BUTTONS_SMALL.secondary}>
          Make a commit
        </button>
        <button type="button" onClick={handleEdit} className={DIALOG_BUTTONS_SMALL.secondary}>
          Change the pricing preview
        </button>
      </div>
    </div>
  );
}
