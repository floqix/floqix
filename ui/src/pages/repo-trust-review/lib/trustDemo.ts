import { useState } from 'react';
import type { PermissionDecision } from '@/lib/bridge';

// What every demo in the review of trusting a repository plays out: sessions in a
// container, each of which makes a worktree of floqix, and so asks you while the
// repository isn't trusted; what you answered each time, as a log; and whether the
// repository is trusted now. Each demo starts with one session asking, untrusted, so only
// the design differs between them.
export class TrustDemo {
  // The repository the demos' sessions make worktrees of.
  static readonly REPOSITORY = 'floqix';

  // The demo's state, with what changes it: an answer to the session that asks (answer),
  // a new session (startSession), and trusting the repository or taking it back outside
  // a session (setTrusted).
  static useTrustDemo(startsAsking = true) {
    const [trusted, setTrustedState] = useState(false);
    const [asking, setAsking] = useState(startsAsking);
    const [count, setCount] = useState(startsAsking ? 1 : 0);
    const [log, setLog] = useState<string[]>([]);

    function add(line: string) {
      setLog((lines) => [...lines, line]);
    }

    function answer(decision: PermissionDecision) {
      setAsking(false);
      if (decision === 'deny') add(`Session ${count}: you denied it, and Claude stopped.`);
      else if (decision === 'allow-always') {
        setTrustedState(true);
        add(`Session ${count}: you trusted ${TrustDemo.REPOSITORY}, and Claude made its worktree.`);
      } else add(`Session ${count}: you allowed it once, and Claude made its worktree.`);
      return Promise.resolve({});
    }

    function startSession() {
      const next = count + 1;
      setCount(next);
      if (trusted) add(`Session ${next}: Claude made its worktree without asking.`);
      else setAsking(true);
    }

    function setTrusted(value: boolean) {
      setTrustedState(value);
      add(value ? `You trusted ${TrustDemo.REPOSITORY} on this container.` : `You stopped trusting ${TrustDemo.REPOSITORY} on this container.`);
    }

    return { trusted, asking, count, log, answer, startSession, setTrusted };
  }
}
