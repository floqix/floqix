import { ExternalLink } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { SetupPhase } from '../lib/interfaces/SetupPhase';
import type { DemoRun } from '../lib/demoRun';

// What a numbered step holds besides its steps, the same in every option: the command to run on
// a remote host, in a box like CommandBox's, cut to two lines (the demo can't copy it), or, once
// every step has run, Sign in with your browser (onSignIn), and then which account is signed in.
interface PhaseExtrasProps {
  phase: SetupPhase;
  run: DemoRun;
  onSignIn: () => void;
}

export function PhaseExtras({ phase, run, onSignIn }: PhaseExtrasProps) {
  function handleSignIn() {
    onSignIn();
  }

  if (phase.hostCommand) {
    return (
      <div className="rounded-lg border border-command-border bg-command-card px-3 py-2">
        <p className="line-clamp-2 font-mono text-small-relaxed text-command-text [overflow-wrap:anywhere]">{phase.hostCommand}</p>
      </div>
    );
  }
  if (!phase.signIn) return null;
  if (run.signedIn) return <p className="text-small-relaxed text-muted-foreground">Claude is signed in as ada@example.com.</p>;
  return (
    <div className="flex">
      <button type="button" disabled={!run.ran} onClick={handleSignIn} className={`${DIALOG_BUTTONS_SMALL.primary} max-w-full`}>
        <span className="truncate">Sign in with your browser</span>
        <ExternalLink size={13} aria-hidden="true" className="shrink-0" />
      </button>
    </div>
  );
}
