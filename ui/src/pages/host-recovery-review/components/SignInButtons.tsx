import { useEffect, useRef } from 'react';
import { ExternalLink } from '@mynaui/icons-react';
import { BusyLine } from '@/components/claude-sign-in-panel/components/BusyLine';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoHost } from '../lib/demoHost';

// Signs Claude in on a demo's host, as the app's own panel does (see ClaudeSignInPanel): what
// it's for (about) over Sign in with your browser, or once Claude's page is open, what it's
// waiting on, over Open the page again. In a demo no page opens, and the sign-in goes on by
// itself after a moment. While the app can't reach the host, there's nothing to press, and it
// says when there will be. again names the button for a sign-in that has failed before, and quiet
// makes it a second choice beside another. The button takes focus as it comes, when asked to
// (focusOnArrival).
interface SignInButtonsProps {
  host: DemoHost;
  about?: string;
  again?: boolean;
  quiet?: boolean;
  focusOnArrival?: boolean;
}

export function SignInButtons({ host, about, again = false, quiet = false, focusOnArrival = false }: SignInButtonsProps) {
  const signInRef = useRef<HTMLButtonElement>(null);
  const activity = host.activity();

  useEffect(() => {
    if (focusOnArrival) signInRef.current?.focus();
  }, [focusOnArrival]);

  function handleSignIn() {
    host.signIn();
  }

  if (host.isOffline()) return <p className="text-small-relaxed text-muted-foreground">You can sign in once {host.words.name} connects.</p>;
  if (activity === 'finishing') return <BusyLine>Signing Claude in…</BusyLine>;
  if (activity === 'browser') {
    return (
      <div className="flex flex-col items-start gap-2">
        <BusyLine>Waiting for your browser. This goes on by itself once you've signed in there.</BusyLine>
        <button type="button" onClick={handleSignIn} className={DIALOG_BUTTONS_SMALL.secondary}>
          Open the page again
          <ExternalLink size={13} aria-hidden="true" />
        </button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-2">
      {about !== undefined && <p className="text-small-relaxed text-muted-foreground">{about}</p>}
      <button ref={signInRef} type="button" onClick={handleSignIn} className={quiet ? DIALOG_BUTTONS_SMALL.secondary : DIALOG_BUTTONS_SMALL.primary}>
        {again ? 'Sign in again' : 'Sign in with your browser'}
        <ExternalLink size={13} aria-hidden="true" />
      </button>
    </div>
  );
}
