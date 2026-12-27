// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a server on the local machine that shows the browser the previews Claude made
// on hosts, whose files the browser can't open, for Open in browser. Each preview has a URL
// of its own (urlOf), and each time the browser asks for it, the page is read again from
// its host (read), so reloading the tab shows the page as it now is, and nothing of it is
// saved on the local machine.
//
// It's open to the local machine alone, and a preview's URL has a random part that no
// other program or web page can guess. The page came from another machine, so it can do in
// the browser what it can in the side panel (see PreviewFrame), and no more: it's
// sandboxed, apart from anything else on the local machine, with the same policy on what
// it loads (see PreviewDocument).
import crypto from 'node:crypto';
import { once } from 'node:events';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import type { PreviewPage, PreviewRequest } from '../../../../../../../../lib/bridge.ts';
import { PreviewDocument } from '../previewDocument.ts';
import type { PreviewProblems } from './PreviewProblems.main.ts';

export class PreviewServer {
  // The address it listens on, which only the local machine can reach.
  private static readonly ADDRESS = '127.0.0.1';

  // What every response says: that the browser keeps no copy, and that the page tells no
  // site it goes to the URL it's at.
  private static readonly HEADERS = { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', connection: 'close' };

  // What a page may do: run its scripts, use its forms and dialogs, and open links, which
  // open as any page does, but not as part of the site at this address.
  private static readonly SANDBOX = 'sandbox allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox';

  // What the browser shows in place of a page that can't be shown, by why.
  private static readonly PROBLEMS: PreviewProblems = {
    'not-found': "Floqix can't find this page: Claude may have moved or deleted it.",
    'not-a-page': "This isn't a page: its name doesn't end in .html or .htm.",
    'too-big': 'This page is over 20 MB, too big to show from another machine.',
    offline: "Floqix can't reach the machine this page is on. Once it's connected again, reload this page.",
    outdated: "Floqix can't read pages on the machine this page is on until its host server is updated.",
  };

  // Reads the page a preview's URL is for, as its file holds it now.
  private readonly read: (request: PreviewRequest) => Promise<PreviewPage>;
  // The previews that have a URL, by its path.
  private readonly previews = new Map<string, PreviewRequest>();
  // The server, once the first URL has been asked for, listening or about to.
  private listening: Promise<http.Server> | undefined;

  constructor(read: (request: PreviewRequest) => Promise<PreviewPage>) {
    this.read = read;
  }

  // The URL that shows the preview request is for, the same one each time, for as long as
  // the app runs.
  async urlOf(request: PreviewRequest) {
    const server = await this.start();
    // As it listens on a port rather than a pipe.
    const { port } = server.address() as AddressInfo;
    return `http://${PreviewServer.ADDRESS}:${port}${this.pathOf(request)}`;
  }

  // Listens no more. A browser being answered still gets its page.
  async close() {
    const server = await this.listening;
    server?.close();
  }

  // The server, listening on a port that was free, started the first time. When it can't
  // start, the next time tries again.
  private start() {
    this.listening ??= this.listen().catch((error: unknown) => {
      this.listening = undefined;
      throw error;
    });
    return this.listening;
  }

  private async listen() {
    const server = http.createServer((request, response) => void this.answer(request, response));
    server.listen(0, PreviewServer.ADDRESS);
    await once(server, 'listening');
    return server;
  }

  // The path of the preview request is for, made the first time.
  private pathOf({ file, hostId }: PreviewRequest) {
    const made = [...this.previews].find(([, preview]) => preview.file === file && preview.hostId === hostId);
    if (made) return made[0];
    const path = `/${crypto.randomBytes(32).toString('base64url')}/`;
    this.previews.set(path, { file, hostId });
    return path;
  }

  // Answers the browser: with the page, when request is for a preview's URL, or why it
  // can't be shown, and otherwise that there's nothing here.
  private async answer(request: http.IncomingMessage, response: http.ServerResponse) {
    const preview = request.method === 'GET' ? this.previews.get(request.url ?? '') : undefined;
    if (!preview) {
      PreviewServer.say(response, 404, 'Not found');
      return;
    }
    const page = await this.read(preview).catch((): PreviewPage => ({ unavailable: 'offline' }));
    if (page.html === undefined) PreviewServer.say(response, page.unavailable === 'not-found' ? 404 : 502, PreviewServer.PROBLEMS[page.unavailable]);
    else PreviewServer.show(response, page.html);
  }

  private static show(response: http.ServerResponse, html: string) {
    response
      .writeHead(200, { ...PreviewServer.HEADERS, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': PreviewServer.SANDBOX })
      .end(PreviewDocument.withPolicy(html));
  }

  private static say(response: http.ServerResponse, status: number, text: string) {
    response.writeHead(status, { ...PreviewServer.HEADERS, 'content-type': 'text/plain; charset=utf-8' }).end(text);
  }
}
