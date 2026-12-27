// How each host is, the local machine too (see HostHealth), for the Hosts page, which shows it.
// Each host checks itself, and the main process asks it what it found (see HostHealths in
// hostHealths.main.ts), and says so each time that changes, which this keeps for the page. The
// page can have a host check itself at once (check), as when you open what shows how it is.
//
// One HostHealths keeps it for the whole page, a service that components are handed rather
// than import: renderer.tsx makes it as the page loads and provides it (HostHealths.Context),
// and a component gets it with HostHealths.useHostHealths.
import { useContext } from 'react';
import type { HostHealth } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { ServiceContext } from '@/lib/serviceContext';

export class HostHealths {
  // Hands the one HostHealths down from renderer.tsx to every part of the page. It holds
  // nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<HostHealths>();

  // How each host is, as the main process last said, by the host's ID, the local machine's 0.
  private readonly healths = new Map<number, HostHealth>();
  private readonly changes = new ChangeNotifier();

  // Follows what the main process says of each host, from the moment the page loads.
  constructor() {
    window.hosts.onHealth(this.take);
    void window.hosts.healths().then((healths) => {
      for (const [id, health] of healths) this.healths.set(id, health);
      this.changes.notify();
    });
  }

  // The HostHealths that renderer.tsx made, for a component that shows how a host is, which
  // draws again each time that changes.
  static useHostHealths(): HostHealths {
    const healths = useContext(HostHealths.Context);
    if (!healths) throw new Error('useHostHealths found no HostHealths.Context above it (see renderer.tsx).');
    ChangeNotifier.useChanges(healths.changes);
    return healths;
  }

  // How the host whose ID is id is, or the local machine for 0, or undefined until the main
  // process has said, which for the local machine is once something has needed its host server
  // (see check).
  healthOf(id: number) {
    return this.healths.get(id);
  }

  // Has the host whose ID is id check itself now, or the local machine for 0, rather than when
  // it next would by itself. While the app can't reach it, the app tries again at once.
  check(id: number) {
    void window.hosts.checkHealth(id);
  }

  private readonly take = (id: number, health: HostHealth) => {
    this.healths.set(id, health);
    this.changes.notify();
  };
}
