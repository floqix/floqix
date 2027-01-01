// Runs in the main process (see the top of main.ts): the base class of the browser on the
// local machine, which claude's sign-in page opens in (see HostSignIns): the default browser
// (RealBrowser), or, for an app started with --mock-hosts, a mock of it (MockBrowser).
// BrowserProvider says which of them the app opens it in.
export abstract class Browser {
  // Opens the page of claude's sign-in at url.
  abstract open(url: string): void;
}
