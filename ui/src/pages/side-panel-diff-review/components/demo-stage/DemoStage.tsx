import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { MotionConfig } from 'motion/react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import { AskedChanges } from '@/pages/side-panel-diff-review/lib/asked-changes/askedChanges';
import type { DemoRun } from '@/pages/side-panel-diff-review/lib/demo-session/demoRun';
import { DemoSession } from '@/pages/side-panel-diff-review/lib/demo-session/demoSession';
import type { DiffPlace } from '@/pages/side-panel-diff-review/lib/diff-places/diffPlace';
import type { PanelsProps } from '@/pages/side-panel-diff-review/lib/interfaces/PanelsProps';
import type { StagePick } from '@/pages/side-panel-diff-review/lib/interfaces/StagePick';
import { PanelWidths } from '@/pages/side-panel-diff-review/lib/panelWidths';
import { StagePicks } from '@/pages/side-panel-diff-review/lib/stagePicks';
import { DemoWindow } from './components/demo-window/DemoWindow';
import { ScaledWindow } from './components/ScaledWindow';
import { StagePicker } from './components/StagePicker';

// How long Claude works before it asks about the next change, or commits.
const WORKING_MS = 1800;

// What to try, in place of an option's own hint, in a window with no room beside the chat.
const COVERED_HINT =
  'This window has no room beside the chat, so in every option the diff covers it, and the side panel starts closed. Pick a wider window to see how the options differ.';

// What a run has come to (run), in words.
function outcomeOf(run: DemoRun) {
  const count = AskedChanges.ALL.length;
  switch (run.phase) {
    case 'asking':
      return `Claude waits for your answer to change ${run.asked()} of ${count}.`;
    case 'working':
      return run.asked() < count ? 'You allowed it. Claude is working on the next change.' : 'You allowed it. Claude is committing all three.';
    case 'stopped':
      return run.latestAnswer() === 'deny' ? 'You denied it, which stopped Claude.' : 'You stopped Claude.';
    default:
      return 'Claude has made all three changes and committed them.';
  }
}

// An option at work: a session in which Claude asks you to allow three changes to files, one after
// another, with the diff you open where the option puts it (place), as it draws it (Panels). Over it
// are the picks that every demo shares (StagePicker), and what to try (hint), where there's room
// for anything beside the chat.
interface DemoStageProps {
  place: DiffPlace;
  Panels: ComponentType<PanelsProps>;
  hint: string;
}

export function DemoStage({ place, Panels, hint }: DemoStageProps) {
  const pick = StagePicks.useStagePick();
  const covers = new PanelWidths(pick.size.width).covers();
  const runIds = IdSource.useIdSource();
  const [runId, setRunId] = useState(0);

  function handleStartOver() {
    setRunId(runIds.newId());
  }

  return (
    <div className="flex flex-col gap-3">
      <StagePicker picked={pick} />
      <p className="text-small text-pretty text-muted-foreground">{covers ? COVERED_HINT : hint}</p>
      {/* "user" turns the movement off when the system is set to reduce motion, as in a chat. */}
      <MotionConfig reducedMotion="user">
        <StagedRun key={`${pick.start} ${runId}`} place={place} pick={pick} Panels={Panels} onStartOver={handleStartOver} />
      </MotionConfig>
    </div>
  );
}

// One run of the session, from Claude's first question, until Start over (onStartOver) or another
// start has it begin again. Under the window is what has come of it, and a button that has a
// subagent commit, as one may at any time, to see what that does to what you're reading.
interface StagedRunProps {
  place: DiffPlace;
  pick: StagePick;
  Panels: ComponentType<PanelsProps>;
  onStartOver: () => void;
}

function StagedRun({ place, pick, Panels, onStartOver }: StagedRunProps) {
  const widths = useMemo(() => new PanelWidths(pick.size.width), [pick.size]);
  const [session, setSession] = useState(() => DemoSession.start(place, pick.start, widths));
  if (session.now.widths !== widths) setSession(session.resized(widths));
  const { run } = session.now;
  const [subagentDone, setSubagentDone] = useState(false);

  // Claude goes on by itself once it has your answer.
  useEffect(() => {
    if (run.phase !== 'working') return;
    const timer = setTimeout(() => setSession((now) => now.wentOn()), WORKING_MS);
    return () => clearTimeout(timer);
  }, [run]);

  function handleSubagentCommit() {
    setSubagentDone(true);
    setSession(session.subagentCommitted());
  }

  function handleStartOver() {
    onStartOver();
  }

  return (
    <>
      <ScaledWindow size={pick.size}>
        <DemoWindow session={session} Panels={Panels} onChange={setSession} />
      </ScaledWindow>
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p aria-live="polite" className="min-w-0 text-small text-pretty text-muted-foreground">
          {outcomeOf(run)}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={subagentDone} onClick={handleSubagentCommit} className={PageButtons.SECONDARY_SM}>
            Have a subagent commit
          </button>
          <button type="button" onClick={handleStartOver} className={PageButtons.SECONDARY_SM}>
            Start over
          </button>
        </div>
      </div>
    </>
  );
}
