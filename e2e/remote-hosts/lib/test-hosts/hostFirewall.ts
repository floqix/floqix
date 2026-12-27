import type { TestHost } from './testHost.ts';

// The firewall in front of a test's host, such as a cloud's, which lets everything through
// until a test has it drop something.
export class HostFirewall {
  private readonly host: TestHost;

  constructor(host: TestHost) {
    this.host = host;
  }

  // Has it drop whatever comes in on port, on the connections that the host has there too, as
  // a cloud's does for a port that its security group doesn't allow.
  async drop(port: number) {
    await this.host.root(HostFirewall.change('--insert', port));
  }

  // Has it let port through again.
  async allow(port: number) {
    await this.host.root(HostFirewall.change('--delete', port));
  }

  // The raw table comes before the rules that Docker publishes a container's port with. What the
  // host sends itself never goes through the firewall.
  private static change(how: '--insert' | '--delete', port: number) {
    return `iptables --table raw ${how} PREROUTING ! --in-interface lo --protocol tcp --dport ${port} --jump DROP`;
  }
}
