import { useState, type ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { DemoScenario, type ProjectCount, type WayIn } from '../../lib/demoScenario';
import { DemoSessions } from '../../lib/demoSessions';
import { DemoChat } from './components/DemoChat';
import { DemoSidebar } from './components/DemoSidebar';
import { ScenarioPickers } from './components/ScenarioPickers';

// A small Floqix that an option's Projects page (children, drawn for the demo's sessions) is
// tried in: the sidebar, and beside it, or under it where there's no room, the page, or the chat
// of a session you open from either. Over it are the picks that every demo shares, the way in
// and how many projects there are (ScenarioPickers), and what to try (hint); under it, what a
// click that would leave the demo does, and Start over. pinnedOnly has the sidebar list only
// some of the projects, as in option D (see DemoSessions.isInSidebar).
interface DemoAppProps {
  hint: string;
  pinnedOnly?: boolean;
  children: (demo: DemoSessions) => ReactNode;
}

export function DemoApp({ hint, pinnedOnly = false, children }: DemoAppProps) {
  const { wayIn, count } = DemoScenario.useDemoScenario();
  const runIds = IdSource.useIdSource();
  const [runId, setRunId] = useState(0);

  function handleStartOver() {
    setRunId(runIds.newId());
  }

  return (
    <div className="flex flex-col gap-3">
      <ScenarioPickers wayIn={wayIn} count={count} />
      <p className="text-small text-pretty text-muted-foreground">{hint}</p>
      <DemoRun key={`${count} ${runId}`} wayIn={wayIn} count={count} pinnedOnly={pinnedOnly} onStartOver={handleStartOver}>
        {children}
      </DemoRun>
    </div>
  );
}

// One run of a demo, from the page being open on the sample projects.
interface DemoRunProps {
  wayIn: WayIn;
  count: ProjectCount;
  pinnedOnly: boolean;
  onStartOver: () => void;
  children: (demo: DemoSessions) => ReactNode;
}

function DemoRun({ wayIn, count, pinnedOnly, onStartOver, children }: DemoRunProps) {
  const demo = DemoSessions.useDemoSessions(count);
  const session = demo.openSession();

  function handleStartOver() {
    onStartOver();
  }

  return (
    <>
      <div className="@container">
        <div className="relative flex h-[720px] overflow-hidden rounded-[12px] border border-border bg-sidebar @max-[620px]:h-[900px] @max-[620px]:flex-col">
          <DemoSidebar demo={demo} wayIn={wayIn} pinnedOnly={pinnedOnly} />
          <div className="my-2 mr-2 min-h-0 min-w-0 flex-1 overflow-hidden rounded-[10px] bg-background @max-[620px]:mt-0 @max-[620px]:ml-2">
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
        <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
          Start over
        </button>
      </div>
    </>
  );
}
