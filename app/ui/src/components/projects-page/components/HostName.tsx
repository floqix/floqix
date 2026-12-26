import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { Host, HostStatus } from '@/lib/bridge';

// What each status of a host says, in the Hosts page's words, with the colour of its dot: nothing
// while Claude can work there.
const STATUSES: Record<HostStatus, { words: string; dot: string } | undefined> = {
  connected: undefined,
  connecting: { words: 'Connecting', dot: 'bg-status-quiet' },
  offline: { words: 'Offline', dot: 'bg-destructive' },
};

// Where a project's sessions run (host, or the local machine without one), in its row on the
// Projects page: the icon of its kind, as the Hosts page and New project have it, and its name.
// While Claude can't work on a host (status), a dot and a word after the name say so, for a
// container and an SSH host alike, and not what's wrong, as on the Hosts page, which has the
// Reconnect that puts it right.
//
// Its look: 12px, a host's name in near-black and Local machine in grey, so that the projects on a
// host stand out, as most are on the local machine; the icon 16px and grey, which a narrow column
// leaves out; and the status in 11px grey after the name, or under it where there's no room for
// both. A name too long for the column is truncated, and pointing at it shows all of it.
interface HostNameProps {
  host?: Host;
  status?: HostStatus;
}

export function HostName({ host, status }: HostNameProps) {
  const problem = status && STATUSES[status];
  const Icon = !host ? Monitor : host.linux ? Servers : Box;
  const name = host?.name ?? 'Local machine';

  return (
    <span className="@container block">
      <span className="flex min-w-0 items-center gap-2">
        <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground @max-[6.5rem]:hidden" />
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
          <span title={name} className={`max-w-full truncate text-small ${host ? 'text-foreground' : 'text-muted-foreground'}`}>
            {name}
          </span>
          {problem && (
            <span className="flex shrink-0 items-center gap-1 text-caption text-muted-foreground">
              <span aria-hidden="true" className={`size-1.5 rounded-full ${problem.dot}`} />
              {problem.words}
            </span>
          )}
        </span>
      </span>
    </span>
  );
}
