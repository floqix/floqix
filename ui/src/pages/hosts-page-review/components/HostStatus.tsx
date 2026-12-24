import { HostWords } from '../lib/hostWords';
import type { DemoHost } from '../lib/interfaces/DemoHost';

const DOTS = {
  connected: 'bg-success',
  connecting: 'bg-status-quiet',
  offline: 'bg-destructive',
  'signed-out': 'bg-caution',
};

// A host's status, a dot and its word, and at its end, while something keeps Claude from
// working there, the button that puts it right: Retry, or Sign in. Always the word as well as
// the dot, so it doesn't rest on telling colours apart.
interface HostStatusProps {
  host: DemoHost;
  onFix: (host: DemoHost) => void;
}

export function HostStatus({ host, onFix }: HostStatusProps) {
  function handleFix() {
    onFix(host);
  }

  const fix = host.status === 'offline' ? 'Retry' : host.status === 'signed-out' ? 'Sign in' : '';

  return (
    <span className="flex min-w-0 items-center gap-1.5 text-small text-foreground">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${DOTS[host.status]}`} />
      <span className="truncate">{host.status === 'signed-out' ? 'Signed out' : HostWords.STATUSES[host.status]}</span>
      {fix && (
        <button
          type="button"
          aria-label={`${fix} on ${host.name}`}
          onClick={handleFix}
          className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active"
        >
          {fix}
        </button>
      )}
    </span>
  );
}
