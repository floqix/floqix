import type { ReactNode } from 'react';
import { Terminal } from '@mynaui/icons-react';
import { BusyLine } from '@/components/claude-sign-in-panel/components/BusyLine';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { SignInProps } from '@/pages/sign-in-terminal-review/lib/interfaces/SignInProps';
import { MockSignIn } from '@/pages/sign-in-terminal-review/lib/mockSignIn';

// Option C, in the place of today's sign-in buttons: a line that says where the sign-in has
// got to, as today's does, and one button, which opens the terminal in a dialog of its own
// (TerminalDialog). In a chat, the line says what comes after too (after).
export function OpenTerminal({ signIn, after }: SignInProps) {
  const { step } = signIn.view();
  const installing = step === 'installing';

  function handleOpen() {
    signIn.openWindow();
  }

  let line: ReactNode = `Claude Code signs you in itself, in a terminal in the container.${after ? ` ${after}` : ''}`;
  if (installing) line = <BusyLine>Installing Claude Code from Anthropic. It isn't in this container yet.</BusyLine>;
  else if (step === 'checking') line = <BusyLine>Signing Claude in…</BusyLine>;
  else if (step === 'signed-in') line = `Claude is signed in as ${MockSignIn.EMAIL}.`;
  else if (step === 'ended') line = <span className="text-destructive">The sign-in ended before Claude was signed in.</span>;

  return (
    <div className="flex flex-col gap-2.5">
      <div role="status" className="text-small-relaxed text-muted-foreground">
        {line}
      </div>
      {step !== 'signed-in' && (
        <div className="flex">
          <button type="button" onClick={handleOpen} className={installing ? DIALOG_BUTTONS_SMALL.secondary : DIALOG_BUTTONS_SMALL.primary}>
            <Terminal size={13} aria-hidden="true" />
            Open the terminal
          </button>
        </div>
      )}
    </div>
  );
}
