import type { HostListing } from '../lib/HostListing';

// Each status in words, with the colour of its dot: green while Claude can work there, red
// while the app can't reach the host, amber where Claude waits for you to install
// Claude Code or to sign it in, and grey while something is under way.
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
// be lost on some. Its text takes the size and colour of what it's in.
interface HostStatusProps {
  status: HostListing['status'];
}

export function HostStatus({ status }: HostStatusProps) {
  const { words, dot } = STATUSES[status];

  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${dot}`} />
      <span className="truncate">{words}</span>
    </span>
  );
}
