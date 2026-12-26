import { useEffect, useState } from 'react';
import type { DemoHost } from './demoHost';

// What the app does by itself about a host that has failed, in the option where it repairs one
// without being asked: it starts a container on the local machine; restarts what runs Claude
// there when that can help Claude sign in, at once if Claude isn't working there, and otherwise
// when you say; and has every session that was cut off go on.
export class SelfRepair {
  private readonly host: DemoHost;
  private readonly waiting: boolean;
  private readonly setWaiting: (waiting: boolean) => void;

  private constructor(host: DemoHost, waiting: boolean, setWaiting: (waiting: boolean) => void) {
    this.host = host;
    this.waiting = waiting;
    this.setWaiting = setWaiting;
  }

  static useSelfRepair(host: DemoHost) {
    const [waiting, setWaiting] = useState(false);
    const idle = host.activity() === undefined;
    const startsIt = idle && host.problem() === 'stopped' && host.words.startCommand === undefined;
    const restartHelps = idle && host.signInFailed() && host.restartHelpsSignIn();
    const working = host.sessions().working().length;
    const goesOn = idle && host.problem() === undefined && host.sessions().cutOff().length > 0;

    useEffect(() => {
      if (startsIt) host.start();
    }, [host, startsIt]);

    useEffect(() => {
      if (restartHelps && working === 0) host.restart();
    }, [host, restartHelps, working]);

    useEffect(() => {
      if (goesOn) host.continueAll();
    }, [host, goesOn]);

    return new SelfRepair(host, waiting, setWaiting);
  }

  // Whether the restart waits for Claude to be done, as you asked.
  waitsForClaude() {
    return this.waiting;
  }

  readonly restartOnceDone = () => {
    this.setWaiting(true);
    this.host.finishWork();
  };
}
