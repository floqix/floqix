// A mock of how the app reaches a host, for the tests of ReconnectAttempt: it joins the app to
// what the test gives it, and keeps the line it was last asked to reach a host by.
import { HostReach } from '../../../../lib/host-connections/host-reach/hostReach.main.ts';
import type { ConnectCommand } from '../../../../lib/hostServerConnection.main.ts';

export class ScriptedHostReach extends HostReach {
  asked: string | undefined;
  private readonly start: () => Promise<ConnectCommand>;

  // start starts what joins the app to the host, or rejects with what kept it from starting.
  constructor(start: () => Promise<ConnectCommand>) {
    super();
    this.start = start;
  }

  command(line: string) {
    this.asked = line;
    return this.start();
  }
}
