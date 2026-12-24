import { useEffect, useRef } from 'react';
import { Globe, Lock } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MockSignIn } from '@/pages/sign-in-terminal-review/lib/mockSignIn';

const LINK =
  'cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

// A mock of your browser, which comes over the demo once you open claude's link, as the real
// one comes over the app: plain words in place of Claude's page, which asks you to agree to
// the sign-in and then gives you a code. Copying the code takes you back to Floqix. To see
// what claude says when a code is wrong, you can also copy half of it, or one that has
// expired.
interface BrowserWindowProps {
  signIn: MockSignIn;
}

export function BrowserWindow({ signIn }: BrowserWindowProps) {
  const { browser, account } = signIn.view();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    buttonRef.current?.focus({ preventScroll: true });
  }, [browser]);

  function handleAuthorize() {
    signIn.authorize();
  }

  function handleCopyCode() {
    signIn.copyCode('whole');
  }

  function handleCopyHalf() {
    signIn.copyCode('half');
  }

  function handleCopyExpired() {
    signIn.copyCode('expired');
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center p-4">
      <div aria-hidden="true" className="absolute inset-0 animate-in bg-scrim duration-150 fade-in-0" />
      <section
        aria-label="A mock of your browser"
        className="relative flex w-[480px] max-w-full animate-in flex-col overflow-hidden rounded-[10px] border border-border bg-card shadow-popover duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0 slide-in-from-bottom-4 motion-reduce:animate-none"
      >
        <div className="flex h-10 shrink-0 items-center gap-2 border-b border-border bg-sidebar px-3 text-small text-muted-foreground">
          <Globe size={14} aria-hidden="true" className="shrink-0" />
          <span className="shrink-0">Your browser (mock)</span>
          <span className="flex min-w-0 items-center gap-1.5 rounded-full bg-card px-2.5 py-0.5">
            <Lock size={11} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{MockSignIn.PAGES[account].replace('https://', '')}</span>
          </span>
        </div>
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 px-6 py-7 text-center">
          {browser === 'asking' ? (
            <>
              <h5 className="text-subtitle">Let Claude Code use your {account === 'console' ? 'Anthropic Console' : 'Claude'} account?</h5>
              <p className="text-control text-muted-foreground">You're signed in here as {MockSignIn.EMAIL}.</p>
              <button ref={buttonRef} type="button" onClick={handleAuthorize} className={DIALOG_BUTTONS_SMALL.primary}>
                Authorize
              </button>
            </>
          ) : (
            <>
              <h5 className="text-subtitle">Paste this code into Claude Code</h5>
              <code className="max-w-full rounded-md bg-secondary px-2.5 py-1.5 font-mono text-small [overflow-wrap:anywhere]">{MockSignIn.CODES.whole}</code>
              <button ref={buttonRef} type="button" onClick={handleCopyCode} className={DIALOG_BUTTONS_SMALL.primary}>
                Copy it and go back to Floqix
              </button>
              <p className="text-small-relaxed text-muted-foreground">
                To see it go wrong, copy{' '}
                <button type="button" onClick={handleCopyHalf} className={LINK}>
                  half of it
                </button>{' '}
                or{' '}
                <button type="button" onClick={handleCopyExpired} className={LINK}>
                  an expired one
                </button>
                .
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
