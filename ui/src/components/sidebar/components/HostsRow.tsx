import { ArrowUp } from '@mynaui/icons-react';
import type { Host } from '@/lib/bridge';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';
import { HostVersions } from '@/services/host-versions/hostVersions';

// The sidebar's Hosts row, under Tasks, whose click opens the Hosts page in the chat's
// place (see HostsPage), and reports through onOpen, as the Tasks row opens its page.
// While the Hosts page is open (selected), the row is selected, and screen readers hear it
// as the current page. As the user picked from a design review, an arrow and a count after
// its name say how many of the hosts (hosts) have an update, which the Hosts page's Version
// column offers (see HostsPage).
//
// Hosts are a feature in development (see FeaturesInDevelopment.HOSTS): until Containers
// and hosts is turned on in Settings' In development tab, the sidebar has no Hosts row.
//
// Its look is the Tasks row's (see TasksRow), 2px under it.
interface HostsRowProps {
  hosts: Host[];
  selected: boolean;
  onOpen: () => void;
}

export function HostsRow({ hosts, selected, onOpen }: HostsRowProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();
  const updates = HostVersions.useHostVersions().countWithUpdate(hosts);

  function handleClick() {
    onOpen();
  }

  if (!features.isOn(FeaturesInDevelopment.HOSTS.id)) return null;

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={handleClick}
      className={[
        'mx-2 mt-0.5 flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg pr-1 pl-2.5 text-left text-label font-medium outline-none',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="min-w-0 flex-1 truncate">Hosts</span>
      {updates > 0 && <UpdateCount count={updates} />}
    </button>
  );
}

// How many hosts have an update (count): an arrow and the number, in 11px digits in the
// link blue, which is dark enough to read at that size, where the unread counts sit on a
// project's row.
interface UpdateCountProps {
  count: number;
}

function UpdateCount({ count }: UpdateCountProps) {
  const words = `${count} ${count === 1 ? 'host has' : 'hosts have'} an update`;
  return (
    <span title={words} className="flex shrink-0 items-center gap-0.5 pr-1.5 text-caption font-normal text-link tabular-nums">
      <ArrowUp size={12} aria-hidden="true" />
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{words}</span>
    </span>
  );
}
