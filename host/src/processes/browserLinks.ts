// The links a process opens in a browser, such as the one to sign in with, for a process
// whose links the app opens in a browser on the local machine, as the container has none
// (see start in Requests). Once you've signed in, the page sends your browser back to the
// process, at an address at localhost that the link named (redirect_uri, as OAuth calls
// it). The process waits there in the container, where a browser on another machine can't
// go, so the server goes there for it (visit), and nowhere else: only to an address that a
// link of the process named.
import http from 'node:http';
import type { PageAnswer } from '../interfaces/PageAnswer.ts';
import { Refusal } from '../refusal.ts';

export class BrowserLinks {
  // The hostname and the addresses of the loopback interface.
  private static readonly LOCALHOST = ['localhost', '127.0.0.1', '[::1]'];
  // How long the process may take to answer, in ms: claude answers only once Anthropic has
  // signed it in.
  private static readonly ANSWER_MS = 60000;
  // The most of a page's text that's passed on, in characters.
  private static readonly MAX_TEXT_LENGTH = 64 * 1024;

  // The links' redirect URIs, where they send the browser back to, each without its
  // query.
  private readonly redirectUris = new Set<string>();

  // Takes a link the process opens. Rejected unless it's a page on the web.
  add(link: string) {
    const url = BrowserLinks.urlOf(link);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Refusal('A link has to be to a page on the web.');
    const back = url.searchParams.get('redirect_uri');
    if (back && URL.canParse(back) && BrowserLinks.isHere(new URL(back))) this.redirectUris.add(BrowserLinks.withoutQuery(new URL(back)));
  }

  // Goes to address for the browser that a link sent back there, and resolves with what the
  // process answered. Rejected when no link named the address, and when the process
  // doesn't answer there. Why never says what the address brought, which may be a
  // one-time code.
  visit(address: string) {
    const url = BrowserLinks.urlOf(address);
    if (!this.redirectUris.has(BrowserLinks.withoutQuery(url))) throw new Refusal('No link of the process sends the browser back there.');
    return BrowserLinks.answerAt(url);
  }

  private static urlOf(address: string) {
    if (!URL.canParse(address)) throw new Refusal("That isn't an address on the web.");
    return new URL(address);
  }

  private static isHere(url: URL) {
    return url.protocol === 'http:' && BrowserLinks.LOCALHOST.includes(url.hostname);
  }

  private static withoutQuery(url: URL) {
    return `${url.origin}${url.pathname}`;
  }

  // What the process answers at url.
  private static answerAt(url: URL) {
    return new Promise<PageAnswer>((resolve, reject) => {
      const request = http.get(url, { agent: false, signal: AbortSignal.timeout(BrowserLinks.ANSWER_MS) }, (response) => {
        BrowserLinks.textOf(response).then(
          (text) => resolve({ status: response.statusCode ?? 0, location: response.headers.location, type: response.headers['content-type'], text }),
          reject,
        );
      });
      request.on('error', reject);
    }).catch(() => {
      throw new Refusal(`Nothing answers at ${url.host} in the container.`);
    });
  }

  private static async textOf(response: http.IncomingMessage) {
    response.setEncoding('utf8');
    let text = '';
    for await (const chunk of response) {
      text += chunk;
      if (text.length > BrowserLinks.MAX_TEXT_LENGTH) break;
    }
    return text.slice(0, BrowserLinks.MAX_TEXT_LENGTH);
  }
}
