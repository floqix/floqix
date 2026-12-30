import { useEffect, useRef } from 'react';
import { ArrowUp, Folder, Plus } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import { PickWords } from '../../../lib/pickWords';
import { CopyIcon } from '../../CopyIcon';

// The session on screen before and after a form, a new project's first one once you've created it,
// as the app opens it now: its text box in the middle, which takes nothing here. The bar over it is
// the demo's own, for what the sidebar does in the app: the project's name, and the buttons that
// open Project settings and New project. Under the text box, for the demo too, is what Claude has
// there, and how its copies are. covered is whether a dialog is over it. Once a form has closed, the
// focus is on Project settings, or on New project while there's no project.
interface SessionSceneProps {
  demo: DemoApp;
  covered: boolean;
}

export function SessionScene({ demo, covered }: SessionSceneProps) {
  const settingsRef = useRef<HTMLButtonElement>(null);
  const newProjectRef = useRef<HTMLButtonElement>(null);
  const project = demo.project();
  const state = demo.worstState();
  const counts = project ? PickWords.counts(demo.library().withIds(new Set(project.picks))) : '';

  useEffect(() => {
    if (!covered && demo.takesFocus()) (settingsRef.current ?? newProjectRef.current)?.focus({ preventScroll: true });
  }, [covered]);

  function handleNewProject() {
    demo.openNewProject();
  }

  function handleSettings() {
    demo.openSettings();
  }

  return (
    <div inert={covered} className="flex h-full flex-col">
      <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-x-2 pr-2 pl-4">
        <p className="flex min-w-0 items-center gap-1.5 text-small text-muted-foreground">
          {project && <Folder size={14} aria-hidden="true" className="shrink-0" />}
          <span className="truncate">{project ? `${project.name} · Session 1` : 'Session 1'}</span>
        </p>
        <div className="flex items-center">
          {project && (
            <button ref={settingsRef} type="button" onClick={handleSettings} className={PageButtons.QUIET_SM}>
              Project settings
            </button>
          )}
          <button ref={newProjectRef} type="button" onClick={handleNewProject} className={PageButtons.QUIET_SM}>
            New project
          </button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 pb-10">
        <div aria-hidden="true" className="flex w-full max-w-[560px] flex-col gap-3 rounded-[18px] border border-border bg-card px-4 py-3">
          <p className="text-prompt text-passive">Explain how this project is structured</p>
          <div className="flex items-center justify-between text-muted-foreground">
            <Plus size={14} />
            <span className="grid size-7 place-items-center rounded-full bg-status-quiet text-on-dark">
              <ArrowUp size={14} />
            </span>
          </div>
        </div>
        {project && (
          <p className="flex max-w-full items-center gap-1.5 text-small text-muted-foreground">
            {state && <CopyIcon state={state} />}
            {counts ? `${counts}${state ? ` · ${state.label}` : ''}` : 'No skills, MCP servers, or plugins picked'}
          </p>
        )}
      </div>
    </div>
  );
}
