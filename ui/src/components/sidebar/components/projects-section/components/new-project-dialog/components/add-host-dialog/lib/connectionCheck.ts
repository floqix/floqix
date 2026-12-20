import { useEffect, useRef, useState } from 'react';
import type { HostCheckProblem } from '@/lib/bridge';
import { HostLine, type HostTarget } from './hostLine';

// Where a check of a host is (see ConnectionCheck): not started, or stopped (idle); at one
// of its steps (step, from 0), saying what it does (doing), slow once that step has taken
// longer than a moment; connected, once every step has passed; or failed at a step, with
// what went wrong (problem).
export type CheckState =
  | { phase: 'idle' }
  | { phase: 'checking'; step: number; doing: string; slow: boolean }
  | { phase: 'connected' }
  | { phase: 'failed'; step: number; problem: HostCheckProblem };

// The Add a host popup's check that the app can reach a host, run from here a step at a
// time, each by the main process (see hostCheck.main.ts), so the popup can say which step
// is under way: the app's container on this computer, in one; or a host on another, in
// two, reaching it, then signing in over SSH to its container.
export class ConnectionCheck {
  // How long a step runs before the popup says it's still trying, in ms.
  private static readonly SLOW_MS = 2000;

  // What each step of a check of target says while it's under way.
  static steps(target: HostTarget) {
    if (target.kind === 'local') return ["Finding the app's container on this computer…"];
    return [`Reaching ${HostLine.addressesOf(target)}…`, 'Signing in over SSH…'];
  }

  // A check for the popup to run: where it is (state); start(line), which checks the host
  // line says how to reach (see HostLine), from the first step, ending any check under
  // way; reset(), which ends the check under way and goes back to idle; and end(), which
  // ends it and leaves state as it is, as when the popup closes, so what it shows stays as
  // it fades. A check under way ends when the popup goes too.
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

    function reset() {
      end();
      setState({ phase: 'idle' });
    }

    async function start(line: string) {
      end();
      const target = HostLine.read(line);
      if ('problem' in target) {
        setState({ phase: 'failed', step: 0, problem: { what: target.problem, fix: '' } });
        return;
      }
      const steps = ConnectionCheck.steps(target);
      const check = crypto.randomUUID();
      current.current = check;
      for (const [step, doing] of steps.entries()) {
        setState({ phase: 'checking', step, doing, slow: false });
        slowTimer.current = window.setTimeout(() => {
          if (current.current === check) setState({ phase: 'checking', step, doing, slow: true });
        }, ConnectionCheck.SLOW_MS);
        let problem: HostCheckProblem | null;
        try {
          problem = await window.hosts.checkStep(check, line, step);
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

    return { state, start, reset, end };
  }
}
