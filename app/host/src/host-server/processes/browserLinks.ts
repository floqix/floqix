// The links a process opens in a browser, such as the one to sign in with, for a process
// whose links the app opens in a browser on the local machine, where you are (see start in
// Requests). Once you've signed in, the page redirects your browser back to the process, to
// the OAuth callback on localhost that the link names, its redirect URI. The process waits
// there on the host, or in the container, where a browser on another machine can't go, so
// the server goes there for it (visit), and nowhere else: only to a redirect URI that a link
// of the process named.
import http from 'node:http';
import type { PageResponse } from '../../protocol/interfaces/PageResponse.ts';
import { Refusal } from '../../protocol/refusal.ts';

export class BrowserLinks {
  // The hostname and the addresses of the loopback interface.
  private static readonly LOCALHOST = ['localhost', '127.0.0.1', '[::1]'];
  // How long the process may take to answer, in ms: claude answers only once Anthropic has
  // signed it in.
  private static readonly ANSWER_MS = 60000;
  // The most of a page's text that's passed on, in characters.
  private static readonly MAX_TEXT_LENGTH = 64 * 1024;

  // The links' redirect URIs on localhost, each without its query.
  private readonly redirectUris = new Set<string>();

  // Takes a link the process opens. Rejected unless it's a page on the web.
  add(link: string) {
    const url = BrowserLinks.urlOf(link);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Refusal('A link has to be to a page on the web.');
    const redirectUri = url.searchParams.get('redirect_uri');
    if (redirectUri && URL.canParse(redirectUri) && BrowserLinks.isHere(new URL(redirectUri))) this.redirectUris.add(BrowserLinks.withoutQuery(new URL(redirectUri)));
  }

  // Goes to callback, a URL, for the browser that a link redirected there, and resolves
  // with the process's response. Rejected when it's no link's redirect URI, and when the
  // process doesn't answer there. Why never says what's in its query, which may be a
  // one-time authorization code.
  visit(callback: string) {
    const url = BrowserLinks.urlOf(callback);
    if (!this.redirectUris.has(BrowserLinks.withoutQuery(url))) throw new Refusal('No link of the process redirects the browser there.');
    return BrowserLinks.responseAt(url);
  }

  private static urlOf(text: string) {
    if (!URL.canParse(text)) throw new Refusal("That isn't a valid URL.");
    return new URL(text);
  }

  private static isHere(url: URL) {
    return url.protocol === 'http:' && BrowserLinks.LOCALHOST.includes(url.hostname);
  }

  private static withoutQuery(url: URL) {
    return `${url.origin}${url.pathname}`;
  }

  // The process's response at url.
  private static responseAt(url: URL) {
    return new Promise<PageResponse>((resolve, reject) => {
      const request = http.get(url, { agent: false, signal: AbortSignal.timeout(BrowserLinks.ANSWER_MS) }, (response) => {
        BrowserLinks.textOf(response).then(
          (text) => resolve({ status: response.statusCode ?? 0, location: response.headers.location, type: response.headers['content-type'], text }),
          reject,
        );
      });
      request.on('error', reject);
    }).catch(() => {
      throw new Refusal(`Nothing answers at ${url.host} there.`);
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
