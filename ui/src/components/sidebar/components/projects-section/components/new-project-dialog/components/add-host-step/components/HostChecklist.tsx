import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ClaudeSignInPanel } from '@/components/claude-sign-in-panel/ClaudeSignInPanel';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/NumberedStep';
import { SetupStepSummary } from '@/components/setup-step-summary/SetupStepSummary';
import type { Host } from '@/lib/bridge';
import { InstallSteps } from '@/lib/installSteps';
import { HostSignIns } from '@/services/hostSignIns';

// The page of Add a container and Add a host, as the user picked in a design review: numbered
// steps, all there from the start, each ticking itself off as it's done, with nothing to press
// between them. First come the steps that get the host set up and connected to (children, as
// many as startSteps); then installing Claude Code there, a step for each thing the installer
// does (InstallSteps), as the user picked in a design review, and signing Claude in there
// (ClaudeSignInPanel), each of which waits, disabled, until the step before it is done: the
// sign-in gets the host only once Claude Code is there.
//
// Once the app has connected to the host, reached has how the app keeps it (see Host), and the
// host, called name, is added at once (onAdd), so it stays added however the dialog goes on.
// Claude Code is installed there then, as a new host comes without it, unless it's there from
// before, and claude is asked whether it's signed in. When it is, all is done: New project on
// the host is enabled and takes the focus, and goes on to the project there (onContinue).
//
// Its look: the steps 20px in from the dialog's sides, scrolling with a thin scrollbar when
// they're taller than the dialog has room for, and at the bottom right, New project on the
// host, near-black, disabled until then. Before it, Back goes back to which kind of host to add
// (onBack), until there's a host, when there's nothing to go back from; and then Sign in later
// goes on without signing Claude in, which a chat there asks for when it needs it.
interface HostChecklistProps {
  name: string;
  reached: Pick<Host, 'reach' | 'linux'> | undefined;
  startSteps: number;
  children: ReactNode;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>) => Host;
  onContinue: () => void;
}

export function HostChecklist({ name, reached, startSteps, children, onBack, onAdd, onContinue }: HostChecklistProps) {
  const signIns = HostSignIns.useHostSignIns();
  // The host's ID, once it has been added.
  const [hostId, setHostId] = useState<number | undefined>(undefined);
  const continueRef = useRef<HTMLButtonElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const added = hostId !== undefined;
  const state = added ? signIns.stateOf(hostId) : undefined;
  const signedIn = state?.step === 'signed-in';
  const installSteps = InstallSteps.useInstallSteps(state);
  const installed = added && InstallSteps.installed(installSteps);

  // Where the steps were scrolled stays while the page is hidden, as it is while you look at
  // the project after it, and comes back with it: Chromium shows them again scrolled a pixel
  // short of where they were, once they're scrolled near their end.
  useEffect(() => {
    const steps = stepsRef.current;
    if (!steps) return;
    let kept = steps.scrollTop;
    let hidden = false;
    function handleScroll() {
      if (!hidden && steps) kept = steps.scrollTop;
    }
    const observer = new ResizeObserver(() => {
      const shows = steps.clientHeight > 0;
      if (hidden && shows) steps.scrollTop = kept;
      hidden = !shows;
    });
    observer.observe(steps);
    steps.addEventListener('scroll', handleScroll);
    return () => {
      observer.disconnect();
      steps.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (reached === undefined) return;
    const { id } = onAdd({ name, address: name, ...reached });
    signIns.install(id);
    setHostId(id);
  }, [reached?.reach]);

  useEffect(() => {
    if (signedIn) continueRef.current?.focus();
  }, [signedIn]);

  function handleBack() {
    onBack();
  }

  function handleContinue() {
    onContinue();
  }

  function handleInstallAgain() {
    if (hostId !== undefined) signIns.install(hostId);
  }

  return (
    <>
      <div ref={stepsRef} className="min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <ol className="flex flex-col">
          {children}
          <NumberedStep number={startSteps + 1} title="Install Claude Code" done={installed} waiting={!added}>
            <SetupStepSummary steps={installSteps} label="Installing Claude Code" onRetry={handleInstallAgain} />
          </NumberedStep>
          <NumberedStep number={startSteps + 2} title="Sign Claude in" done={signedIn} waiting={!installed} last>
            {/* As tall as the sign-in's two rows, so the page stays where it is once it's done. */}
            <div className="min-h-[57px]">
              <ClaudeSignInPanel hostId={installed ? hostId : undefined} focusOnArrival />
            </div>
          </NumberedStep>
        </ol>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        {!added && (
          <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
            Back
          </button>
        )}
        {added && !signedIn && (
          <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS.secondary}>
            Sign in later
          </button>
        )}
        <button ref={continueRef} type="button" disabled={!signedIn} onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
          <span className="max-w-72 truncate">New project on {name}</span>
        </button>
      </div>
    </>
  );
}
