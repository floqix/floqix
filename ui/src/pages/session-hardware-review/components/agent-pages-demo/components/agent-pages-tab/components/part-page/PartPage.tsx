import { useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp } from '@mynaui/icons-react';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import { Subagents } from '@/components/claude-input/subagents';
import { IconButton } from '@/components/common/IconButton';
import { CommandPeaks } from '@/pages/session-hardware-review/components/CommandPeaks';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { LoadWords } from '@/pages/session-hardware-review/lib/loadWords';
import { SessionParts } from '@/pages/session-hardware-review/lib/sessionParts';
import { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';
import { PartGraph } from './components/PartGraph';
import { ProcessTable } from './components/ProcessTable';

// What each kind of part is called at the top of its page.
const KINDS: Record<SessionPart['kind'], string> = { main: 'Agent', subagent: 'Subagent', claude: 'Shared by every agent', servers: 'Shared by every agent' };

// A part of the session on a page of its own (part), in option D's list's place. At its
// top, as on a commit's view (see CommitView): the back arrow (backArrow), which goes back
// to the list (onBack), as Escape anywhere on the page does, and the arrows to the part
// before and after it (onPrevious and onNext, missing at the ends, which turns their arrow
// off). Under them, its name, its state, how long it has worked and what kind of agent it
// is; its CPU and its memory over the last 5 minutes, a graph each as wide as the panel;
// every process of every command it runs, none folded away (see ProcessTable), whose
// programs onStop stops; and the commands it ran before, with the most each took. Pointing
// at a graph turns the figures and the processes to that moment. now is the time on the
// simulation's clock.
//
// Its look: as a commit's view, sliding in from the right over 200ms, but not under
// reduced motion; the name in 15px semibold over a line of 11px grey; the graphs 20px
// apart; each list under a caption in 12px medium grey.
interface PartPageProps {
  part: SessionPart;
  now: number;
  backArrow: RefObject<HTMLButtonElement | null>;
  onPrevious?: () => void;
  onNext?: () => void;
  onBack: () => void;
  onStop: (key: string) => void;
}

export function PartPage({ part, now, backArrow, onPrevious, onNext, onBack, onStop }: PartPageProps) {
  const [back, setBack] = useState<number>();
  // The arrows, so a step to the first or last part, which turns off the arrow just
  // pressed, hands the focus to the other one rather than drop it.
  const previousArrow = useRef<HTMLButtonElement>(null);
  const nextArrow = useRef<HTMLButtonElement>(null);
  const running = SessionParts.running(part, back);
  const earlier = SessionParts.earlier(part);
  const at = now - (back ?? 0) * SessionSimulation.STEP_SECONDS;

  function handleBack() {
    onBack();
  }

  function handlePrevious() {
    onPrevious?.();
    requestAnimationFrame(() => {
      if (previousArrow.current?.disabled) nextArrow.current?.focus();
    });
  }

  function handleNext() {
    onNext?.();
    requestAnimationFrame(() => {
      if (nextArrow.current?.disabled) previousArrow.current?.focus();
    });
  }

  // Escape goes back to the list, unless a graph took it first, to go back to now.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onBack();
  }

  return (
    <div onKeyDown={handleKeyDown} className="flex h-full animate-in flex-col fade-in-0 slide-in-from-right-4 duration-200 motion-reduce:animate-none">
      <header className={`flex shrink-0 items-center gap-1 pt-2.5 pb-1 pl-2 ${SidePanelCorner.CLEAR}`}>
        <IconButton ref={backArrow} label="Back to the whole session" title="Back (Esc)" onClick={handleBack}>
          <ArrowLeft size={14} aria-hidden="true" />
        </IconButton>
        <p className="min-w-0 flex-1 truncate text-small text-muted-foreground">{KINDS[part.kind]}</p>
        <IconButton ref={previousArrow} label="Previous" title="Previous" disabled={!onPrevious} onClick={handlePrevious}>
          <ChevronUp size={14} aria-hidden="true" />
        </IconButton>
        <IconButton ref={nextArrow} label="Next" title="Next" disabled={!onNext} onClick={handleNext}>
          <ChevronDown size={14} aria-hidden="true" />
        </IconButton>
      </header>
      <div
        key={part.key}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pt-2 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="flex flex-col gap-1.5">
          <h2 className="text-subtitle wrap-break-word text-foreground">{part.name}</h2>
          <p className="flex items-center gap-1.5 text-caption text-muted-foreground tabular-nums">
            {SessionParts.isAgent(part) ? (
              <>
                <AgentDot state={part.state} />
                {SessionParts.waits(part) ? 'Waiting for you' : Subagents.STATE_LABELS[part.state]} · {LoadWords.duration((part.endedAt ?? now) - part.startedAt)} · {part.detail}
              </>
            ) : (
              part.detail
            )}
          </p>
        </div>
        {part.peak.memory > 0 ? (
          <>
            <PartGraph measure="cpu" history={part.history} back={back} onBackChange={setBack} />
            <PartGraph measure="memory" history={part.history} back={back} onBackChange={setBack} pointOnly />
          </>
        ) : null}
        {running.length > 0 ? (
          <ProcessTable title={back === undefined ? 'Running now' : `Running ${LoadWords.ago(back)}`} part={part} programs={running} at={at} back={back} onStop={onStop} />
        ) : null}
        {earlier.length > 0 && SessionParts.isAgent(part) ? (
          <section className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-3 text-caption text-muted-foreground">
              <h3 className="text-small font-medium">Earlier commands</h3>
              <span>Peak</span>
            </div>
            <CommandPeaks commands={earlier} />
          </section>
        ) : null}
        {SessionParts.unmeasured(part).map((words) => (
          <p key={words} className="text-caption text-pretty text-muted-foreground">
            {words}
          </p>
        ))}
      </div>
    </div>
  );
}
