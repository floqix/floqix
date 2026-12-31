import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { Host } from '@/lib/bridge';
import { Availabilities } from '@/lib/availability/availabilities';
import type { Availability } from '@/lib/availability/availability';
import { LocalMachine } from '@/lib/localMachine';

// The statuses of a host that its name comes with: those that keep Claude from working there.
const PROBLEMS: Availability[] = [Availabilities.CONNECTING, Availabilities.UNHEALTHY, Availabilities.OFFLINE];

// Where a project's sessions run (host, or the local machine without one), in a table of
// projects, such as the Projects page's: the icon of its kind, as the Hosts page and New project
// have it, and its name. While Claude can't work on a host (status), a dot and a word after the
// name say so, for a container and an SSH host alike, in the Hosts page's words, and not what's
// wrong, which the host's page there says.
//
// Its look: 12px, a host's name in near-black and Local machine in grey, so that the projects on a
// host stand out, as most are on the local machine; the icon 16px and grey, which a narrow column
// leaves out; and the status in 11px grey after the name, or under it where there's no room for
// both. A name too long for the column is truncated, and pointing at it shows all of it.
interface HostNameProps {
  host?: Host;
  status?: Availability;
}

export function HostName({ host, status }: HostNameProps) {
  const problem = status && PROBLEMS.includes(status) ? status : undefined;
  const Icon = !host ? Monitor : host.linux ? Servers : Box;
  const name = host?.name ?? LocalMachine.NAME;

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
