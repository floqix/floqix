import type { ReactNode } from 'react';
import { ExternalLink } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoHost } from '../../../lib/demo-host/demoHost';

// Opens Claude's page in your browser to sign Claude in on a host, or opens it again, as the
// app's own panel does (see ClaudeSignInPanel), saying which it does (children). In a demo no
// page opens, and the sign-in goes on by itself after a moment. It's a grey button beside, or
// after, one that matters more (quiet).
interface BrowserButtonProps {
  host: DemoHost;
  quiet?: boolean;
  children: ReactNode;
}

export function BrowserButton({ host, quiet = false, children }: BrowserButtonProps) {
  function handleClick() {
    host.signIn();
  }

  return (
    <button type="button" onClick={handleClick} className={quiet ? DIALOG_BUTTONS_SMALL.secondary : DIALOG_BUTTONS_SMALL.primary}>
      {children}
      <ExternalLink size={13} aria-hidden="true" />
    </button>
  );
}
