// What the demos call their host, and what goes wrong there, by its kind (see DemoWords).
export interface HostWords {
  // Its name, what the Hosts page has under it, and what the app calls its kind.
  name: string;
  where: string;
  noun: 'container' | 'host';
  // What runs Claude there, which can stop and be restarted.
  runner: 'container' | 'host server';
  // What's wrong when the app can't reach it at all, in a few words, after its name, and as ssh
  // or Docker says it, what to do about it, and what a demo's button says has been done.
  unreachable: string;
  noAnswer: string;
  unreachableRaw: string;
  unreachableFix: string;
  unreachableFixed: string;
  // The commands that start and restart the runner there. The app starts a container on the
  // local machine itself, so that has no command to start it.
  startCommand?: string;
  restartCommand: string;
  // Where Claude can't reach its sign-in page from, and what to do about it where restarting
  // the runner doesn't help, with what a demo's button says has been done.
  signInFrom: string;
  signInFix?: string;
  signInFixed?: string;
}
