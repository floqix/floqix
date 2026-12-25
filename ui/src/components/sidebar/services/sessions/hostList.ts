// The list of hosts, and which of them is the one that New project adds again.
import type { Host } from '@/lib/bridge';
import { HostLine } from '@/lib/hostLine';

export class HostList {
  // The host the app has already that a host being added is, or undefined for a new one: a
  // Linux host whose SSH server is at the same address and port, or a container that the app
  // reaches in the same place.
  static known(hosts: Host[], { address, reach, linux }: Pick<Host, 'address' | 'reach' | 'linux'>) {
    return hosts.find((each) => (linux ? HostList.isLinuxHostAt(each, address, linux.port) : HostList.isContainerAt(each, reach)));
  }

  // Whether host is a container that the app reaches where the line reach does (see
  // HostLine).
  private static isContainerAt(host: Host, reach: string | undefined) {
    return !host.linux && host.reach !== undefined && reach !== undefined && HostLine.reachSame(host.reach, reach);
  }

  // Whether host is a Linux host whose SSH server is at address, on port.
  private static isLinuxHostAt(host: Host, address: string, port: number) {
    return host.linux?.port === port && host.address.toLowerCase() === address.trim().toLowerCase();
  }
}
