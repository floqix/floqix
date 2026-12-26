// The server that claude connects to for the API, as `claude auth status` names it: Anthropic's,
// or the proxy or the LLM gateway that claude is set to go through on this host.
import net from 'node:net';

export class ApiEndpoint {
  private static readonly ANTHROPIC = 'https://api.anthropic.com';

  // How long a connection to it may take, in ms, and how long each of its addresses gets before
  // the next is tried too, as a host may have no way to one of them, such as an IPv6 address.
  private static readonly LIMIT_MS = 10_000;
  private static readonly ADDRESS_MS = 3_000;

  readonly hostname: string;
  readonly port: number;
  private readonly limitMs: number;

  constructor(url: URL, limitMs = ApiEndpoint.LIMIT_MS) {
    // An IPv6 address is in brackets in a URL alone.
    this.hostname = url.hostname.replace(/^\[(.*)\]$/, '$1');
    this.port = Number(url.port) || (url.protocol === 'http:' ? 80 : 443);
    this.limitMs = limitMs;
  }

  // The one that status names, which is what `claude auth status` printed, or undefined when
  // there's none to try: another provider, such as Amazon Bedrock, has servers of its own, which
  // it doesn't name, and claude may be set to a proxy that isn't a URL.
  static namedIn(status: string) {
    if (/^API provider:/m.test(status)) return undefined;
    const [, named = ApiEndpoint.ANTHROPIC] = /^Proxy: (\S+)/m.exec(status) ?? /^Anthropic base URL: (\S+)/m.exec(status) ?? [];
    const url = URL.parse(named);
    return url?.hostname ? new ApiEndpoint(url) : undefined;
  }

  // Connects to it, and closes the connection again with nothing sent on it. Rejects with why
  // when it can't.
  connect() {
    return new Promise<void>((resolve, reject) => {
      const { hostname: host, port, limitMs } = this;
      const socket = net.connect({ host, port, timeout: limitMs, autoSelectFamily: true, autoSelectFamilyAttemptTimeout: ApiEndpoint.ADDRESS_MS });
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('timeout', () => socket.destroy(new Error(`no answer within ${limitMs / 1000} s`)));
      // One that failed at several addresses says why only in its code.
      socket.once('error', (error: NodeJS.ErrnoException) => reject(new Error(`couldn't connect to ${host}: ${error.code ?? error.message}`)));
    });
  }
}
