// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: waits on localhost for the browser to come back from claude's sign-in page
// (SignInPage), for a claude on a host, which waits for it there, where the browser can't
// go. Once it comes, the host's own claude is asked for the answer (visit), and the browser
// gets that: it's what forwarding the port to the host would do.
//
// It's open to the local machine alone, takes the one address the page sends the browser
// to, with the value that shows it comes from that page, and never keeps or logs what comes
// with it, a one-time code.
import http from 'node:http';
import type { PageAnswer } from '../../../../../host/src/interfaces/PageAnswer.ts';
import { SignInPage } from './signInPage.main.ts';

export class BrowserReturn {
  // The two addresses of localhost, either of which the browser may go to.
  private static readonly IPV4 = '127.0.0.1';
  private static readonly IPV6 = '::1';

  // What the browser shows when the host couldn't be asked, and when it has nothing more to
  // go to.
  private static readonly FAILED = "Floqix couldn't reach Claude there to finish signing it in. Once it's connected again, reload this page.";
  private static readonly FINISHED = 'You can close this page and go back to Floqix.';

  // Where the page sends the browser, without what it brings, and the value that shows it
  // comes from that page.
  private readonly address: URL;
  private readonly state: string;
  // Asks the host's claude at the address the browser came to.
  private readonly visit: (url: string) => Promise<PageAnswer>;
  private readonly servers: http.Server[] = [];

  private constructor(address: URL, state: string, visit: (url: string) => Promise<PageAnswer>) {
    this.address = address;
    this.state = state;
    this.visit = visit;
  }

  // Waits for the browser to come back from page, and answers it with what visit resolves
  // with. Undefined when it can't: page sends the browser nowhere on the local machine, or
  // another program has the port, on either address, as the browser might go to that one.
  static async from(page: SignInPage, visit: (url: string) => Promise<PageAnswer>): Promise<BrowserReturn | undefined> {
    const back = page.returnAddress();
    if (!back) return undefined;
    const waiting = new BrowserReturn(back.address, back.state, visit);
    if ((await waiting.listen(BrowserReturn.IPV4)) && (await waiting.listenAlso(BrowserReturn.IPV6))) return waiting;
    waiting.close();
    return undefined;
  }

  // Waits no more. A browser being answered still gets its answer.
  close() {
    for (const server of this.servers) server.close();
  }

  // Listens at the page's port on host, one of localhost's addresses, and resolves with
  // whether it could.
  private async listen(host: string) {
    return (await this.problemListening(host)) === undefined;
  }

  // The same, where not having the address at all is fine, as on a machine without IPv6.
  private async listenAlso(host: string) {
    const problem = await this.problemListening(host);
    return problem === undefined || problem === 'EADDRNOTAVAIL' || problem === 'EAFNOSUPPORT';
  }

  // Listens at the page's port on host, and resolves with Node's code for what kept it from
  // that, or undefined once it does.
  private problemListening(host: string) {
    return new Promise<string | undefined>((resolve) => {
      const server = http.createServer((request, response) => void this.answer(request, response));
      server.once('error', (error: NodeJS.ErrnoException) => resolve(error.code ?? error.message));
      server.listen({ host, port: Number(this.address.port) }, () => {
        this.servers.push(server);
        resolve(undefined);
      });
    });
  }

  // Answers the browser: with what the host's claude answers when it comes from the page,
  // and otherwise that there's nothing here.
  private async answer(request: http.IncomingMessage, response: http.ServerResponse) {
    const back = this.returnIn(request);
    if (!back) {
      BrowserReturn.show(response, 404, '');
      return;
    }
    try {
      BrowserReturn.pass(response, await this.visit(back));
    } catch {
      BrowserReturn.show(response, 502, BrowserReturn.FAILED);
    }
  }

  // Where the page sent the browser, with what it brings, when request is the browser
  // coming from there, or undefined when it's anything else, as any program or page on this
  // machine can ask for something here.
  private returnIn(request: http.IncomingMessage) {
    const asked = URL.parse(request.url ?? '', this.address.href);
    if (request.method !== 'GET' || asked?.pathname !== this.address.pathname || asked.searchParams.get('state') !== this.state) return undefined;
    const back = new URL(this.address);
    back.search = asked.search;
    return back.href;
  }

  // Passes on what claude answered (answer): the browser goes on to the page it names, when
  // it's one of Anthropic's, as the one that says you've signed in is, or else shows what it
  // said.
  private static pass(response: http.ServerResponse, answer: PageAnswer) {
    const next = answer.location === undefined ? undefined : SignInPage.of(answer.location);
    if (next) response.writeHead(302, { location: next.url, connection: 'close' }).end();
    else if (answer.location !== undefined) BrowserReturn.show(response, 200, BrowserReturn.FINISHED);
    else BrowserReturn.show(response, answer.status, answer.text, answer.type);
  }

  // Shows text in the browser, which runs nothing in it, as it may come from the host.
  private static show(response: http.ServerResponse, status: number, text: string, type = 'text/plain; charset=utf-8') {
    response
      .writeHead(status, { 'content-type': type, 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", connection: 'close' })
      .end(text);
  }
}
