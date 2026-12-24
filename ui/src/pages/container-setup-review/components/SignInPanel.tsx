import { useEffect, useRef } from 'react';
import { ExternalLink } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { BusyLine } from '@/pages/container-setup-review/components/BusyLine';
import { CodeForm } from '@/pages/container-setup-review/components/CodeForm';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';

// Signing Claude in in the container, without leaving the app for a terminal: Sign in with
// your browser, which opens Claude's own page there, and goes on by itself once you've
// signed in. The page isn't opened until you press, so no browser window comes up over
// what you're doing. While it waits, the same place offers to open the page again, or to
// use a code instead, for a browser that can't finish by itself (CodeForm).
//
// Before you press, it says what will happen (about). It keeps two rows throughout, a line
// of text and its buttons, so what's around it stays where it is; once Claude is signed
// in, only a line is left. The button takes the focus as the sign-in comes up
// (focusOnArrival), so Enter goes on, but never from a field you're typing in, such as a
// chat's text box. Until there's a container to sign in on, it's disabled (waiting).
interface SignInPanelProps {
  setup: PretendSetup;
  about?: string;
  waiting?: boolean;
  focusOnArrival?: boolean;
}

export function SignInPanel({
  setup,
  about = "Claude's own page opens in your browser. Sign in there, and this goes on by itself.",
  waiting = false,
  focusOnArrival = false,
}: SignInPanelProps) {
  const { signIn } = setup.state();
  const signInRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const typing = document.activeElement?.matches('input, textarea') ?? false;
    if (focusOnArrival && !typing) signInRef.current?.focus({ preventScroll: true });
  }, [focusOnArrival]);

  function handleSignIn() {
    setup.openBrowser();
  }

  function handleUseCode() {
    setup.openForCode();
  }

  if (signIn === 'code') {
    return (
      <div className="flex flex-col gap-2.5">
        <p className="text-small-relaxed text-muted-foreground">
          Sign in on Claude's page, then paste the code it shows here.{' '}
          <button
            type="button"
            onClick={handleUseCode}
            className="cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Open it again
          </button>
        </p>
        <CodeForm onSubmit={setup.submitCode} />
      </div>
    );
  }

  if (signIn === 'done') return <p className="text-small-relaxed text-muted-foreground">It stays signed in there, for every project in this container.</p>;

  const busy = signIn === 'browser' || signIn === 'checking';
  return (
    <div className="flex flex-col gap-2.5">
      {busy ? (
        <BusyLine>{signIn === 'browser' ? "Waiting for your browser. This goes on by itself once you've signed in there." : "Checking Claude's sign-in…"}</BusyLine>
      ) : (
        <p className="text-small-relaxed text-muted-foreground">{about}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          ref={signInRef}
          type="button"
          disabled={waiting || signIn === 'checking'}
          onClick={handleSignIn}
          className={signIn === 'needed' ? DIALOG_BUTTONS_SMALL.primary : DIALOG_BUTTONS_SMALL.secondary}
        >
          {signIn === 'needed' ? 'Sign in with your browser' : 'Open it again'}
          <ExternalLink size={13} aria-hidden="true" />
        </button>
        <button type="button" disabled={waiting || signIn === 'checking'} onClick={handleUseCode} className={DIALOG_BUTTONS_SMALL.secondary}>
          Use a code instead
        </button>
      </div>
    </div>
  );
}
