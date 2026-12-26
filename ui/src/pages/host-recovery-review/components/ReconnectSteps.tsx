import { StepLine } from '@/components/StepLine';
import { TryAgain } from '@/components/TryAgain';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoHost } from '../lib/demoHost';
import { DemoWords } from '../lib/demoWords';
import { ErrorWords } from '../lib/errorWords';
import type { ReconnectCheck } from '../lib/reconnectCheck';
import { CommandLine } from './CommandLine';
import { SignInButtons } from './SignInButtons';
import { StopsNote } from './StopsNote';

// What Reconnect has found on a host (check), as Add a container and Add a host show their
// steps: a line for each thing that has to work there, and under the one that doesn't, what puts
// it right. In a dialog (inDialog), what goes on takes the focus as it comes.
interface ReconnectStepsProps {
  host: DemoHost;
  check: ReconnectCheck;
  inDialog?: boolean;
}

export function ReconnectSteps({ host, check, inDialog = false }: ReconnectStepsProps) {
  const { words } = host;
  const reach = check.stateOf('host');
  const runner = check.stateOf('runner');
  const claudeCode = check.stateOf('claude-code');
  const signIn = check.stateOf('sign-in');
  const local = words.startCommand === undefined;
  const reachTitle = local ? 'Docker is running' : `${words.name} answers`;
  const runnerTitle = host.activity() === 'restarting' ? `Restarting the ${words.runner}` : host.activity() === 'starting' ? 'Starting the container' : `Checking the ${words.runner}`;

  function handleRetry() {
    host.connect();
  }

  function handleStart() {
    host.start();
  }

  return (
    <ol aria-label={`What has to work on ${words.name}`} className="flex flex-col gap-px">
      <li>
        <StepLine state={reach} title={reach === 'done' ? reachTitle : reach === 'failed' ? words.unreachable : local ? 'Looking for Docker' : `Connecting to ${words.name}`}>
          {reach === 'failed' && <TryAgain fix={`${words.unreachableFix} This goes on by itself once it ${local ? 'runs' : 'answers'}.`} onRetry={handleRetry} />}
        </StepLine>
      </li>
      <li>
        <StepLine
          state={runner}
          title={runner === 'needs' ? `${DemoWords.theRunner(words)} isn't running` : runner === 'running' ? runnerTitle : `${DemoWords.theRunner(words)} is running`}
          detail={runner === 'done' ? `Version ${DemoHost.SERVER_VERSION}` : undefined}
        >
          {runner === 'needs' && (
            <div className="flex flex-col items-start gap-2 pb-1">
              {words.startCommand === undefined ? (
                <button type="button" onClick={handleStart} className={DIALOG_BUTTONS_SMALL.primary}>
                  Start container
                </button>
              ) : (
                <>
                  <p className="text-small-relaxed text-muted-foreground">
                    Start it with this on {words.name}, and the app goes on by itself.
                  </p>
                  <CommandLine command={words.startCommand} />
                </>
              )}
            </div>
          )}
        </StepLine>
      </li>
      <li>
        <StepLine
          state={claudeCode}
          title={claudeCode === 'running' ? 'Checking Claude Code' : 'Claude Code is installed'}
          detail={claudeCode === 'done' ? DemoHost.CLAUDE_VERSION : undefined}
        />
      </li>
      <li>
        <SignInStep host={host} state={signIn} inDialog={inDialog} />
      </li>
    </ol>
  );
}

// Whether Claude is signed in there: when Anthropic rejects its sign-in, what signs it in again,
// and when that fails too, why, and a restart where that can put it right, with what it stops.
interface SignInStepProps {
  host: DemoHost;
  state: ReturnType<ReconnectCheck['stateOf']>;
  inDialog: boolean;
}

function SignInStep({ host, state, inDialog }: SignInStepProps) {
  const { words } = host;
  const signingIn = host.activity() === 'browser' || host.activity() === 'finishing';

  function handleRestart() {
    host.restart();
  }

  if (state === 'done') return <StepLine state="done" title="Claude is signed in" detail={DemoHost.ACCOUNT} />;
  if (state === 'pending') return <StepLine state="pending" title="Claude is signed in" />;
  if (state === 'running' && !signingIn) return <StepLine state="running" title="Checking Claude's sign-in" />;
  if (state === 'failed') {
    return (
      <StepLine state="failed" title="Claude couldn't sign in">
        <div className="flex flex-col items-start gap-2 pb-1">
          <p className="text-small-relaxed text-muted-foreground">
            {ErrorWords.ofSignIn(words)}{' '}
            {words.signInFix ?? 'Restarting the container undoes changes to its network settings, and keeps everything else in it.'}
          </p>
          {host.restartHelpsSignIn() && <StopsNote host={host} />}
          <div className="flex flex-wrap gap-2">
            {host.restartHelpsSignIn() && (
              <button type="button" onClick={handleRestart} className={DIALOG_BUTTONS_SMALL.primary}>
                Restart container
              </button>
            )}
            <SignInButtons host={host} again quiet={host.restartHelpsSignIn()} />
          </div>
        </div>
      </StepLine>
    );
  }
  return (
    <StepLine state={signingIn ? 'running' : 'needs'} title={signingIn ? 'Signing Claude in' : "Claude's sign-in there no longer works"}>
      <div className="pb-1">
        <SignInButtons
          host={host}
          about="Anthropic rejected it. Sign in again on Claude's page in your browser, and your messages go again by themselves."
          focusOnArrival={inDialog}
        />
      </div>
    </StepLine>
  );
}
