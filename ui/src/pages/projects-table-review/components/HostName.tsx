import type { DemoHost } from '../lib/interfaces/DemoHost';
import { HostIcon } from './HostIcon';

// Which host a project is on, in a table's Host column (host): the icon of its kind and its name,
// or Local machine, in grey, as most projects are on it, so that those on a host stand out. While
// the app can't reach the host, it says Offline, as the Hosts page does, under the name in a row
// of two lines, or after it in a row of one (lines). In a narrow column, the icon goes, and Offline
// is under the name in either.
interface HostNameProps {
  host?: DemoHost;
  lines: 1 | 2;
}

export function HostName({ host, lines }: HostNameProps) {
  const name = host?.name ?? 'Local machine';

  return (
    <span className="@container block">
      <span className="flex min-w-0 items-center gap-2">
        <span className="flex shrink-0 @max-[6.5rem]:hidden">
          <HostIcon host={host} />
        </span>
        <span className={`flex min-w-0 ${lines === 2 ? 'flex-col' : '@min-[6.5rem]:items-center @min-[6.5rem]:gap-2 @max-[6.5rem]:flex-col'}`}>
          <span title={name} className={`truncate text-small ${host ? 'text-foreground' : 'text-muted-foreground'}`}>
            {name}
          </span>
          {host?.offline && (
            <span className="flex shrink-0 items-center gap-1 text-caption text-muted-foreground">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-destructive" />
              Offline
            </span>
          )}
        </span>
      </span>
    </span>
  );
}
