import { useEffect, useState } from 'react';
import { HostStatuses } from '@/services/hostStatuses';
import type { InPlaceUpdateState } from './in-place-update-state/inPlaceUpdateState';
import { RestartingHostServer } from './in-place-update-state/restartingHostServer';

// Waiting for a host to come back once its host server restarts, as it does to finish its
// update (see UpdateHostDialog).
export class RestartWait {
  // How often the app tries the host again, in ms, rather than wait out the connection's own
  // backoff, up to a minute.
  private static readonly RETRY_MS = 5000;

  // How long the host server may take to come back, in ms, before it's overdue. It takes a few
  // seconds, and longer where it first has several claudes to end.
  private static readonly OVERDUE_MS = 60_000;

  // Has the app try the host with the ID id again every few seconds while it's offline, for as
  // long as waiting is set.
  static useRetries(id: number, waiting: boolean) {
    const statuses = HostStatuses.useHostStatuses();
    const offline = waiting && statuses.statusOf(id) === 'offline';

    useEffect(() => {
      if (!offline) return;
      const timer = setInterval(() => statuses.retry(id), RestartWait.RETRY_MS);
      return () => clearInterval(timer);
    }, [offline, statuses, id]);
  }

  // Whether the restart that state is at has taken longer than it should.
  static useOverdue(state: InPlaceUpdateState): boolean {
    const [overdue, setOverdue] = useState<InPlaceUpdateState>();

    useEffect(() => {
      if (!(state instanceof RestartingHostServer)) return;
      const timer = setTimeout(() => setOverdue(state), RestartWait.OVERDUE_MS);
      return () => clearTimeout(timer);
    }, [state]);

    return overdue === state;
  }
}
