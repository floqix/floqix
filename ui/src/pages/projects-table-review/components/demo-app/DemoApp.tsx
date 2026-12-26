import { useState, type ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoScenario, type ProjectSet } from '../../lib/demoScenario';
import { DemoSessions } from '../../lib/demoSessions';
import { DemoChat } from './components/DemoChat';
import { DemoSidebar } from './components/DemoSidebar';
import { ProjectSetPicker } from './components/ProjectSetPicker';

// A small Floqix that an option's Projects page (children, drawn for the demo's sessions) is
// tried in: the sidebar, and beside it the page, or the chat of a session you open from either.
// Where the page would lose a column to the sidebar, it's there alone. Over it are the pick that
// every demo shares, which projects there are (ProjectSetPicker), and what to try (hint); under it,
// what a click that would leave the demo does, the way back from a chat, and Start over.
interface DemoAppProps {
  hint: string;
  children: (demo: DemoSessions) => ReactNode;
}

export function DemoApp({ hint, children }: DemoAppProps) {
  const set = DemoScenario.useProjectSet();
  const runIds = IdSource.useIdSource();
  const [runId, setRunId] = useState(0);

  function handleStartOver() {
    setRunId(runIds.newId());
  }

  return (
    <div className="flex flex-col gap-3">
      <ProjectSetPicker picked={set} />
      <p className="text-small text-pretty text-muted-foreground">{hint}</p>
      <DemoRun key={`${set} ${runId}`} set={set} onStartOver={handleStartOver}>
        {children}
      </DemoRun>
    </div>
  );
}

// One run of a demo, from the page being open on the sample projects of a set.
interface DemoRunProps {
  set: ProjectSet;
  onStartOver: () => void;
  children: (demo: DemoSessions) => ReactNode;
}

function DemoRun({ set, onStartOver, children }: DemoRunProps) {
  const demo = DemoSessions.useDemoSessions(set);
  const session = demo.openSession();

  function handleBack() {
    demo.openPage();
  }

  function handleStartOver() {
    onStartOver();
  }

  return (
    <>
      <div className="@container">
        <div className="relative flex h-[730px] overflow-hidden rounded-[12px] border border-border bg-sidebar">
          <DemoSidebar demo={demo} />
          <div className="my-2 mr-2 min-h-0 min-w-0 flex-1 overflow-hidden rounded-[10px] bg-background @max-[950px]:ml-2">
            {/* Kept while a chat is open, so the page is as you left it when you go back. */}
            <div hidden={session !== undefined} className="h-full">
              {children(demo)}
            </div>
            {session && <DemoChat key={session.id} demo={demo} session={session} />}
          </div>
        </div>
      </div>
      <div className="flex min-h-7 items-center justify-between gap-4">
        <p aria-live="polite" className="min-w-0 text-small text-muted-foreground">
          {demo.said()}
        </p>
        <div className="flex shrink-0 gap-2">
          {session && (
            <button type="button" onClick={handleBack} className={PageButtons.SECONDARY_SM}>
              Back to Projects
            </button>
          )}
          <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
            Start over
          </button>
        </div>
      </div>
    </>
  );
}
