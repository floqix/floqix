import { CheckCircle, Terminal } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MockSignIn } from '@/pages/sign-in-terminal-review/lib/mockSignIn';
import { AccountChips } from './components/AccountChips';
import { TerminalScreen } from './components/TerminalScreen';

// The terminal that signs Claude in in the container, drawn as the box of a command in Add
// a container (CommandBox): white, with a 1px edge, 8px corners and a grey band across its
// top. The band says that it's a terminal, where there's room, and has which account to
// sign in with (AccountChips), until Claude is signed in. Under it is the terminal
// (TerminalScreen), rows lines tall.
//
// With alone, nothing around the box says how the sign-in went, so the band does: which
// account Claude is signed in as, or Run again, once claude has ended without signing in.
interface TerminalBoxProps {
  signIn: MockSignIn;
  rows: number;
  alone?: boolean;
}

export function TerminalBox({ signIn, rows, alone = false }: TerminalBoxProps) {
  const { step, account } = signIn.view();
  const signedIn = step === 'signed-in';

  function handleRunAgain() {
    signIn.runAgain();
    signIn.focus();
  }

  return (
    <div className="@container overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-border bg-block-header py-1 pr-1.5 pl-3">
        <span className={`items-center gap-1.5 text-small font-medium text-muted-foreground @min-[380px]:flex ${signedIn && !alone ? 'flex' : 'hidden'}`}>
          <Terminal size={13} aria-hidden="true" className="shrink-0" />
          Terminal
        </span>
        {!signedIn && (
          <div className="-ml-1.5 flex flex-wrap items-center gap-1.5 @min-[380px]:ml-0">
            <AccountChips value={account} disabled={step === 'checking' || step === 'idle'} onChange={signIn.changeAccount} />
            {alone && step === 'ended' && (
              <button type="button" onClick={handleRunAgain} className={DIALOG_BUTTONS_SMALL.primary}>
                Run again
              </button>
            )}
          </div>
        )}
        {signedIn && alone && (
          <p role="status" className="flex min-w-0 items-center gap-1.5 pr-1.5 text-small text-muted-foreground">
            <CheckCircle size={14} aria-hidden="true" className="shrink-0 animate-in text-success duration-200 fade-in-0 zoom-in-60 motion-reduce:animate-none" />
            <span className="truncate">Signed in as {MockSignIn.EMAIL}</span>
          </p>
        )}
      </div>
      <TerminalScreen signIn={signIn} rows={rows} />
    </div>
  );
}
