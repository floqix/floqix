import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { HostCheckProblem, PairingRequest } from '@/lib/bridge';
import { HostLine, type HostTarget } from '@/lib/hostLine';

// Where a check of a host is (see ConnectionCheck): not started, or stopped (idle); at one
// of its steps (step, from 0), saying what it does (doing), slow once that step has taken
// longer than a moment, when it says still too; connected, once every step has passed,
// with the line that reaches a host it paired with (reach); or failed at a step, with
// what went wrong (problem).
export type CheckState =
  | { phase: 'idle' }
  | { phase: 'checking'; step: number; doing: string; still: string; slow: boolean }
  | { phase: 'connected'; reach?: string }
  | { phase: 'failed'; step: number; problem: HostCheckProblem };

// A step of a check, as the popup says it: what it does, and what it adds once it has
// taken longer than a moment.
type CheckStep = { doing: string; still: string };

// The Add a host popup's check that the app can reach a host, run from here a step at a
// time, each by the main process (see hostCheck.main.ts), so the popup can say which step
// is under way: the app's container on this computer, in one; a host on another, in two,
// reaching it, then signing in over SSH to its container; or a new host, which the app
// pairs with (see hostPairing.main.ts), in two, waiting for it, then signing in and
// checking it's the host the snippet set up. One ConnectionCheck runs one popup's checks,
// one at a time, made for it by useConnectionCheck.
export class ConnectionCheck {
  // How long a step runs before the popup says it's still trying, in ms.
  private static readonly SLOW_MS = 2000;

  // How long Add host says Connected before the host is added, in ms.
  private static readonly HOLD_MS = 650;

  // Where the check is, and what to tell when that changes.
  private now: CheckState = { phase: 'idle' };
  private readonly listeners = new Set<() => void>();
  // The name of the check under way, or null, so the answers of one that was ended are
  // passed over.
  private underWay: string | null = null;
  // Says, once the step under way has taken SLOW_MS, that it's still trying.
  private slowTimer: number | undefined;

  // What a step says once it has taken longer than a moment, unless it says more.
  private static readonly STILL_TRYING = 'Still trying.';

  // What each step of a check of target says while it's under way.
  static steps(target: HostTarget): CheckStep[] {
    if (target.kind === 'local') return [{ doing: "Finding the app's container on this computer…", still: ConnectionCheck.STILL_TRYING }];
    return [
      { doing: `Reaching ${HostLine.addressesOf(target)}…`, still: ConnectionCheck.STILL_TRYING },
      { doing: 'Signing in over SSH…', still: ConnectionCheck.STILL_TRYING },
    ];
  }

  // What each step of pairing with the new host request names says while it's under way:
  // waiting for it, which goes on until its snippet has run there, so it says to run it;
  // then signing in and checking it's the host the snippet set up.
  static pairingSteps(request: PairingRequest): CheckStep[] {
    return [
      { doing: `Waiting for ${request.address} on port ${request.port}…`, still: "Run the snippet on it, if you haven't." },
      { doing: "Signing in, and checking it's the container the snippet set up…", still: ConnectionCheck.STILL_TRYING },
    ];
  }

