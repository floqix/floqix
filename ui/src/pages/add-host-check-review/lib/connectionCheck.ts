import { useEffect, useRef, useState } from 'react';

// What the pretend host does when it's checked, as the picker over each demo sets it: it
// answers; it's out of reach, so the first step waits, then gives up; it refuses your SSH
// login, at the second step; or Docker is stopped on it, so the third step finds no
// container.
export type CheckOutcome = 'answers' | 'unreachable' | 'refused' | 'docker';

// Where a check is: not started (idle); at one of its steps (step, from 0), slow once that
// step has taken longer than a moment; connected; or failed at a step.
export type CheckState =
  | { phase: 'idle' }
  | { phase: 'checking'; step: number; slow: boolean }
  | { phase: 'connected' }
  | { phase: 'failed'; step: number };

// A pretend check of whether the app can reach a host, for the demos, as the app has no
// connection to hosts yet. It goes in the steps the app will take to reach one: the
// computer over the network, then SSH with your own login, then the app's container,
// through Docker there (see host/CLAUDE.md, at the repository's root). A step that passes
// takes about half a second, as on a home network. One that's out of reach waits five
// seconds before it gives up, as SSH waits for an answer.
export class ConnectionCheck {
  // How long each step takes when it passes, and when it fails, in ms.
  private static readonly PASS_MS = [450, 550, 500];
  private static readonly FAIL_MS = [5000, 700, 600];

  // How long a step takes before it says it's still trying, in ms.
  private static readonly SLOW_MS = 1500;

  // The steps, by what each checks.
  static steps(address: string) {
    return [`Reach ${address}`, 'Sign in over SSH', "Find the app's container"];
  }

  // What the step numbered step says while it's under way.
  static doing(step: number, address: string) {
    return [`Reaching ${address}…`, 'Signing in over SSH…', "Finding the app's container…"][step] ?? '';
  }

  // What went wrong when a check of the host at address failed, as it does with outcome,
  // and what to do about it.
  static problem(outcome: CheckOutcome, address: string) {
    if (outcome === 'unreachable') {
      return { what: `Nothing answered at ${address}.`, fix: "Check that it's on and on this network, and that the address is right." };
    }
    if (outcome === 'refused') return { what: `${address} didn't take your SSH login.`, fix: `Check that ssh ${address} works in a terminal here.` };
    return { what: `Docker isn't running on ${address}.`, fix: 'Start Docker Desktop there, then try again.' };
  }

  // The step a check fails at with outcome, or none for a host that answers.
  private static failsAt(outcome: CheckOutcome) {
    if (outcome === 'unreachable') return 0;
    if (outcome === 'refused') return 1;
    if (outcome === 'docker') return 2;
    return undefined;
  }

  // What a check that goes as outcome says from its start, each with how long after it,
  // in ms.
  private static plan(outcome: CheckOutcome) {
    const fails = ConnectionCheck.failsAt(outcome);
    const plan: { at: number; state: CheckState }[] = [];
    let at = 0;
    for (let step = 0; step < ConnectionCheck.PASS_MS.length; step++) {
      plan.push({ at, state: { phase: 'checking', step, slow: false } });
      const takes = step === fails ? ConnectionCheck.FAIL_MS[step] : ConnectionCheck.PASS_MS[step];
      if (takes > ConnectionCheck.SLOW_MS) plan.push({ at: at + ConnectionCheck.SLOW_MS, state: { phase: 'checking', step, slow: true } });
      at += takes;
      if (step === fails) {
        plan.push({ at, state: { phase: 'failed', step } });
        return plan;
      }
    }
    plan.push({ at, state: { phase: 'connected' } });
    return plan;
  }

  private static clear(timers: number[]) {
    for (const timer of timers) window.clearTimeout(timer);
    timers.length = 0;
  }

  // A check for a demo to run: where it is (state); start(outcome), which checks again
  // from the first step, as the host does with outcome; and stop(), which ends a check
  // under way and goes back to idle. Its timers go with the demo.
  static useConnectionCheck() {
    const [state, setState] = useState<CheckState>({ phase: 'idle' });
    const timers = useRef<number[]>([]);

    useEffect(() => {
      const pending = timers.current;
      return () => ConnectionCheck.clear(pending);
    }, []);

    function start(outcome: CheckOutcome) {
      ConnectionCheck.clear(timers.current);
      for (const { at, state: next } of ConnectionCheck.plan(outcome)) {
        if (at === 0) setState(next);
        else timers.current.push(window.setTimeout(() => setState(next), at));
      }
    }

    function stop() {
      ConnectionCheck.clear(timers.current);
      setState({ phase: 'idle' });
    }

    return { state, start, stop };
  }
}
