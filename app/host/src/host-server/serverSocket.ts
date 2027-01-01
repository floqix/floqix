// The socket that the host server listens on (see CLAUDE.md, beside src/), which host-server
// connect joins the app to: a Unix socket, or on Windows, where the tests run too, a named pipe.
import fs from 'node:fs';
import net from 'node:net';

export class ServerSocket {
  private readonly path: string;
  private readonly server: net.Server;

  // The socket at path, which hands each connection that comes in to accept. It doesn't listen
  // yet.
  constructor(path: string, accept: (connection: net.Socket) => void) {
    this.path = path;
    this.server = net.createServer(accept);
  }

  // Listens for connections, and resolves once it does, or rejects with why it can't. A socket
  // file left by a server that was killed would keep it from listening, so it goes first, unless
  // a server answers there.
  async listen() {
    if (await this.isAnswered()) throw new Error(`A host server is running at ${this.path} already.`);
    this.removeOldFile();
    await new Promise<void>((resolve, reject) => {
      this.server.once('error', reject);
      this.server.listen(this.path, () => {
        this.server.off('error', reject);
        resolve();
      });
    });
  }

  // Accepts no more connections. Those it has go on.
  close() {
    this.server.close();
  }

  // Whether a server answers there already.
  private isAnswered() {
    return new Promise<boolean>((resolve) => {
      const probe = net.connect(this.path);
      probe.once('connect', () => {
        probe.destroy();
        resolve(true);
      });
      probe.once('error', () => resolve(false));
    });
  }

  // Removes the socket file that a server that was killed left there.
  private removeOldFile() {
    try {
      fs.rmSync(this.path, { force: true });
    } catch {
      // A named pipe isn't a file, and goes when its server does.
    }
  }
}
