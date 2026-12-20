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
//
// One ConnectionCheck runs the popup's checks, one at a time, made by useConnectionCheck
// for the popup.
export class ConnectionCheck {
  // How long a step runs before the popup says it's still trying, in ms.
  private static readonly SLOW_MS = 2000;

  // How long Add host says Connected before the host is added, in ms.
  private static readonly HOLD_MS = 650;

  // Tells the popup where the check is, which draws it again.
  private readonly setState: (state: CheckState) => void;
  // The name of the check under way, or null, so the answers of one that was ended are
  // passed over.
  private current: string | null = null;
  // Says, once the step under way has taken SLOW_MS, that it's still trying.
  private slowTimer: number | undefined;

  private constructor(setState: (state: CheckState) => void) {
    this.setState = setState;
  }

  // What each step of a check of target says while it's under way.
  static steps(target: HostTarget) {
    if (target.kind === 'local') return ["Finding the app's container on this computer…"];
    return [`Reaching ${HostLine.addressesOf(target)}…`, 'Signing in over SSH…'];
  }

  // Where the popup's check is (state), idle to start with, and the ConnectionCheck that
  // runs it, for the popup, made once for it. A check under way ends when the popup goes.
  static useConnectionCheck(): [CheckState, ConnectionCheck] {
    const [state, setState] = useState<CheckState>({ phase: 'idle' });
    const check = useRef<ConnectionCheck | null>(null);
    check.current ??= new ConnectionCheck(setState);
    const connectionCheck = check.current;

    useEffect(() => () => connectionCheck.end(), []);

    return [state, connectionCheck];
  }

  // Calls add once the popup's check has connected (state) and Add host has said so for a
  // moment, unless the popup closes (open) first.
  static useAfterConnected(state: CheckState, open: boolean, add: () => void) {
    useEffect(() => {
      if (state.phase !== 'connected' || !open) return undefined;
      const timer = window.setTimeout(add, ConnectionCheck.HOLD_MS);
      return () => window.clearTimeout(timer);
    }, [state.phase, open]);
  }

  // Checks the host that line says how to reach (see HostLine), from the first step,
  // ending any check under way.
  async start(line: string) {
    this.end();
    const target = HostLine.read(line);
    if ('problem' in target) {
      this.setState({ phase: 'failed', step: 0, problem: { what: target.problem, fix: '' } });
      return;
    }
    const check = this.newCheck();
    for (const [step, doing] of ConnectionCheck.steps(target).entries()) {
      this.showUnderWay(check, step, doing);
      const problem = await ConnectionCheck.runStep(check, line, step);
      if (this.wasEnded(check)) return;
      if (problem) {
        this.finish({ phase: 'failed', step, problem });
        return;
      }
    }
    this.finish({ phase: 'connected' });
  }

  // Ends the check under way and goes back to idle.
  stop() {
    this.end();
    this.setState({ phase: 'idle' });
  }

  // Ends the check under way and leaves where it got to as it is, as when the popup
  // closes, so what it shows stays as it fades.
  end() {
    window.clearTimeout(this.slowTimer);
    const check = this.current;
    this.current = null;
    if (check) void window.hosts.stopCheck(check);
  }

  // A new check, under the name the main process knows it by, which is the one under way
  // from now.
  private newCheck() {
    const check = crypto.randomUUID();
    this.current = check;
    return check;
  }

  // Says that step of check is under way, doing what it says (doing), in place of the step
  // before it, and once it has taken SLOW_MS, that it's still trying.
  private showUnderWay(check: string, step: number, doing: string) {
    window.clearTimeout(this.slowTimer);
    this.setState({ phase: 'checking', step, doing, slow: false });
    this.slowTimer = window.setTimeout(() => {
      if (!this.wasEnded(check)) this.setState({ phase: 'checking', step, doing, slow: true });
    }, ConnectionCheck.SLOW_MS);
  }

  // Whether check was ended, by stop, by end or by a new check, so its answers are passed
  // over.
  private wasEnded(check: string) {
    return this.current !== check;
  }

  // The check under way is over, where it got to (state): connected, or failed at a step.
  private finish(state: CheckState) {
    window.clearTimeout(this.slowTimer);
    this.current = null;
    this.setState(state);
  }

  // Runs step of the check named check, of the host that line says how to reach, in the
  // main process: what went wrong, or null once it has passed. A step that didn't finish,
  // as when the main process couldn't answer, went wrong too.
  private static async runStep(check: string, line: string, step: number): Promise<HostCheckProblem | null> {
    try {
      return await window.hosts.checkStep(check, line, step);
    } catch (error) {
      return { what: "The check didn't finish.", fix: error instanceof Error ? error.message : 'Try again.' };
    }
  }
}
