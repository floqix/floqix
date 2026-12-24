// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a page of claude's sign-in, where you sign in to your account, as claude on a
// host opens it in a browser or prints a link to it (see ClaudeLogin). The app opens it in
// the browser on the local machine, so it's one of Anthropic's own pages or none: the link
// comes from a remote host, and a page that only looks like Anthropic's could take your
// password.
export class SignInPage {
  // Anthropic's own sites, and what's under them.
  private static readonly ANTHROPIC = /(^|\.)(claude\.com|claude\.ai|anthropic\.com)$/;

  // The hostnames that the page may send the browser back to: the local machine's own.
  private static readonly LOOPBACK = ['localhost', '127.0.0.1'];

  // A link in what claude printed, once all of it has come, as something comes after it.
  private static readonly PRINTED_LINK = /(https?:\/\/\S+)\s/;

  // The link to the page.
  readonly url: string;

  private constructor(url: string) {
    this.url = url;
  }

  // The page at link, or undefined when it isn't one of Anthropic's.
  static of(link: string) {
    if (!URL.canParse(link)) return undefined;
    const { protocol, hostname, href } = new URL(link);
    return protocol === 'https:' && SignInPage.ANTHROPIC.test(hostname) ? new SignInPage(href) : undefined;
  }

  // The first link in what claude printed so far (printed), or undefined while none has
  // come whole.
  static linkIn(printed: string) {
    return SignInPage.PRINTED_LINK.exec(printed)?.[1];
  }

  // Where the page sends the browser once you've signed in, on the local machine
  // (redirect_uri, as OAuth calls it), and the value that shows the browser comes from this
  // page (state). Undefined when it sends it nowhere here, as a page that shows a code
  // does.
  returnAddress() {
    const { searchParams } = new URL(this.url);
    const [back, state] = [searchParams.get('redirect_uri'), searchParams.get('state')];
    if (!back || !state || !URL.canParse(back)) return undefined;
    const address = new URL(back);
    if (address.protocol !== 'http:' || !address.port || !SignInPage.LOOPBACK.includes(address.hostname)) return undefined;
    return { address, state };
  }
}
