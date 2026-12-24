import { useEffect, useRef } from 'react';
import { ExternalLink } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { SignInState } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';
import { BusyLine } from './components/BusyLine';
import { CodeForm } from './components/CodeForm';

// Signs Claude in on a host (hostId) without leaving the app for a terminal there, as the
// user picked in a design review: Sign in with your browser opens Claude's own page, and
// the sign-in goes on by itself once you've signed in there. The page opens only when you
// press, so no browser window comes up over what you're doing. While it waits for you, the
// same place offers to open the page again, or to use a code instead, for a browser that
// can't come back by itself (CodeForm). It shows where the sign-in has got to, which
// HostSignIns keeps, so another panel for the same host shows the same.
//
// It keeps two rows, a line of text and its buttons, so what's around it stays where it
// is: the line says before you press what will happen (about), or in red, what came of
// the last attempt; then what it's waiting on, after a spinner (BusyLine); and at the
// end, alone, which account Claude is signed in as. While claude there is asked whether
// it's signed in, and until there's a host to sign in on, the buttons are disabled; while
// it signs in, there's nothing to press, and they go. Sign in with your browser takes the
// focus as the sign-in comes up, when asked to (focusOnArrival), so Enter goes on, but
// never from a field you're typing in. It takes it too when the buttons come back after a
// sign-in that didn't work, unless you've moved on to something else since. A screen
// reader hears the line each time it changes. In a chat too narrow for a button, its
// label is truncated.
interface ClaudeSignInPanelProps {
  hostId: number | undefined;
  about?: string;
  focusOnArrival?: boolean;
}

export function ClaudeSignInPanel({
  hostId,
  about = "Claude's own page opens in your browser. Sign in there, and this goes on by itself.",
  focusOnArrival = false,
}: ClaudeSignInPanelProps) {
  const signIns = HostSignIns.useHostSignIns();
  const signInRef = useRef<HTMLButtonElement>(null);
  const lastStep = useRef<SignInState['step']>(undefined);
  const state = hostId === undefined ? undefined : (signIns.stateOf(hostId) ?? { step: 'checking' });
  const step = state?.step;
  // Whether Claude's page is open in your browser, so it's there that you go on.
  const opened = step === 'browser';
  // Nothing can be pressed until claude there has said that it isn't signed in.
  const waiting = step === undefined || step === 'checking';

  useEffect(() => {
    const focused = document.activeElement;
    const typing = focused?.matches('input, textarea') ?? false;
    const cameBack = lastStep.current === 'finishing' && focused === document.body;
    if (step === 'signed-out' && (cameBack || (focusOnArrival && !typing))) signInRef.current?.focus();
    lastStep.current = step;
  }, [step, focusOnArrival]);

  // Opens Claude's page, or opens it again.
  function handleSignIn() {
    if (hostId !== undefined) signIns.signIn(hostId, 'browser');
  }

  function handleUseCode() {
    if (hostId !== undefined) signIns.signIn(hostId, 'code');
  }

  function handleCode(code: string) {
    if (hostId !== undefined) signIns.giveCode(hostId, code);
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div role="status" className="text-small-relaxed text-muted-foreground">
        <SignInLine state={state} about={about} onOpenAgain={handleUseCode} />
      </div>
      {step === 'code' && <CodeForm onSubmit={handleCode} />}
      {step !== 'code' && step !== 'finishing' && step !== 'signed-in' && (
        <div className="flex flex-wrap gap-2">
          <button
            ref={signInRef}
            type="button"
            disabled={waiting}
            onClick={handleSignIn}
            className={`${opened ? DIALOG_BUTTONS_SMALL.secondary : DIALOG_BUTTONS_SMALL.primary} max-w-full`}
          >
            <span className="truncate">{opened ? 'Open the page again' : 'Sign in with your browser'}</span>
            <ExternalLink size={13} aria-hidden="true" className="shrink-0" />
          </button>
          <button type="button" disabled={waiting} onClick={handleUseCode} className={`${DIALOG_BUTTONS_SMALL.secondary} max-w-full`}>
            <span className="truncate">Use a code instead</span>
          </button>
        </div>
      )}
    </div>
  );
}

// The panel's line of text, for where the sign-in has got to (state), or about, before
// you've started it and while there's no host to sign in on. While the page shows a code,
// the line has what opens that page again (onOpenAgain).
interface SignInLineProps {
  state: SignInState | undefined;
  about: string;
  onOpenAgain: () => void;
}

function SignInLine({ state, about, onOpenAgain }: SignInLineProps) {
  function handleOpenAgain() {
    onOpenAgain();
  }

  if (state?.step === 'checking') return <BusyLine>Checking whether Claude is signed in there…</BusyLine>;
  if (state?.step === 'opening') return <BusyLine>Opening Claude's page in your browser…</BusyLine>;
  if (state?.step === 'browser') return <BusyLine>Waiting for your browser. This goes on by itself once you've signed in there.</BusyLine>;
  if (state?.step === 'finishing') return <BusyLine>Signing Claude in…</BusyLine>;
  if (state?.step === 'signed-in') return state.account === undefined ? 'Claude is signed in there.' : `Claude is signed in as ${state.account}.`;
  if (state?.step === 'code') {
    return (
      <p>
        {state.problem === undefined ? (
          "Sign in on Claude's page, then paste the code it shows here."
        ) : (
          <>
            <span className="text-destructive">{state.problem}</span> Paste the whole code again, or get a new one.
          </>
        )}{' '}
        <button
          type="button"
          onClick={handleOpenAgain}
          className="cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Open the page again
        </button>
      </p>
    );
  }
  if (state?.problem !== undefined) return <span className="text-destructive">{state.problem}</span>;
  return about;
}
