import { useEffect, useState } from 'react';
import { ExternalLink, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoHost } from '../lib/demoHost';
import { DemoWords } from '../lib/demoWords';
import { ErrorWords } from '../lib/errorWords';
import type { SelfRepair } from '../lib/selfRepair';
import { ChatBanner } from './ChatBanner';
import { CommandLine } from './CommandLine';

// What the app is doing by itself about the host that failed, or needs you for, and once Claude
// works there again, which sessions went on, across the top of every chat there.
interface SelfRepairBannerProps {
  host: DemoHost;
  repair: SelfRepair;
}

export function SelfRepairBanner({ host, repair }: SelfRepairBannerProps) {
  const [closed, setClosed] = useState(false);
  const { words } = host;
  const { name, runner } = words;
  const local = words.startCommand === undefined;
  const working = host.sessions().working().length;
  const stopped = host.sessions().stopped().length;
  const wentOn = host.sessions().wentOn().length;
  const activity = host.activity();

  function handleSignIn() {
    host.signIn();
  }

  function handleRestart() {
    host.restart();
  }

  function handleRestartOnceDone() {
    repair.restartOnceDone();
  }

  function handleTryNow() {
    host.connect();
  }

  function handleClose() {
    setClosed(true);
  }

  if (activity === 'connecting') return <ChatBanner tone="busy" words={`Connecting to ${name}…`} />;
  if (activity === 'starting') return <ChatBanner tone="busy" words="The container had stopped, so Floqix is starting it…" />;
  if (activity === 'restarting') return <ChatBanner tone="busy" words={`Claude couldn't sign in there, so Floqix is restarting the ${runner}…`} />;
  if (activity === 'finishing') return <ChatBanner tone="busy" words="Signing Claude in…" />;
  if (activity === 'browser') {
    return (
      <ChatBanner tone="busy" words="Waiting for your browser.">
        <button type="button" onClick={handleSignIn} className={DIALOG_BUTTONS_SMALL.secondary}>
          Open the page again
          <ExternalLink size={13} aria-hidden="true" />
        </button>
      </ChatBanner>
    );
  }

  const problem = host.problem();
  if (problem === 'unreachable') {
    return (
      <ChatBanner tone="offline" words={`${words.unreachable}.`} note={words.unreachableFix}>
        <RetryCountdown onRetry={handleTryNow} />
        <button type="button" onClick={handleTryNow} className={DIALOG_BUTTONS_SMALL.secondary}>
          Try now
        </button>
      </ChatBanner>
    );
  }
  if (problem === 'stopped') {
    if (local) return <ChatBanner tone="busy" words="The container had stopped, so Floqix is starting it…" />;
    return (
      <ChatBanner tone="needs" words={`${DemoWords.theRunner(words)} on ${name} isn't running.`} note="Start it there, and Claude goes on by itself:">
        <CommandLine command={words.startCommand ?? ''} />
      </ChatBanner>
    );
  }
  if (problem === 'signed-out' && host.signInFailed()) {
    if (!host.restartHelpsSignIn()) {
      return (
        <ChatBanner tone="failed" words={`Claude couldn't sign in on ${name}.`} note={`${ErrorWords.ofSignIn(words)} ${words.signInFix ?? ''}`}>
          <button type="button" onClick={handleSignIn} className={DIALOG_BUTTONS_SMALL.primary}>
            Sign in again
            <ExternalLink size={13} aria-hidden="true" />
          </button>
        </ChatBanner>
      );
    }
    if (repair.waitsForClaude()) return <ChatBanner tone="busy" words={`Restarting the ${runner} once Claude is done in ${DemoWords.sessions(working)}…`} />;
    return (
      <ChatBanner tone="failed" words={`Claude couldn't sign in on ${name}.`} note={`Restarting the ${runner} can put that right, but stops Claude in ${DemoWords.sessions(working)}.`}>
        <button type="button" onClick={handleRestartOnceDone} className={DIALOG_BUTTONS_SMALL.primary}>
          Restart once Claude is done
        </button>
        <button type="button" onClick={handleRestart} className={DIALOG_BUTTONS_SMALL.secondary}>
          Restart now
        </button>
      </ChatBanner>
    );
  }
  if (problem === 'signed-out') {
    return (
      <ChatBanner tone="needs" words={`Claude's sign-in on ${name} no longer works.`} note={`Sign in again, and ${DemoWords.sessions(stopped)} ${stopped === 1 ? 'goes' : 'go'} on by ${stopped === 1 ? 'itself' : 'themselves'}.`}>
        <button type="button" onClick={handleSignIn} className={DIALOG_BUTTONS_SMALL.primary}>
          Sign in with your browser
          <ExternalLink size={13} aria-hidden="true" />
        </button>
      </ChatBanner>
    );
  }
  if (closed) return null;
  return (
    <ChatBanner
      tone="done"
      words={`Claude works on ${name} again.`}
      note={wentOn > 0 ? `${DemoWords.sessions(wentOn)} went on by ${wentOn === 1 ? 'itself' : 'themselves'}.` : 'It worked on meanwhile, so nothing stopped.'}
    >
      <IconButton label="Close" onClick={handleClose}>
        <X size={14} aria-hidden="true" />
      </IconButton>
    </ChatBanner>
  );
}

// How long until the app tries to reach the host again, in seconds, which it then does by
// itself (onRetry).
interface RetryCountdownProps {
  onRetry: () => void;
}

const RETRY_MS = 8000;

function RetryCountdown({ onRetry }: RetryCountdownProps) {
  const [dueAt] = useState(() => Date.now() + RETRY_MS);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const ticks = setInterval(() => setNow(Date.now()), 250);
    const due = setTimeout(onRetry, RETRY_MS);
    return () => {
      clearInterval(ticks);
      clearTimeout(due);
    };
  }, []);

  return (
    <span aria-hidden="true" className="text-small text-muted-foreground tabular-nums">
      Trying again in {Math.max(1, Math.ceil((dueAt - now) / 1000))} s
    </span>
  );
}
