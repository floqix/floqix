import { Refresh } from '@mynaui/icons-react';
import { TurnError } from '@/components/claude-input/components/message-list/components/turn/components/TurnError';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoHost } from '../lib/demoHost';
import { DemoStatus } from '../lib/demoStatus';
import { DemoWords } from '../lib/demoWords';
import { ErrorWords } from '../lib/errorWords';
import { ChatBanner } from './ChatBanner';
import { CommandLine } from './CommandLine';
import { DemoApp } from './demo-app/DemoApp';
import { DemoStage } from './demo-app/DemoStage';
import { FixButton } from './FixButton';
import { HostRowButton } from './HostRowButton';
import { SignInButtons } from './SignInButtons';

// Option A: each problem has its own fix, where the app shows it already. A rejected sign-in
// ends the turn in the app's sign-in card, and the offline banner says why and what to do. The
// app can't restart anything on a host, so what needs that is a command to run there.
export function FixInPlaceDemo() {
  return <DemoStage canRestart={false}>{(host) => <FixInPlace host={host} />}</DemoStage>;
}

interface FixInPlaceProps {
  host: DemoHost;
}

function FixInPlace({ host }: FixInPlaceProps) {
  const { name } = host.words;
  const problem = host.problem();
  const busy = host.activity() !== undefined;
  const wrong = problem !== undefined || busy;
  const startsHere = problem === 'stopped' && host.words.startCommand === undefined;
  const fix = problem === 'signed-out' ? 'Sign in' : startsHere ? 'Start' : 'Retry';

  function handleFix() {
    if (problem === 'signed-out') host.signIn();
    else if (startsHere) host.start();
    else host.connect();
  }

  return (
    <DemoApp
      host={host}
      hostRow={
        wrong && (
          <HostRowButton
            label={busy ? `${name}, ${DemoStatus.of(host).words.toLowerCase()}` : `${fix} on ${name}`}
            name={name}
            state={busy ? DemoStatus.of(host).words : fix}
            disabled={busy}
            onClick={handleFix}
          />
        )
      }
      banner={host.isOffline() && <OfflineBanner host={host} onFix={handleFix} />}
      statusFix={
        problem !== undefined &&
        !busy && (
          <FixButton label={`${fix} on ${name}`} onClick={handleFix}>
            {fix}
          </FixButton>
        )
      }
      endingOf={(turn) => (turn.why === 'sign-in' && problem === 'signed-out' ? <SignInCard host={host} /> : <TurnError text={ErrorWords.ofTurn(turn, host.words)} />)}
    />
  );
}

// Why the host is offline, what to do about it, and Retry, or Start container where the app
// can start it itself (onFix).
interface OfflineBannerProps {
  host: DemoHost;
  onFix: () => void;
}

function OfflineBanner({ host, onFix }: OfflineBannerProps) {
  const { words } = host;
  const stopped = host.problem() === 'stopped';
  const activity = host.activity();
  const startsHere = stopped && words.startCommand === undefined;

  function handleFix() {
    onFix();
  }

  if (activity === 'restarting') return <ChatBanner tone="busy" words={`${words.name} is restarting.`} />;
  if (activity === 'starting') return <ChatBanner tone="busy" words="Starting the container…" />;
  return (
    <ChatBanner
      tone="offline"
      words={`${words.name} is offline.`}
      note={stopped ? `${DemoWords.theRunner(words)} isn't running.${startsHere ? '' : ' Start it there:'}` : `${words.noAnswer}. ${words.unreachableFix}`}
    >
      {stopped && words.startCommand !== undefined && <CommandLine command={words.startCommand} />}
      <button type="button" disabled={activity !== undefined} onClick={handleFix} className={DIALOG_BUTTONS_SMALL.secondary}>
        {activity === 'connecting' ? (
          'Connecting'
        ) : startsHere ? (
          'Start container'
        ) : (
          <>
            <Refresh size={14} aria-hidden="true" />
            Retry
          </>
        )}
      </button>
    </ChatBanner>
  );
}

// The card a turn ends in while Claude isn't signed in on the host, drawn as the app's own (see
// SignInCard). When signing in fails too, it says why, and what to do about it there.
interface SignInCardProps {
  host: DemoHost;
}

function SignInCard({ host }: SignInCardProps) {
  const { words } = host;
  const failed = host.signInFailed() && host.activity() === undefined;
  const title = `Sign Claude in on ${words.name}`;

  return (
    <div className="flex flex-col gap-1.5">
      <section aria-label={title} className="flex flex-col gap-1 rounded-2xl border bg-card px-4 py-3.5">
        <h4 className="text-title text-foreground">{title}</h4>
        {failed ? (
          <div className="flex flex-col items-start gap-2">
            <p role="alert" className="text-small-relaxed text-destructive">
              Claude couldn't sign in. {ErrorWords.ofSignIn(words)}
            </p>
            {words.signInFix === undefined ? (
              <>
                <p className="text-small-relaxed text-muted-foreground">
                  Restarting the container undoes changes to its network settings, and stops Claude in every session there. Run this on{' '}
                  {words.startCommand === undefined ? 'your local machine' : words.name}, then sign in again:
                </p>
                <CommandLine command={words.restartCommand} />
              </>
            ) : (
              <p className="text-small-relaxed text-muted-foreground">{words.signInFix}</p>
            )}
            <SignInButtons host={host} again quiet />
          </div>
        ) : (
          <SignInButtons host={host} about="Anthropic rejected Claude's sign-in there. Sign in again on Claude's page in your browser, and your message goes again by itself." />
        )}
      </section>
      <div aria-hidden="true" className="h-4" />
    </div>
  );
}
