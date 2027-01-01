import { useEffect, useRef } from 'react';
import { ExternalLink } from '@mynaui/icons-react';
import { BusyLine } from '@/components/claude-sign-in-panel/components/BusyLine';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoContainer } from '../lib/demo-container/demoContainer';

// Signing Claude in in a demo's container, as the app does it (see ClaudeSignInPanel), through a
// browser that answers by itself. Until Claude Code is there, its button is disabled.
interface DemoSignInProps {
  container: DemoContainer;
}

export function DemoSignIn({ container }: DemoSignInProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const step = container.signInState()?.step;
  const isSignedOut = step === 'signed-out';

  useEffect(() => {
    if (isSignedOut && container.isUsed() && !document.activeElement?.matches('input')) buttonRef.current?.focus({ preventScroll: true });
  }, [isSignedOut]);

  function handleSignIn() {
    container.signInWithBrowser();
  }

  if (step === 'browser') return <BusyLine>Waiting for your browser. This goes on by itself once you&apos;ve signed in there.</BusyLine>;
  if (step === 'signed-in') return <p className="text-small-relaxed text-muted-foreground">Claude is signed in as you@example.com.</p>;
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-small-relaxed text-muted-foreground">Claude&apos;s own page opens in your browser. Sign in there, and this goes on by itself.</p>
      <div className="flex">
        <button ref={buttonRef} type="button" disabled={!isSignedOut} onClick={handleSignIn} className={DIALOG_BUTTONS_SMALL.primary}>
          Sign in with your browser
          <ExternalLink size={13} aria-hidden="true" className="shrink-0" />
        </button>
      </div>
    </div>
  );
}
