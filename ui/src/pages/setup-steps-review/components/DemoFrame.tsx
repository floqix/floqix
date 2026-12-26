import { useEffect, useRef, useState, type ComponentType } from 'react';
import { X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS, DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoStepsProps } from '../lib/interfaces/DemoStepsProps';
import { DemoRun } from '../lib/demoRun';
import { type DemoKind, SetupScript } from '../lib/setupScript';

// How long a second of a step takes in the demos, in ms, so a whole setup plays in about 25s.
const TICK_MS = 300;

// A chip of the kinds of host, as CommandBox draws its systems' chips. Kept whole for Tailwind.
const CHIP =
  'h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none';

// Every option's demo: which host to set up, as chips; what plays the setup, Pause or Play,
// Next step, Fail this step, which makes the running step fail, and Start over; and under them
// Add a container or Add a host as the dialog draws it, its ✕ only for show, holding the
// option's steps (Steps), with Sign in later and New project on the host at its bottom right.
// Each demo starts with the container on a remote host, playing from the first step, so only
// the design differs. A screen reader hears each step as it starts, and each failure.
interface DemoFrameProps {
  Steps: ComponentType<DemoStepsProps>;
}

export function DemoFrame({ Steps }: DemoFrameProps) {
  const [run, setRun] = useState(() => DemoRun.start('remote-container'));
  const scrollRef = useRef<HTMLDivElement>(null);
  const current = run.current();
  const announcement = current ? `${run.failed ? 'Failed' : 'Now'}: ${current.command.label}` : run.signedIn ? 'Claude is signed in.' : 'Ready to sign Claude in.';

  useEffect(() => {
    if (!run.playing || run.failed || run.ran) return;
    const timer = setTimeout(() => setRun((now) => now.tick()), TICK_MS);
    return () => clearTimeout(timer);
  }, [run]);

  // Keeps the step that runs or failed in view, within the dialog's own scrolling, as the
  // page around the demo stays where it is.
  useEffect(() => {
    const box = scrollRef.current;
    const row = box?.querySelector<HTMLElement>('[data-step-state="running"], [data-step-state="failed"]');
    if (!box || !row) return;
    const top = row.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    const bottom = top + row.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = top - 24;
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight + 24;
  }, [run.at, run.failed, run.kind]);

  function handleKind(kind: DemoKind) {
    setRun(DemoRun.start(kind));
  }

  function handlePlaying() {
    setRun(run.togglePlaying());
  }

  function handleNext() {
    setRun(run.next());
  }

  function handleFail() {
    setRun(run.fail());
  }

  function handleRestart() {
    setRun(DemoRun.start(run.kind));
  }

  function handleRetry() {
    setRun(run.retry());
  }

  function handleSignIn() {
    setRun(run.signIn());
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <div role="radiogroup" aria-label="Host to set up" className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg bg-muted p-1">
          {SetupScript.KINDS.map(({ kind, label }) => (
            <button
              key={kind}
              type="button"
              role="radio"
              aria-checked={run.kind === kind}
              onClick={() => handleKind(kind)}
              className={`${CHIP} ${run.kind === kind ? 'bg-card text-foreground shadow-elevation-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handlePlaying} disabled={run.failed || run.ran} className={DIALOG_BUTTONS_SMALL.secondary}>
            {run.playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={handleNext} disabled={run.failed || run.ran} className={DIALOG_BUTTONS_SMALL.secondary}>
            Next step
          </button>
          <button type="button" onClick={handleFail} disabled={run.failed || run.ran} className={DIALOG_BUTTONS_SMALL.secondary}>
            Fail this step
          </button>
          <button type="button" onClick={handleRestart} className={DIALOG_BUTTONS_SMALL.secondary}>
            Start over
          </button>
        </div>
      </div>
      <div className="sr-only" role="status">
        {announcement}
      </div>
      <div className="flex flex-col rounded-[12px] border border-border bg-card shadow-elevation-sm">
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h4 className="text-subtitle">{run.kind === 'ssh-host' ? 'Add a host' : 'Add a container'}</h4>
          <span aria-hidden="true" className="text-muted-foreground">
            <X size={16} />
          </span>
        </div>
        <div ref={scrollRef} className="max-h-[560px] overflow-y-auto px-5 pt-1 pb-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <Steps run={run} onRetry={handleRetry} onSignIn={handleSignIn} />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 p-4 pt-3">
          {!run.signedIn && (
            <button type="button" className={DIALOG_BUTTONS.secondary}>
              Sign in later
            </button>
          )}
          <button type="button" disabled={!run.signedIn} className={DIALOG_BUTTONS.primary}>
            <span className="max-w-72 truncate">New project on {run.name}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
