import type { HostListing } from '../lib/HostListing';
import { HostStatus } from './HostStatus';

// Whether Claude can work on a host (status; see HostStatus), and after it what puts a
// problem right, as a task's Status holds Start: Retry (onRetry) while it's offline, or
// in a row, Install where Claude Code isn't installed (onInstall), and Sign in where Claude
// is signed out (onSignIn). Each is named for the host (name) for screen readers.
interface HostStatusCellProps {
  name: string;
  status: HostListing['status'];
  onRetry: () => void;
  onInstall?: () => void;
  onSignIn?: () => void;
}

export function HostStatusCell({ name, status, onRetry, onInstall, onSignIn }: HostStatusCellProps) {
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
      <HostStatus status={status} />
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
