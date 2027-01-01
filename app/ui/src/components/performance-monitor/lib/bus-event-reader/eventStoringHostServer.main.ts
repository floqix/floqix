// For the tests of BusEventReader: a host server in the test's process, joined to the app as
// MockHostServer is, whose event bus has received what the test has it receive (busEvents). It
// lists that as the real one does, or doesn't answer when it's asked for it, as one that hangs
// (hang), until it recovers (recover).
import path from 'node:path';
import { PassThrough } from 'node:stream';
import type { BusEventStore } from '../../../../../../host/src/bus-event-store/busEventStore.ts';
import { MockClaudeCli } from '../../../../../../host/src/host-server/claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { MockHealthChecks } from '../../../../../../host/src/host-server/health-checks/mockHealthChecks.ts';
import { HostServer } from '../../../../../../host/src/host-server/hostServer.ts';

export class EventStoringHostServer {
  // The folder of its events, in the folder it's given.
  static readonly EVENTS = 'events';

  // Where the app writes its requests, where the answers come back, and the errors, as a
  // command's stdin, stdout and stderr are.
  readonly stdin = new PassThrough();
  readonly stdout = new PassThrough();
  readonly stderr = new PassThrough();
  readonly busEvents: BusEventStore;
  // What the app asks it.
  private readonly requests = new PassThrough();
  // The requests for its events that it hasn't answered, while it hangs.
  private unanswered?: Buffer[];

  // One that keeps what it has in folder, on a host of a kind (kind, one of Protocol.HOST_KINDS).
  constructor(folder: string, kind: string) {
    const server = new HostServer({
      dataDir: path.join(folder, 'processes'),
      eventsDir: path.join(folder, EventStoringHostServer.EVENTS),
      kind,
      claude: new MockClaudeCli(),
      healthChecks: new MockHealthChecks(),
    });
    this.busEvents = server.busEvents;
    this.stdin.on('data', (request: Buffer) => {
      if (this.unanswered && request.includes('busEvents')) this.unanswered.push(request);
      else this.requests.write(request);
    });
    server.serve(this.requests, this.stdout);
  }

  // Ends it, as ending the command would: its output ends.
  kill() {
    this.stdout.end();
    this.stderr.end();
    return true;
  }

  // From now on, it doesn't answer when it's asked for its events.
  hang() {
    this.unanswered = [];
  }

  // It answers what it was asked meanwhile, and from now on.
  recover() {
    for (const request of this.unanswered ?? []) this.requests.write(request);
    this.unanswered = undefined;
  }
}
