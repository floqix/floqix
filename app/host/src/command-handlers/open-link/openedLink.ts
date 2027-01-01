// A link that claude opens in a browser on a host, for the app to open in one on the local
// machine, where you are. claude runs host-server open-link in place of a browser (see
// /usr/local/bin/host-server-browser in packaging/container/Dockerfile, and for an SSH host,
// packaging/ssh-host/floqix-browser), and this hands the link to the server, which sends it to
// the app (see openLink in Requests).
import net from 'node:net';
import { IncomingLines } from '../../incoming-lines/incomingLines.ts';
import { Protocol, type Method } from '../../protocol/protocol.ts';
import type { Response } from '../../protocol/interfaces/Response.ts';
import type { Requests } from '../../protocol/interfaces/Requests.ts';

export class OpenedLink {
  // Hands the server at socketPath the link url, which the process named process opens.
  // Fails when the server can't be reached or rejects the link, saying why.
  static async handOver(socketPath: string, process: string, url: string) {
    const requests = [
      OpenedLink.request(1, 'hello', { protocol: Protocol.VERSION }),
      OpenedLink.request(2, 'openLink', { process, url }),
    ];
    for (const answer of await OpenedLink.answersTo(requests, socketPath)) {
      if (answer.error) throw new Error(`the server rejected the link: ${answer.error.message}`);
    }
  }

  private static request<M extends Method>(id: number, method: M, params: Requests[M]['params']) {
    return `${JSON.stringify({ id, method, params })}\n`;
  }

  // Sends the server requests, a line each, and resolves with its answers, one to each. It
  // closes the connection only then: on Windows, where the tests run too, closing its own end
  // any sooner would close the server's as well (see "Working on the server" in CLAUDE.md,
  // beside src/).
  private static async answersTo(requests: string[], socketPath: string) {
    const socket = net.connect(socketPath);
    socket.setEncoding('utf8');
    socket.write(requests.join(''));
    const lines = new IncomingLines();
    const answers: Response[] = [];
    for await (const chunk of socket) {
      // The server's own answers.
      for (const line of lines.add(chunk)) answers.push(JSON.parse(line) as Response);
      if (answers.length === requests.length) return answers;
    }
    throw new Error('the server closed the connection before it answered');
  }
}
