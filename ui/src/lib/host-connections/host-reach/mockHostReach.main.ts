// Runs in the main process (see the top of main.ts): a mock of how the app reaches a host, for
// an app started with --mock-hosts, which runs neither docker nor ssh: it joins the app to a
// mock of the host's server, once Add a container or Add a host has set the host up (see
// MockHosts).
import { MockHosts } from '../../mockHosts.main.ts';
import { HostReach } from './hostReach.main.ts';

export class MockHostReach extends HostReach {
  command(line: string) {
    return MockHosts.command(line);
  }
}
