import { useEffect, useRef, useState } from 'react';
import type { HostCheckProblem } from '@/lib/bridge';

// Where a check of a host is (see ConnectionCheck): not started, or stopped (idle); at one
// of its steps (step, from 0), slow once that step has taken longer than a moment;
// connected, once every step has passed; or failed at a step, with what went wrong
// (problem).
export type CheckState =
  | { phase: 'idle' }
  | { phase: 'checking'; step: number; slow: boolean }
  | { phase: 'connected' }
  | { phase: 'failed'; step: number; problem: HostCheckProblem };

// The Add a host popup's check that the app can reach a host, run from here a step at a
// time, each by the main process (see hostCheck.main.ts), so the popup can say which step
// is under way: the computer, signing in over SSH, then the app's container.
export class ConnectionCheck {
  // How many steps a check has.
  private static readonly STEPS = 3;

  // How long a step runs before the popup says it's still trying, in ms.
  private static readonly SLOW_MS = 2000;

  // What the step numbered step says while it's under way, of the host at address.
  static doing(step: number, address: string) {
    return [`Reaching ${address}…`, 'Signing in over SSH…', "Finding the app's container…"][step] ?? '';
  }

  // A check for the popup to run: where it is (state); start(address), which checks the
  // host at address from the first step, ending any check under way; stop(), which ends
  // the check under way and goes back to idle; and end(), which ends it and leaves state
  // as it is, as when the popup closes, so what it shows stays as it fades. A check under
  // way ends when the popup goes too.
  static useConnectionCheck() {
    const [state, setState] = useState<CheckState>({ phase: 'idle' });
    // The name of the check under way, or null, so the answers of one that was ended are
    // passed over.
    const current = useRef<string | null>(null);
    const slowTimer = useRef<number | undefined>(undefined);

    useEffect(() => () => end(), []);

    function end() {
      window.clearTimeout(slowTimer.current);
      const check = current.current;
      current.current = null;
      if (check) void window.hosts.stopCheck(check);
    }

    function stop() {
      end();
      setState({ phase: 'idle' });
    }

    async function start(address: string) {
      end();
      const check = crypto.randomUUID();
      current.current = check;
      for (let step = 0; step < ConnectionCheck.STEPS; step++) {
        setState({ phase: 'checking', step, slow: false });
        slowTimer.current = window.setTimeout(() => {
          if (current.current === check) setState({ phase: 'checking', step, slow: true });
        }, ConnectionCheck.SLOW_MS);
        let problem: HostCheckProblem | null;
        try {
          problem = await window.hosts.checkStep(check, address, step);
        } catch (error) {
          problem = { what: "The check didn't finish.", fix: error instanceof Error ? error.message : 'Try again.' };
        }
        if (current.current !== check) return;
        window.clearTimeout(slowTimer.current);
        if (problem) {
          current.current = null;
          setState({ phase: 'failed', step, problem });
          return;
        }
      }
      current.current = null;
      setState({ phase: 'connected' });
    }

    return { state, start, stop, end };
  }
}
