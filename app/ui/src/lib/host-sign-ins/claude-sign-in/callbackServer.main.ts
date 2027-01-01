// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a server on localhost for the OAuth callback of claude's sign-in page
// (SignInPage), where the page redirects the browser once you've signed in. The claude
// that waits for the callback is on a host, where the browser can't go. So once the
// callback comes, the server asks the host's own claude for its response (visit), and
// gives the browser that: it's what forwarding the port to the host would do.
//
// It's open to the local machine alone, takes only the page's redirect URI, with the
// state that shows a request comes from that page, and never keeps or logs what comes
// with it, a one-time authorization code.
import http from 'node:http';
import type { PageResponse } from '../../../../../host/src/protocol/interfaces/PageResponse.ts';
import { SignInPage } from './signInPage.main.ts';

export class CallbackServer {
  // The two addresses of localhost, either of which the browser may go to.
  private static readonly IPV4 = '127.0.0.1';
  private static readonly IPV6 = '::1';

  // What the browser shows when the host couldn't be asked, and when it has nothing more
  // to go to.
  private static readonly FAILED = "Floqix couldn't reach Claude there to finish signing it in. Once it's connected again, reload this page.";
  private static readonly FINISHED = 'You can close this page and go back to Floqix.';

  // The page's redirect URI, and the state that shows a request comes from that page.
  private readonly redirectUri: URL;
  private readonly state: string;
  // Asks the host's claude at the URL the browser came to.
  private readonly visit: (url: string) => Promise<PageResponse>;
  private readonly servers: http.Server[] = [];

  private constructor(redirectUri: URL, state: string, visit: (url: string) => Promise<PageResponse>) {
    this.redirectUri = redirectUri;
    this.state = state;
    this.visit = visit;
  }

  // Waits for page's callback, and answers it with what visit resolves with. Undefined
  // when it can't: page has no callback on the local machine, or another program has its
  // port, on either address, as the browser might go to that one.
  static async from(page: SignInPage, visit: (url: string) => Promise<PageResponse>) {
    const callback = page.callback();
    if (!callback) return undefined;
    const waiting = new CallbackServer(callback.redirectUri, callback.state, visit);
    if ((await waiting.listen(CallbackServer.IPV4)) && (await waiting.listenAlso(CallbackServer.IPV6))) return waiting;
    waiting.close();
    return undefined;
  }

  // Waits no more. A browser being answered still gets its response.
  close() {
    for (const server of this.servers) server.close();
  }

  // Listens on the callback's port at host, one of localhost's addresses, and resolves
  // with whether it could.
  private async listen(host: string) {
    return (await this.problemListening(host)).problem === undefined;
  }

  // The same, where not having the address at all is fine, as on a machine without IPv6.
  private async listenAlso(host: string) {
    const { problem } = await this.problemListening(host);
    return problem === undefined || problem === 'EADDRNOTAVAIL' || problem === 'EAFNOSUPPORT';
  }

  // Listens on the callback's port at host, and resolves with Node's code for what kept
  // it from that (problem), or with none once it does.
  private problemListening(host: string) {
    return new Promise<{ problem?: string }>((resolve) => {
      const server = http.createServer((request, response) => void this.answer(request, response));
      server.once('error', (error: NodeJS.ErrnoException) => resolve({ problem: error.code ?? error.message }));
      server.listen({ host, port: Number(this.redirectUri.port) }, () => {
        this.servers.push(server);
        resolve({});
      });
    });
  }

  // Answers the browser: with the response of the host's claude when request is the
  // page's callback, and otherwise that there's nothing here.
  private async answer(request: http.IncomingMessage, response: http.ServerResponse) {
    const callback = this.callbackIn(request);
    if (!callback) {
      CallbackServer.show(response, 404, '');
      return;
    }
    try {
      CallbackServer.pass(response, await this.visit(callback));
    } catch {
      CallbackServer.show(response, 502, CallbackServer.FAILED);
    }
  }

  // The URL of the page's callback, its redirect URI with the query that request brings,
  // when that's what request is, or undefined when it's anything else, as any program or
  // page on this machine can ask for something here.
  private callbackIn(request: http.IncomingMessage) {
    const asked = URL.parse(request.url ?? '', this.redirectUri.href);
    if (request.method !== 'GET' || asked?.pathname !== this.redirectUri.pathname || asked.searchParams.get('state') !== this.state) return undefined;
    const callback = new URL(this.redirectUri);
    callback.search = asked.search;
    return callback.href;
  }

  // Passes on claude's response (page): the browser goes on to where it redirects it,
  // when that's one of Anthropic's pages, as the one that says you've signed in is, or
  // else shows what it said.
  private static pass(response: http.ServerResponse, page: PageResponse) {
    const next = page.location === undefined ? undefined : SignInPage.of(page.location);
    if (next) response.writeHead(302, { location: next.url, connection: 'close' }).end();
    else if (page.location !== undefined) CallbackServer.show(response, 200, CallbackServer.FINISHED);
    else CallbackServer.show(response, page.status, page.text, page.type);
  }

  // Shows text in the browser, which runs nothing in it, as it may come from the host.
  private static show(response: http.ServerResponse, status: number, text: string, type = 'text/plain; charset=utf-8') {
    response
      .writeHead(status, { 'content-type': type, 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", connection: 'close' })
      .end(text);
  }
}
