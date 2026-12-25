// The list of hosts, and which of them is the one that New project adds again. Its imports
// come by their path rather than through @/, and with their extension, so the test beside
// this file, which Node runs, can load it.
import type { Host } from '../../../../lib/bridge.ts';
import { HostLine } from '../../../../lib/hostLine.ts';

export class HostList {
  // The port of a host's own SSH server, which an SSH host has from before the app had an SSH
  // server of its own there.
  private static readonly HOSTS_OWN_PORT = 22;

  // The host the app has already that a host being added is, or undefined for a new one: a
  // Linux host at the same address and port, or a container that the app reaches in the same
  // place.
  static known(hosts: Host[], { address, reach, linux }: Pick<Host, 'address' | 'reach' | 'linux'>) {
    return hosts.find((each) => (linux ? HostList.isLinuxHostAt(each, address, linux.port) : HostList.isContainerAt(each, reach)));
  }

  // Whether host is a container that the app reaches where the line reach does (see
  // HostLine).
  private static isContainerAt(host: Host, reach: string | undefined) {
    return !host.linux && host.reach !== undefined && reach !== undefined && HostLine.reachSame(host.reach, reach);
  }

  // Whether host is a Linux host that the app reaches at address, on port. One that it still
  // reaches through the host's own SSH server is the one at address whatever the port, so
  // adding it again moves it to the app's, and it keeps its projects.
  private static isLinuxHostAt(host: Host, address: string, port: number) {
    if (!host.linux || host.address.toLowerCase() !== address.trim().toLowerCase()) return false;
    return host.linux.port === port || host.linux.port === HostList.HOSTS_OWN_PORT;
  }
}
