// Requests to Docker's API, through its socket, as the docker command makes them, and reading
// what Docker answers. Which requests to make is Docker's to say (see docker.ts).
import http from 'node:http';
import { SetupProblem } from '../../../../../setupProblem.ts';

// A reply from Docker: its status, and what came with it.
type Reply = { status: number; body: Buffer };

export class DockerSocket {
  // Docker's socket, where the command mounts it.
  private static readonly PATH = '/var/run/docker.sock';

  // Asks Docker, through its socket, as the docker command does: method on path, with body
  // as JSON.
  static request(method: string, path: string, body?: unknown): Promise<Reply> {
    return new Promise((resolve, reject) => {
      const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body));
      const headers = data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {};
      const asked = http.request({ socketPath: DockerSocket.PATH, method, path, headers }, (reply) => {
        const chunks: Buffer[] = [];
        reply.on('data', (chunk: Buffer) => chunks.push(chunk));
        reply.on('end', () => resolve({ status: reply.statusCode ?? 0, body: Buffer.concat(chunks) }));
        reply.on('error', reject);
      });
      asked.on('error', (error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT' || error.code === 'ECONNREFUSED' || error.code === 'ENOTSOCK') {
          reject(new SetupProblem(`Docker's socket isn't at ${DockerSocket.PATH}. Run this with -v ${DockerSocket.PATH}:${DockerSocket.PATH}, as the app's command does.`));
        } else if (error.code === 'EACCES') {
          reject(new SetupProblem("This can't use Docker's socket. Run it with -u root, as the app's command does."));
        } else reject(error);
      });
      asked.end(data);
    });
  }

  // Whether Docker answered a request with an error (reply). 304 is a container started
  // or stopped already.
  static failed(reply: Reply) {
    return reply.status >= 300 && reply.status !== 304;
  }

  // What Docker said went wrong in reply, or what it sent.
  static said(reply: Reply) {
    const text = reply.body.toString('utf8');
    try {
      const parsed: unknown = JSON.parse(text);
      if (parsed && typeof parsed === 'object' && 'message' in parsed && typeof parsed.message === 'string') return parsed.message;
    } catch {
      // Not JSON, so it's said as it is.
    }
    return text.trim();
  }

  // Asks Docker as request does, and gives what it answered, read as JSON, or nothing
  // when it answered with nothing, as to start; or fails with what Docker said.
  static async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const reply = await DockerSocket.request(method, path, body);
    if (DockerSocket.failed(reply)) throw new SetupProblem(`Docker couldn't ${method} ${path}: ${DockerSocket.said(reply)}`);
    // What each call gives is what Docker's API says it answers with.
    return (reply.body.length > 0 ? JSON.parse(reply.body.toString('utf8')) : undefined) as T;
  }
}
