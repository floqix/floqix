import { useEffect, useRef } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AddressFields } from '@/pages/container-setup-review/components/AddressFields';
import { CommandBox } from '@/pages/container-setup-review/components/command-box/CommandBox';
import { DemoPopup } from '@/pages/container-setup-review/components/DemoPopup';
import { LookingLine } from '@/pages/container-setup-review/components/LookingLine';
import { OwnSteps } from '@/pages/container-setup-review/components/OwnSteps';
import { SignInPanel } from '@/pages/container-setup-review/components/SignInPanel';
import { StepLine } from '@/pages/container-setup-review/components/StepLine';
import type { SetupPopupProps } from '@/pages/container-setup-review/lib/interfaces/SetupPopupProps';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';
import { TickedStep } from './components/TickedStep';

// Option C: today's numbered page, made live. Every step is there from the start and stays
// where it is, whole, and each number turns into a green check by itself as its step is
// done: once the other computer answers, once the container is connected, and once Claude
// is signed in, which waits, greyed out, until there's a container to sign in on. New
// project on the container waits at the foot until all of it is done, or goes on without
// the sign-in as Sign in later.
export function ChecklistPopup({ setup, onBack, onClose, onContinue }: SetupPopupProps) {
  const continueRef = useRef<HTMLButtonElement>(null);
  const state = setup.state();
  const { part, found } = state;
  const here = state.setupCase === 'this';
  const connected = state.ended.connect !== undefined;
  const ready = part === 'ready';

  useEffect(() => {
    if (ready) continueRef.current?.focus({ preventScroll: true });
  }, [ready]);

  function handleBack() {
    onBack();
  }

  function handleContinue() {
    onContinue();
  }

  const reaching = SetupWords.step(state.steps.verify === 'pending' ? 'reach' : 'verify', state);

  return (
    <DemoPopup title="Add a container" description={SetupWords.summary(state)} onBack={connected ? undefined : onBack} onClose={onClose}>
      <div className="min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <ol className="flex flex-col">
          {here ? (
            <TickedStep number={1} title="Start the container on this computer" done={connected}>
              <OwnSteps state={state} steps={SetupWords.START_STEPS} label="Starting the container" />
            </TickedStep>
          ) : (
            <>
              <TickedStep number={1} title="Where the app reaches it" done={found === 'computer' || found === 'container'}>
                <AddressFields setup={setup} />
              </TickedStep>
              <TickedStep number={2} title={`Run this on ${SetupWords.nameOf(state)}`} done={connected}>
                <CommandBox setup={setup} />
                {part === 'start' ? (
                  <LookingLine state={state} />
                ) : (
                  <ul>
                    <StepLine state={connected ? 'done' : 'running'} title={connected ? `Connected to ${SetupWords.nameOf(state)}` : reaching.title} detail={connected ? reaching.title : ''} />
                  </ul>
                )}
              </TickedStep>
            </>
          )}
          <TickedStep number={here ? 2 : 3} title="Sign Claude in" done={ready} waiting={!connected} last>
            {/* As tall as the sign-in's two rows, so the page stays where it is once it's done. */}
            <div className="min-h-[57px]">
              {ready ? (
                <p className="text-small-relaxed text-muted-foreground">{SetupWords.signedIn()}</p>
              ) : (
                <SignInPanel setup={setup} waiting={!connected} focusOnArrival={part === 'sign-in'} />
              )}
            </div>
          </TickedStep>
        </ol>
      </div>
      <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
        {!connected && (
          <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
            Back
          </button>
        )}
        {part === 'sign-in' && (
          <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS.secondary}>
            Sign in later
          </button>
        )}
        <button ref={continueRef} type="button" disabled={!ready} onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
          New project on {SetupWords.nameOf(state)}
        </button>
      </div>
    </DemoPopup>
  );
}
