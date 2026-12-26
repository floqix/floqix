// What the demos call a container or an SSH host, and what goes wrong there, by its kind (see
// DemoWords).
export interface HostWords {
  // Its name, what the Hosts page has under it, and what the app calls its kind.
  name: string;
  where: string;
  noun: 'container' | 'host';
  // What runs Claude there, which can stop and be restarted.
  runner: 'container' | 'host server';
  // The first thing Reconnect checks, whether the app reaches it at all: as it looks, once it
  // does, and when it doesn't, with what to do about that, and what a demo's button says has
  // been done.
  reaching: string;
  reached: string;
  unreachable: string;
  unreachableFix: string;
  unreachableFixed: string;
  // The command that starts the runner there. The app starts the container on the local machine
  // itself, so that has none.
  startCommand?: string;
  // Where Claude can't reach its sign-in page from, and what to do about it where restarting
  // the runner doesn't help, with what a demo's button says has been done.
  signInFrom: string;
  signInFix?: string;
  signInFixed?: string;
}
