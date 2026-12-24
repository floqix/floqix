import type { ReactNode } from 'react';
import { ExternalLink } from '@mynaui/icons-react';
import { BusyLine } from '@/components/claude-sign-in-panel/components/BusyLine';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { SignInProps } from '@/pages/sign-in-terminal-review/lib/interfaces/SignInProps';
import { MockSignIn } from '@/pages/sign-in-terminal-review/lib/mockSignIn';
import { TerminalBox } from './terminal-box/TerminalBox';

// Option B, in the place of today's sign-in buttons: the terminal, and over it a line that
// says what to do next, with at most one button, which opens claude's link or runs claude
// again. The line and its button keep one row 28px tall, so the terminal stays where it is
// from step to step; where there's no room for both, the button goes under the line. In a
// chat, the line says what comes after too (after).
export function GuidedTerminal({ signIn, after }: SignInProps) {
  const { step, ending } = signIn.view();

  function handleOpenPage() {
    signIn.openPage();
  }

  function handleRunAgain() {
    signIn.runAgain();
  }

  let line: ReactNode = `Sign in on Claude's page, then paste the code below.${after ? ` ${after}` : ''}`;
  if (step === 'installing') line = <BusyLine>Installing Claude Code from Anthropic. It isn't in this container yet.</BusyLine>;
  else if (step === 'code') line = 'Paste the code below, then press Enter.';
  else if (step === 'checking') line = <BusyLine>Signing Claude in…</BusyLine>;
  else if (step === 'signed-in') line = `Claude is signed in as ${MockSignIn.EMAIL}.`;
  else if (step === 'ended') {
    line = (
      <>
        <span className="text-destructive">{ending === 'rejected' ? "Claude didn't accept that code." : 'You stopped the sign-in.'}</span> Run it again for a new link.
      </>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div role="status" className="min-w-0 flex-1 basis-56 text-small-relaxed text-muted-foreground">
          {line}
        </div>
        {(step === 'link' || step === 'starting') && (
          <button type="button" disabled={step === 'starting'} onClick={handleOpenPage} className={DIALOG_BUTTONS_SMALL.primary}>
            Open Claude's page
            <ExternalLink size={13} aria-hidden="true" />
          </button>
        )}
        {step === 'code' && (
          <button type="button" onClick={handleOpenPage} className={DIALOG_BUTTONS_SMALL.secondary}>
            Open the page again
            <ExternalLink size={13} aria-hidden="true" />
          </button>
        )}
        {step === 'ended' && (
          <button type="button" onClick={handleRunAgain} className={DIALOG_BUTTONS_SMALL.primary}>
            Run again
          </button>
        )}
      </div>
      <TerminalBox signIn={signIn} rows={9} />
    </div>
  );
}
