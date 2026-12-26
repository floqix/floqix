import type { ReactNode } from 'react';
import { StepLine } from '@/components/StepLine';
import { CheckWords } from '../../lib/checkWords';
import type { CheckedPart, DemoHost } from '../../lib/demo-host/demoHost';
import { RestartOffer } from '../RestartOffer';
import { BrowserButton } from './components/BrowserButton';
import { CommandLine } from './components/CommandLine';

// A check of what has to work on a host (part), as Add a container and Add a host show their
// steps: whether it works, and when it doesn't, what puts it right. In a row of the table
// (inRow), Reconnect and Sign in are the row's own button, so they aren't here again.
interface CheckLineProps {
  host: DemoHost;
  part: CheckedPart;
  inRow?: boolean;
}

export function CheckLine({ host, part, inRow = false }: CheckLineProps) {
  const state = host.stateOf(part);
  const needsFix = state === 'failed' || state === 'needs' || (part === 'sign-in' && host.activity() === 'browser');

  return (
    <StepLine state={state} title={CheckWords.titleOf(host, part)} detail={state === 'done' ? CheckWords.detailOf(part) : undefined}>
      {needsFix && (
        <div className="flex flex-col items-start gap-2 pb-1">
          <CheckFix host={host} part={part} inRow={inRow} />
        </div>
      )}
    </StepLine>
  );
}

// What to do about the check that didn't pass, or that waits for you.
interface CheckFixProps {
  host: DemoHost;
  part: CheckedPart;
  inRow: boolean;
}

function CheckFix({ host, part, inRow }: CheckFixProps) {
  const { name, unreachableFix, startCommand } = host.words;

  if (part === 'host') return <Help>{unreachableFix}</Help>;
  if (part === 'runner') {
    if (startCommand === undefined) return <Help>Reconnect starts it.</Help>;
    return (
      <>
        <Help>Start it with this on {name}, and the app connects by itself.</Help>
        <CommandLine command={startCommand} />
      </>
    );
  }
  return <SignInFix host={host} inRow={inRow} />;
}

// What signs Claude in again, or while Claude's page is open, opens it again; and when signing
// in failed, why, with a restart where that can put it right.
interface SignInFixProps {
  host: DemoHost;
  inRow: boolean;
}

function SignInFix({ host, inRow }: SignInFixProps) {
  if (host.activity() === 'browser') {
    return (
      <>
        <Help>Waiting for your browser. This goes on by itself once you've signed in there.</Help>
        <BrowserButton host={host} quiet>
          Open the page again
        </BrowserButton>
      </>
    );
  }
  if (host.stateOf('sign-in') === 'failed') {
    const again = !inRow && (
      <BrowserButton host={host} quiet={host.restartHelpsSignIn()}>
        Sign in again
      </BrowserButton>
    );
    return (
      <>
        <Help>{CheckWords.signInFailure(host)}</Help>
        {host.restartHelpsSignIn() ? <RestartOffer host={host}>{again}</RestartOffer> : again}
      </>
    );
  }
  return (
    <>
      <Help>Anthropic rejected it. Sign in again on Claude's page in your browser, and your messages go again by themselves.</Help>
      {!inRow && <BrowserButton host={host}>Sign in with your browser</BrowserButton>}
    </>
  );
}

// A sentence or two in grey, on what to do (children).
interface HelpProps {
  children: ReactNode;
}

function Help({ children }: HelpProps) {
  return <p className="max-w-[72ch] text-small-relaxed text-pretty text-muted-foreground">{children}</p>;
}