  // The check for the popup that calls it, made once for it, which draws the popup again
  // each time where the check is changes. A check under way ends when the popup goes.
  static useConnectionCheck() {
    const made = useRef<ConnectionCheck | null>(null);
    made.current ??= new ConnectionCheck();
    const check = made.current;
    useSyncExternalStore(check.subscribe, check.state);
    useEffect(() => () => check.end(), [check]);
    return check;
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

  // Where the check is.
  readonly state = () => this.now;

  // Checks the host that line says how to reach (see HostLine), from the first step,
  // ending any check under way.
  async start(line: string) {
    this.end();
    const target = HostLine.read(line);
    if ('problem' in target) {
      this.change({ phase: 'failed', step: 0, problem: { what: target.problem, fix: '' } });
      return;
    }
    const check = this.newCheck();
    const passed = await this.passes(check, ConnectionCheck.steps(target), (step) => ConnectionCheck.runStep(check, line, step));
    if (passed) this.finish({ phase: 'connected' });
  }

  // Pairs with the new host request names, from the first step, ending any check under
  // way, and once every step has passed, connects with the line that reaches it, with
  // the key the app now trusts there.
  async pair(request: PairingRequest) {
    this.end();
    const check = this.newCheck();
    const passed = await this.passes(check, ConnectionCheck.pairingSteps(request), (step) => ConnectionCheck.runPairStep(check, request, step));
    if (!passed) return;
    const reach = await ConnectionCheck.pairedLine(check, request);
    if (this.wasEnded(check)) return;
    if (reach) this.finish({ phase: 'connected', reach });
    else this.finish({ phase: 'failed', step: 1, problem: { what: "The app couldn't keep the container's key.", fix: 'Try again.' } });
  }

  // Runs steps of the check named check in turn, each with run, saying each as it's under
  // way, and resolves with whether they all passed. When one fails, the check is over,
  // failed at it; when the check is ended, it's over as it is.
  private async passes(check: string, steps: CheckStep[], run: (step: number) => Promise<HostCheckProblem | null>) {
    for (const [step, { doing, still }] of steps.entries()) {
      this.showUnderWay(check, step, doing, still);
      const problem = await run(step);
      if (this.wasEnded(check)) return false;
      if (problem) {
        this.finish({ phase: 'failed', step, problem });
        return false;
      }
    }
    return true;
  }

  // Ends any check under way, and goes back to idle.
  reset() {
    this.end();
    this.change({ phase: 'idle' });
  }

  // Ends the check under way, and leaves where it was as it is, as when the popup closes,
  // so what it shows stays as it fades.
  end() {
    window.clearTimeout(this.slowTimer);
    const check = this.underWay;
    this.underWay = null;
    if (check) void window.hosts.stopCheck(check);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(state: CheckState) {
    this.now = state;
    for (const listener of this.listeners) listener();
  }

  // A new check, under the name the main process knows it by, which is the one under way
  // from now.
  private newCheck() {
    const check = crypto.randomUUID();
    this.underWay = check;
    return check;
  }

  // Says that step of check is under way, doing what it says (doing), in place of the step
  // before it, and once it has taken SLOW_MS, what it says then too (still).
  private showUnderWay(check: string, step: number, doing: string, still: string) {
    window.clearTimeout(this.slowTimer);
    this.change({ phase: 'checking', step, doing, still, slow: false });
    this.slowTimer = window.setTimeout(() => {
      if (!this.wasEnded(check)) this.change({ phase: 'checking', step, doing, still, slow: true });
    }, ConnectionCheck.SLOW_MS);
  }

  // Whether check was ended, by stop, by end or by a new check, so its answers are passed
  // over.
  private wasEnded(check: string) {
    return this.underWay !== check;
  }

  // The check under way is over, where it got to (state): connected, or failed at a step.
  private finish(state: CheckState) {
    window.clearTimeout(this.slowTimer);
    this.underWay = null;
    this.change(state);
  }

  // Runs step of the check named check, of the host that line says how to reach, in the
  // main process: what went wrong, or null once it has passed. A step that didn't finish,
  // as when the main process couldn't answer, went wrong too.
  private static async runStep(check: string, line: string, step: number): Promise<HostCheckProblem | null> {
    try {
      return await window.hosts.checkStep(check, line, step);
    } catch (error) {
      return ConnectionCheck.unfinished(error);
    }
  }

  // Runs step of the check named check, which pairs with the new host request names, in
  // the main process, as runStep does.
  private static async runPairStep(check: string, request: PairingRequest, step: number): Promise<HostCheckProblem | null> {
    try {
      return await window.hosts.pairStep(check, request, step);
    } catch (error) {
      return ConnectionCheck.unfinished(error);
    }
  }

  // The line that reaches the host the check named check paired with, from the main
  // process, or null when it has none, or couldn't answer.
  private static async pairedLine(check: string, request: PairingRequest) {
    try {
      return await window.hosts.pairedLine(check, request);
    } catch {
      return null;
    }
  }

  // What went wrong when a step didn't finish (error), as when the main process couldn't
  // answer.
  private static unfinished(error: unknown): HostCheckProblem {
    return { what: "The check didn't finish.", fix: error instanceof Error ? error.message : 'Try again.' };
  }
}
