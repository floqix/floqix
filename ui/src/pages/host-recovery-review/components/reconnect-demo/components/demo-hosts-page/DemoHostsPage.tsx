import { useState } from 'react';
import { HostSignIns } from '@/services/hostSignIns';
import type { DemoHost } from '../../../../lib/DemoHost';
import { DemoHosts } from '../../../../lib/demoHosts';
import { DemoServers } from '../../../../lib/demoServers';
import { DemoSignIns } from '../../../../lib/demoSignIns';
import { HostRow } from './components/host-row/HostRow';
import { LocalMachineRow } from './components/LocalMachineRow';

// The Hosts page in a frame, as the app has it (see HostsPage): its heading, the line that counts
// what needs you, and its table, with your local machine, three containers and an SSH host. A
// host works once the app has connected to it and Claude is signed in there, and until then it's
// Offline, whatever is wrong.
export function DemoHostsPage() {
  const servers = DemoServers.useDemoServers();
  const signIns = DemoSignIns.useDemoSignIns();
  // The IDs of the hosts the app is connected to.
  const [reached, setReached] = useState(() => DemoHosts.ALL.filter((host) => host.fault !== 'stopped').map((host) => host.id));
  const offline = DemoHosts.ALL.filter((host) => !works(host)).length;

  function works({ id }: DemoHost) {
    return reached.includes(id) && signIns.stateOf(id)?.step === 'signed-in';
  }

  function handleReached({ id }: DemoHost) {
    if (!reached.includes(id)) setReached([...reached, id]);
  }

  return (
    <HostSignIns.Context value={signIns}>
      <section aria-label="Hosts" className="@container relative overflow-hidden rounded-lg border border-border bg-background px-4 pt-4 pb-3">
        <h4 className="text-subtitle text-foreground">Hosts</h4>
        <p role="status" className="text-control text-muted-foreground">
          {DemoHosts.ALL.length + 1} hosts{offline > 0 && ` · ${offline} offline`}
        </p>
        <table className="mt-2 w-full table-fixed border-collapse text-left">
          <colgroup>
            <col />
            <col className="w-40 @max-md:w-36" />
            <col className="w-28 @max-md:w-0" />
            <col className="w-32 @max-lg:w-0" />
            <col className="w-8" />
          </colgroup>
          <thead>
            <tr className="h-9 border-b border-border text-small text-muted-foreground">
              <th className="pl-1.5 font-normal">Name</th>
              <th className="pl-1.5 font-normal">Status</th>
              <th className="overflow-hidden pl-1.5 font-normal @max-md:invisible">Version</th>
              <th className="overflow-hidden pl-1.5 font-normal @max-lg:invisible">Sessions</th>
              <th className="font-normal">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <LocalMachineRow />
            {DemoHosts.ALL.map((host) => (
              <HostRow key={host.id} host={host} servers={servers} works={works(host)} onReached={() => handleReached(host)} />
            ))}
          </tbody>
        </table>
      </section>
    </HostSignIns.Context>
  );
}
