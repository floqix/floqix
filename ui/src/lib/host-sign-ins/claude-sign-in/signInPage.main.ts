// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a page of claude's sign-in, where you sign in to your account, as claude on a
// host opens it in a browser or prints a link to it (see ClaudeLogin). The app opens it in
// the browser on the local machine, so it's one of Anthropic's own pages or none: the link
// comes from a remote host, and a page that only looks like Anthropic's could take your
// password.
export class SignInPage {
  // Anthropic's own sites, and what's under them.
  private static readonly ANTHROPIC = /(^|\.)(claude\.com|claude\.ai|anthropic\.com)$/;

  // The hostnames that the redirect URI of a callback here may have: the local machine's
  // own.
  private static readonly LOOPBACK = ['localhost', '127.0.0.1'];

  // A link in what claude printed, once all of it has come, as something comes after it.
  private static readonly PRINTED_LINK = /(https?:\/\/\S+)\s/;

  // The page's URL.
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

  // The page's OAuth callback on the local machine, where it redirects the browser once
  // you've signed in: its redirect URI, and the state that shows a request there comes
  // from this page. Undefined when it has none here, as a page that shows a code doesn't.
  callback() {
    const { searchParams } = new URL(this.url);
    const [uri, state] = [searchParams.get('redirect_uri'), searchParams.get('state')];
    if (!uri || !state || !URL.canParse(uri)) return undefined;
    const redirectUri = new URL(uri);
    if (redirectUri.protocol !== 'http:' || !redirectUri.port || !SignInPage.LOOPBACK.includes(redirectUri.hostname)) return undefined;
    return { redirectUri, state };
  }
}
