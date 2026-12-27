// For the tests of BusEventReader: a host server in the test's process, joined to the app as
// MockHostServer is, whose event bus has received what the test has it receive (busEvents). It
// lists that as the real one does, or doesn't answer when it's asked for it, as one that hangs
// (hang).
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { BusEventStore } from '../../../../../../host/src/busEventStore.ts';
import { MockClaudeCli } from '../../../../../../host/src/claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { Processes } from '../../../../../../host/src/processes/processes.ts';
import { Connection } from '../../../../../../host/src/server/connection/connection.ts';

export class EventStoringHostServer {
  // The folder of its events, in the folder it's given.
  static readonly EVENTS = 'events';

  // Where the app writes its requests, where the answers come back, and the errors, as a
  // command's stdin, stdout and stderr are.
  readonly stdin = new PassThrough();
  readonly stdout = new PassThrough();
  readonly stderr = new PassThrough();
  readonly busEvents: BusEventStore;
  private hangs = false;

  // One that keeps what it has in folder.
  constructor(folder: string) {
    this.busEvents = new BusEventStore(() => path.join(folder, EventStoringHostServer.EVENTS));
    const processes = new Processes({ dataDir: path.join(folder, 'processes'), claude: new MockClaudeCli() });
    const requests = new PassThrough();
    this.stdin.on('data', (request: Buffer) => {
      if (!this.hangs || !request.includes('busEvents')) requests.write(request);
    });
    new Connection(requests, this.stdout, processes, () => {}, { kind: 'container', version: '', busEvents: this.busEvents });
  }

  // Ends it, as ending the command would: its output ends.
  kill() {
    this.stdout.end();
    this.stderr.end();
    return true;
  }

  // From now on, it doesn't answer when it's asked for its events.
  hang() {
    this.hangs = true;
  }
}
