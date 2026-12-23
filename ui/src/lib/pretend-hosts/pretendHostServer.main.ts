// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a stand-in for the host server on a host, joined to the app as docker exec or
// ssh would join it (see ConnectCommand), for an app started with --mock-hosts (see
// PretendHosts). It answers hello and lists no processes, as a host server that runs none
// would, and turns down every other request: a chat on a stand-in host works with the
// stand-in for claude (--mock-claude), which needs no host.
import { PassThrough } from 'node:stream';
import { HostServerConnection } from '../hostServerConnection.main.ts';
import { JsonLines } from '../jsonLines.main.ts';

export class PretendHostServer {
  // Where the app writes its requests, where the answers come back, and the errors, as a
  // command's input, output and errors are.
  readonly stdin = new PassThrough();
  readonly stdout = new PassThrough();
  readonly stderr = new PassThrough();
  // The requests that come in, a line each, as the app writes them.
  private readonly requests = new JsonLines<{ id?: unknown; method?: unknown }>();

  constructor() {
    this.stdin.setEncoding('utf8');
    this.stdin.on('data', (chunk: string) => {
      for (const request of this.requests.read(chunk)) this.answer(request);
    });
  }

  // Ends it, as ending the command would: its output ends.
  kill() {
    this.stdout.end();
    this.stderr.end();
    return true;
  }

  // Answers a request (its id and method) as the host server would answer it with no
  // processes to run.
  private answer({ id, method }: { id?: unknown; method?: unknown }) {
    const answer =
      method === 'hello'
        ? { id, result: { protocol: HostServerConnection.PROTOCOL_VERSION } }
        : method === 'list'
          ? { id, result: { processes: [] } }
          : { id, error: { message: 'A stand-in container (--mock-hosts) runs nothing: start the app with --mock-claude to send messages there.' } };
    this.stdout.write(`${JSON.stringify(answer)}\n`);
  }
}
