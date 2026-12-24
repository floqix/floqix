import { useEffect } from 'react';
import type { SignInProps } from '@/pages/sign-in-terminal-review/lib/interfaces/SignInProps';
import { DemoDialog } from './sign-in-demo/components/DemoDialog';
import { TerminalBox } from './terminal-box/TerminalBox';

// How long the dialog stays once Claude is signed in, so you see that it worked.
const STAYS_MS = 1300;

// Option C's terminal, in a dialog over what you were doing, 720px wide, with room for 16
// lines. It opens with the keyboard in the terminal and closes by itself once Claude is
// signed in. Closed sooner, claude waits on, and the terminal shows all it printed when you
// open it again.
export function TerminalDialog({ signIn }: SignInProps) {
  const { step } = signIn.view();

  useEffect(() => {
    if (step !== 'signed-in') return undefined;
    const timer = window.setTimeout(signIn.closeWindow, STAYS_MS);
    return () => window.clearTimeout(timer);
  }, [step, signIn]);

  function handleClose() {
    signIn.closeWindow();
  }

  return (
    <DemoDialog title="Sign Claude in on localhost" description="Open the link, sign in on Claude's page, then paste the code it gives you here." width="wide" onClose={handleClose}>
      <div className="px-5 pb-5">
        <TerminalBox signIn={signIn} rows={16} alone />
      </div>
    </DemoDialog>
  );
}
