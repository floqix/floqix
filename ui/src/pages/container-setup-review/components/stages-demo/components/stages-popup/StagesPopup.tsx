import { useEffect, useRef, type ReactNode } from 'react';
import { ExternalLink } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AddressFields } from '@/pages/container-setup-review/components/AddressFields';
import { CommandBox } from '@/pages/container-setup-review/components/command-box/CommandBox';
import { CopyCommandButton } from '@/pages/container-setup-review/components/CopyCommandButton';
import { DemoPopup } from '@/pages/container-setup-review/components/DemoPopup';
import { LookingLine } from '@/pages/container-setup-review/components/LookingLine';
import type { SetupPopupProps } from '@/pages/container-setup-review/lib/interfaces/SetupPopupProps';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';
import { ConnectStage } from './components/ConnectStage';
import { ReadyStage } from './components/ReadyStage';
import { SignInStage } from './components/SignInStage';
import { StartHereStage } from './components/StartHereStage';
import { Stepper } from './components/Stepper';

// How long the popup says the container is ready before it goes on to a project in it.
const READY_MS = 1100;

// Option B: one step at a time. The steps show in a row across the top (Stepper), and
// under them the one under way fills the popup, which keeps its size; the next slides in
// by itself as it finishes. A near-black button at the popup's foot is always the next
// thing for you to do, copying the command or signing in, and there's none while it's the
// app's turn. Once the container is ready, it says so for a moment, and then goes on to a
// project in it by itself.
export function StagesPopup({ setup, onBack, onClose, onContinue }: SetupPopupProps) {
  const signInRef = useRef<HTMLButtonElement>(null);
  const state = setup.state();
  const { part, signIn } = state;
  const connected = state.ended.connect !== undefined;

  useEffect(() => {
    if (part === 'sign-in') signInRef.current?.focus({ preventScroll: true });
    if (part !== 'ready') return undefined;
    const timer = window.setTimeout(onContinue, READY_MS);
    return () => window.clearTimeout(timer);
  }, [part, onContinue]);

  function handleBack() {
    onBack();
  }

  function handleLater() {
    onContinue();
  }

  function handleSignIn() {
    setup.openBrowser();
  }

  let stage: ReactNode;
  if (part === 'start' && state.setupCase === 'this') stage = <StartHereStage state={state} />;
  else if (part === 'start') {
    stage = (
      <div className="flex flex-col gap-3">
        <h5 className="text-state-heading text-foreground">Run this on {SetupWords.nameOf(state)}</h5>
        <AddressFields setup={setup} />
        <CommandBox setup={setup} copiedBelow />
        <LookingLine state={state} />
      </div>
    );
  } else if (part === 'connect') stage = <ConnectStage state={state} />;
  else if (part === 'sign-in') stage = <SignInStage setup={setup} />;
  else stage = <ReadyStage state={state} />;

  return (
    <DemoPopup title="Add a container" description={SetupWords.summary(state)} onBack={connected ? undefined : onBack} onClose={onClose}>
      <Stepper state={state} />
      <div className="h-[340px] shrink-0 overflow-x-hidden overflow-y-auto border-t border-border px-5 pt-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div key={part} className={`h-full ${part === 'start' ? '' : 'animate-in duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0 slide-in-from-right-6 motion-reduce:animate-none'}`}>
          {stage}
        </div>
      </div>
      <div className="flex h-15 shrink-0 items-center justify-end gap-2 px-4">
        {!connected && (
          <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
            Back
          </button>
        )}
        {part === 'start' && state.setupCase !== 'this' && <CopyCommandButton setup={setup} large />}
        {part === 'sign-in' && (
          <>
            <button type="button" onClick={handleLater} className={DIALOG_BUTTONS.secondary}>
              Sign in later
            </button>
            {signIn !== 'code' && (
              <button ref={signInRef} type="button" disabled={signIn === 'checking'} onClick={handleSignIn} className={signIn === 'needed' ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
                {signIn === 'needed' ? 'Sign in with your browser' : 'Open it again'}
                <ExternalLink size={14} aria-hidden="true" />
              </button>
            )}
          </>
        )}
      </div>
    </DemoPopup>
  );
}
