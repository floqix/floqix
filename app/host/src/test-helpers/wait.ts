// A wait of a test's for something to come about, such as a process having ended.
export class Wait {
  // How long one goes on before it fails, in ms, unless it's given a limit of its own. It only
  // ends a wait for what never comes, so it leaves time for a program to start on a busy
  // machine, which can take over ten seconds, and for the app to try to reach a host a second
  // time, once the first attempt has had its 20 seconds (see HostServerConnection.open).
  static readonly LIMIT_MS = 60_000;

  // Resolves once check passes, giving true or a promise of true. It tries it every 20 ms, and
  // fails after ms.
  static async until(check: () => unknown, ms = Wait.LIMIT_MS) {
    const deadline = Date.now() + ms;
    while (!(await check())) {
      if (Date.now() > deadline) throw new Error('Timed out.');
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  }
}
