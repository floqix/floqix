import { Copy, ExternalLink } from '@mynaui/icons-react';
import { BusyLine } from '@/components/claude-sign-in-panel/components/BusyLine';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { HealthWords, type HealthState } from '../lib/healthWords';
import type { PanelHealthProps } from '../lib/interfaces/PanelHealthProps';

// What the button that puts each problem right says in a host's panel, as in
// ClaudeSignInPanel for the first two.
const FIXES: Partial<Record<HealthState, string>> = {
  rejected: 'Sign in with your browser',
  'not-installed': 'Install Claude Code',
  unconfirmed: 'Test',
  offline: 'Retry',
};

// What the panel says while something is under way.
const BUSY: Partial<Record<HealthState, string>> = {
  'signing-in': "Waiting for your browser. This goes on by itself once you've signed in there.",
  installing: "Installing Claude Code with Anthropic's installer. This can take a minute.",
  connecting: 'Connecting. The app connects again by itself.',
  checking: 'Checking whether Claude can work there.',
};

// What's wrong on a host (host, state) and what to do about it, in its panel: in 12px grey,
// with Claude Code's own error under it, in 11px mono, when there's one to show (error), and
// then the button that puts it right, or for a host server that doesn't answer, the command
// that restarts it there, as the app's key can't. While it's being put right, it says what
// it's waiting on.
interface ProblemHelpProps extends PanelHealthProps {
  error?: string;
}

export function ProblemHelp({ host, state, run, onCopy, error }: ProblemHelpProps) {
  const busy = BUSY[state];
  const fix = FIXES[state];

  if (busy) return <BusyLine>{busy}</BusyLine>;
  if (!HealthWords.isProblem(state)) return null;
  return (
    <div className="flex flex-col items-start gap-2.5">
      <p className="text-small-relaxed text-muted-foreground">{HealthWords.aboutOf(host, state)}</p>
      {error && <p className="font-mono text-caption-relaxed text-muted-foreground select-text [overflow-wrap:anywhere]">{error}</p>}
      {fix && (
        <button type="button" onClick={run.fix} className={DIALOG_BUTTONS_SMALL.primary}>
          {fix}
          {state === 'rejected' && <ExternalLink size={13} aria-hidden="true" className="shrink-0" />}
        </button>
      )}
      {state === 'not-responding' && (
        <>
          <div className="flex w-full items-center gap-2 rounded-lg border border-border bg-card py-1 pr-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-small text-foreground select-text">docker restart floqix</code>
            <button type="button" onClick={onCopy} className={DIALOG_BUTTONS_SMALL.primary}>
              <Copy size={14} aria-hidden="true" />
              Copy
            </button>
          </div>
          <button type="button" onClick={run.restarted} className={PageButtons.QUIET_SM}>
            Demo only: the command has run
          </button>
        </>
      )}
    </div>
  );
}
