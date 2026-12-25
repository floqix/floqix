import type { HostListing } from '../lib/HostListing';

// Each status in words, with the colour of its dot: green while Claude can work there, red
// while the app can't reach the host, amber where Claude waits for you to install Claude Code
// or to sign it in, and grey while something is under way.
const STATUSES: Record<HostListing['status'], { words: string; dot: string }> = {
  connected: { words: 'Connected', dot: 'bg-success' },
  connecting: { words: 'Connecting', dot: 'bg-status-quiet' },
  offline: { words: 'Offline', dot: 'bg-destructive' },
  'not-set-up': { words: 'Not set up', dot: 'bg-destructive' },
  'not-installed': { words: 'Not installed', dot: 'bg-caution' },
  installing: { words: 'Installing', dot: 'bg-status-quiet' },
  'signed-out': { words: 'Signed out', dot: 'bg-caution' },
  'signing-in': { words: 'Signing in', dot: 'bg-status-quiet' },
};

// Whether Claude can work on a host (status): a dot and its word, as a colour alone would
// be lost on some, and after it what puts a problem right, as a task's Status holds Start:
// Retry (onRetry) while it's offline, or in a row, Install where Claude Code isn't
// installed (onInstall), and Sign in where Claude is signed out (onSignIn). Each is named
// for the host (name) for screen readers.
interface HostStatusCellProps {
  name: string;
  status: HostListing['status'];
  onRetry: () => void;
  onInstall?: () => void;
  onSignIn?: () => void;
}

export function HostStatusCell({ name, status, onRetry, onInstall, onSignIn }: HostStatusCellProps) {
  const { words, dot } = STATUSES[status];

  function handleRetry() {
    onRetry();
  }

  function handleInstall() {
    onInstall?.();
  }

  function handleSignIn() {
    onSignIn?.();
  }

  return (
    <span className="flex min-w-0 items-center gap-1.5 text-small text-foreground">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dot}`} />
      <span className="truncate">{words}</span>
      {status === 'offline' && <FixButton label={`Retry ${name}`} words="Retry" onClick={handleRetry} />}
      {status === 'not-installed' && onInstall && <FixButton label={`Install Claude Code on ${name}`} words="Install" onClick={handleInstall} />}
      {status === 'signed-out' && onSignIn && <FixButton label={`Sign in on ${name}`} words="Sign in" onClick={handleSignIn} />}
    </span>
  );
}

// The small grey button after a status (words), named label for screen readers.
interface FixButtonProps {
  label: string;
  words: string;
  onClick: () => void;
}

function FixButton({ label, words, onClick }: FixButtonProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={handleClick}
      className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active"
    >
      {words}
    </button>
  );
}
