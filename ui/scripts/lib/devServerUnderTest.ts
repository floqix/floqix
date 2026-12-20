// For the dev server's tests (devServer.test.ts): the dev server (see DevServer) for a
// folder laid out as the app's (root), which keeps what the server warns of, and a page
// connected to it (socket) as Vite's client in the page connects, which keeps what the
// server has sent it since. The page has asked for its module, so the server knows the
// page uses it.
import fs from 'node:fs';
import type { TestContext } from 'node:test';
import { createLogger, type HotPayload, type Logger, type ViteDevServer } from 'vite';
import { DevServer } from './devServer.ts';

export class DevServerUnderTest {
  readonly root: string;
  readonly socket: WebSocket;
  private readonly warnings: string[];
  private readonly sent: HotPayload[] = [];

  private constructor(root: string, socket: WebSocket, warnings: string[]) {
    this.root = root;
    this.socket = socket;
    this.warnings = warnings;
    socket.addEventListener('message', (event) => this.sent.push(JSON.parse(String(event.data))));
  }

  // Starts the dev server for the folder root, for the test t, and connects the page to
  // it. When the test ends, the page and the server close, and the folder goes.
  static async start(t: TestContext, root: string) {
    const warnings: string[] = [];
    const logger: Logger = { ...createLogger('silent'), warn: (message) => void warnings.push(message) };

    const server: ViteDevServer = await DevServer.create(root, { customLogger: logger, server: { port: 0 } });
    t.after(async () => {
      await server.close();
      fs.rmSync(root, { recursive: true, force: true });
    });
    await server.listen();
    const address = new URL(server.resolvedUrls?.local[0] ?? '');

    const socket = new WebSocket(`ws://${address.host}/?token=${server.config.webSocketToken}`, 'vite-hmr');
    const served = new DevServerUnderTest(root, socket, warnings);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    t.after(() => socket.close());
    await (await fetch(new URL('/src/page.js', address))).text();
    return served;
  }

  // What the server has sent that changes the page: a change swapped in, or a reload.
  changes() {
    return this.sent.filter((payload) => payload.type === 'update' || payload.type === 'full-reload');
  }

  // Whether the server has warned that the code the app reads as it starts has changed.
  // A test waits for it, so it's handed on.
  readonly warned = () => this.warnings.some((message) => message.includes('reads as it starts has changed'));
}
