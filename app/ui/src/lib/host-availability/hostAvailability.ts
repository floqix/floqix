import { useEffect } from 'react';
import type { Host } from '@/lib/bridge';
import { LocalMachine } from '@/lib/localMachine';
import { HostHealths } from '@/services/hostHealths';
import { HostSignIns } from '@/services/hostSignIns';
import { HostStatuses } from '@/services/hostStatuses';
import { AvailabilityStatus, type Availability } from './availabilityStatus';
import { AvailabilityWords } from './availabilityWords';

// How each host is, for the pages that show it, the Hosts page and the Projects page, so that
// both say the same of a host: in one status (AvailabilityStatus), from whether the app can
// reach it (HostStatuses), how it says it is (HostHealths), and whether Claude Code is installed
// there and Claude signed in (HostSignIns).
export class HostAvailability {
  // Gives the status of each of hosts, by its ID, and of the local machine, by its own (see
  // LocalMachine), to the page that calls it, which draws again each time one changes. As the
  // page opens, and as a host connects, claude there is asked whether it's signed in, unless
  // it's known to be.
  static useStatusOf(hosts: Host[]) {
    const statuses = HostStatuses.useHostStatuses();
    const healths = HostHealths.useHostHealths();
    const signIns = HostSignIns.useHostSignIns();
    const connected = hosts.filter((host) => !HostStatuses.neverSetUp(host) && statuses.statusOf(host.id) === 'connected').map((host) => host.id);

    // Claude Code may have been installed, or Claude signed in, from a terminal there since.
    useEffect(() => {
      for (const id of connected) {
        const step = signIns.stateOf(id)?.step;
        if (step === undefined || step === 'not-installed' || step === 'signed-out') signIns.check(id);
      }
    }, [connected.join()]);

    return (id: number): Availability => {
      const health = healths.healthOf(id)?.status;
      return id === LocalMachine.ID ? AvailabilityStatus.ofLocalMachine(health) : AvailabilityStatus.of(statuses.statusOf(id), signIns.canWorkOn(id), health);
    };
  }

  // How status reads wherever a page shows it: its word (words), and the class that colours
  // the dot before it (dot).
  static labelOf(status: Availability) {
    return AvailabilityWords.OF[status];
  }
}
