import { useEffect, useState } from 'react';
import { HostStatuses } from '@/services/hostStatuses';
import { InstallFailed } from './in-place-update-state/installFailed';
import { InstallingVersion } from './in-place-update-state/installingVersion';
import type { InPlaceUpdateState } from './in-place-update-state/inPlaceUpdateState';
import { RestartingHostServer } from './in-place-update-state/restartingHostServer';

// The host server of a remote host, as the host's Update has it update itself (see
// UpdateHostDialog): it installs its latest version, then restarts, and the app connects to it
// again once it's back.
export class RemoteHostServer {
  // How often the app tries the host again while the server restarts, in ms, rather than wait
  // out the connection's own backoff, up to a minute.
  private static readonly RETRY_MS = 5000;

  // How long the server may take to come back, in ms, before it's overdue. It takes a few
  // seconds, and longer where it first has several claudes to end.
  private static readonly OVERDUE_MS = 60_000;

  // Has the one on the host with the ID id install its latest version (see HostClient.update),
  // and passes on where that has got to (onState) until the server restarts, or couldn't
  // install the version. It goes on there even when nothing here listens any more, as once the
  // dialog has closed.
  static update(id: number, onState: (state: InPlaceUpdateState) => void) {
    onState(new InstallingVersion());
    void window.hosts.update(id).then((result) => {
      const { version, error } = result;
      onState(version !== undefined ? new RestartingHostServer(version) : new InstallFailed(error ?? "It didn't say which version it installed."));
    });
  }

  // Has the app try the host with the ID id again every few seconds while it's offline, for as
  // long as waiting is set.
  static useRetries(id: number, waiting: boolean) {
    const statuses = HostStatuses.useHostStatuses();
    const offline = waiting && statuses.statusOf(id) === 'offline';

    useEffect(() => {
      if (!offline) return;
      const timer = setInterval(() => statuses.retry(id), RemoteHostServer.RETRY_MS);
      return () => clearInterval(timer);
    }, [offline, statuses, id]);
  }

  // Whether the restart that state is at has taken longer than it should.
  static useOverdue(state: InPlaceUpdateState): boolean {
    const [overdue, setOverdue] = useState<InPlaceUpdateState>();

    useEffect(() => {
      if (!(state instanceof RestartingHostServer)) return;
      const timer = setTimeout(() => setOverdue(state), RemoteHostServer.OVERDUE_MS);
      return () => clearTimeout(timer);
    }, [state]);

    return overdue === state;
  }
}
