import type { ReactNode } from 'react';
import { Lock } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';

// A code as Claude's page shows one, but which signs in nowhere.
const DEMO_CODE = 'demo-code#not-a-real-one';

// A stand-in for your browser, which the app opens on Claude's own page to sign Claude in:
// plain words in place of that page, with Authorize to agree to the sign-in, and then that
// it's done, or, for signing in with a code, the code to copy into the app. Its edge is
// near-black while there's something to do in it.
interface BrowserWindowProps {
  setup: PretendSetup;
}

export function BrowserWindow({ setup }: BrowserWindowProps) {
  const { browser } = setup.state();
  const yours = browser === 'asking' || browser === 'code';

  function handleAuthorize() {
    setup.authorize();
  }

  function handleCopyCode() {
    void window.clipboard.writeText(DEMO_CODE);
  }

  let page: ReactNode = <p className="text-small text-muted-foreground">Opens when you press Sign in.</p>;
  if (browser === 'asking') {
    page = (
      <>
        <p className="text-control font-medium text-foreground">Let Claude Code use your Claude account?</p>
        <p className="text-small text-muted-foreground">Signed in here as {PretendSetup.ACCOUNT}</p>
        <button type="button" onClick={handleAuthorize} className={DIALOG_BUTTONS_SMALL.primary}>
          Authorize
        </button>
      </>
    );
  } else if (browser === 'code') {
    page = (
      <>
        <p className="text-control font-medium text-foreground">Paste this code into the app</p>
        <code className="rounded-md bg-secondary px-2 py-1 font-mono text-small text-foreground">{DEMO_CODE}</code>
        <button type="button" onClick={handleCopyCode} className={DIALOG_BUTTONS_SMALL.primary}>
          Copy the code
        </button>
      </>
    );
  } else if (browser === 'finished') {
    page = (
      <>
        <p className="text-control font-medium text-foreground">You're signed in</p>
        <p className="text-small text-muted-foreground">Go back to the app. It has gone on by itself.</p>
      </>
    );
  }

  return (
    <section aria-label="Your browser" className={`flex flex-col overflow-hidden rounded-[10px] border bg-card ${yours ? 'border-primary' : 'border-border'}`}>
      <div className="flex h-8 shrink-0 items-center gap-2 border-b border-border bg-block-header px-3 text-caption text-muted-foreground">
        <span className="shrink-0">Your browser</span>
        {browser !== 'closed' && (
          <span className="flex min-w-0 items-center gap-1 rounded-full bg-card px-2 text-caption text-muted-foreground">
            <Lock size={10} aria-hidden="true" className="shrink-0" />
            claude.ai
          </span>
        )}
      </div>
      <div className="flex min-h-[132px] flex-col items-center justify-center gap-2 px-4 py-4 text-center">{page}</div>
    </section>
  );
}
