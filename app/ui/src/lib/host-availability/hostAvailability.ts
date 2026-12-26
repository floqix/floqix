import { useEffect } from 'react';
import type { Host } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';
import { HostStatuses } from '@/services/hostStatuses';
import { AvailabilityStatus } from './availabilityStatus';

// Whether Claude can work on each host, for the pages that show it, the Hosts page and the
// Projects page, so that both say the same of a host: in one status (AvailabilityStatus), from
// whether the app can reach it (HostStatuses), and whether Claude Code is installed there and
// Claude signed in (HostSignIns).
export class HostAvailability {
  // Gives the status of each of hosts, by its ID, to the page that calls it, which draws again
  // each time one changes. As the page opens, and as a host connects, claude there is asked
  // whether it's signed in, unless it's known to be.
  static useStatusOf(hosts: Host[]) {
    const statuses = HostStatuses.useHostStatuses();
    const signIns = HostSignIns.useHostSignIns();
    const connected = hosts.filter((host) => !HostStatuses.neverSetUp(host) && statuses.statusOf(host.id) === 'connected').map((host) => host.id);

    // Claude Code may have been installed, or Claude signed in, from a terminal there since.
    useEffect(() => {
      for (const id of connected) {
        const step = signIns.stateOf(id)?.step;
        if (step === undefined || step === 'not-installed' || step === 'signed-out') signIns.check(id);
      }
    }, [connected.join()]);

    return (id: number) => AvailabilityStatus.of(statuses.statusOf(id), signIns.canWorkOn(id));
  }
}
