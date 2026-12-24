import { useEffect, useRef } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { DemoPopup } from '@/pages/container-setup-review/components/DemoPopup';
import { SetupChapters } from '@/pages/container-setup-review/components/setup-chapters/SetupChapters';
import type { SetupPopupProps } from '@/pages/container-setup-review/lib/interfaces/SetupPopupProps';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

// Option A: the setup in three chapters (SetupChapters), as Add a host has it, each
// opening by itself as the one before it finishes. At its foot, Back until the container
// is connected; then Sign in later, which goes on without Claude signed in; and once it's
// ready, New project on the container, which takes the focus.
export function ChaptersPopup({ setup, onBack, onClose, onContinue }: SetupPopupProps) {
  const continueRef = useRef<HTMLButtonElement>(null);
  const state = setup.state();
  const connected = state.ended.connect !== undefined;
  const ready = state.part === 'ready';

  useEffect(() => {
    if (ready) continueRef.current?.focus({ preventScroll: true });
  }, [ready]);

  function handleBack() {
    onBack();
  }

  function handleContinue() {
    onContinue();
  }

  return (
    <DemoPopup title="Add a container" description={SetupWords.summary(state)} onBack={connected ? undefined : onBack} onClose={onClose}>
      <div className="min-h-0 overflow-y-auto px-2 pb-1 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <SetupChapters setup={setup} />
      </div>
      <div className="flex shrink-0 items-center justify-end gap-2 p-4 pt-3">
        {!connected && (
          <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
            Back
          </button>
        )}
        {state.part === 'sign-in' && (
          <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS.secondary}>
            Sign in later
          </button>
        )}
        {ready && (
          <button ref={continueRef} type="button" onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
            New project on {SetupWords.nameOf(state)}
          </button>
        )}
      </div>
    </DemoPopup>
  );
}
