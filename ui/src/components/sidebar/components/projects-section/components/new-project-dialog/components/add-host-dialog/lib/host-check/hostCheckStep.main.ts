// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a step of a check that the app can reach a host (see HostCheck), while it's
// under way. It ends once, with whichever comes first of what it waits for (end), its
// time running out, and its check being stopped (stop), and as it ends, it lets go of
// what it started, such as its ssh.
import type { HostCheckProblem } from '../../../../../../../../../../lib/bridge.ts';

export class HostCheckStep {
  // What a step ends with when its check is stopped, which the page passes over.
  private static readonly STOPPED: HostCheckProblem = { what: 'Stopped.', fix: '' };

  // The step under way of each check, by the check's name, for stop.
  private static readonly underWay = new Map<string, HostCheckStep>();

  private readonly check: string;
  private readonly letGo: () => void;
  private readonly timer: ReturnType<typeof setTimeout>;

  // What the step ends with, once it has (see result).
  private readonly ending = Promise.withResolvers<HostCheckProblem | null>();

  // Set as the step ends, after which nothing ends it again.
  private ended = false;

  // Starts a step of the check named check, which ends with late once timeoutMs have
  // passed, and calls letGo as it ends, however it ends.
  constructor(check: string, timeoutMs: number, late: HostCheckProblem | null, letGo: () => void) {
    this.check = check;
    this.letGo = letGo;
    this.timer = setTimeout(() => this.end(late), timeoutMs);
    HostCheckStep.underWay.set(check, this);
  }

  // Ends the step under way of the check named check, if one is, as stopped.
  static stop(check: string) {
    HostCheckStep.underWay.get(check)?.end(HostCheckStep.STOPPED);
  }

  // Resolves with what the step ended with: null once it has passed, or what went wrong.
  result(): Promise<HostCheckProblem | null> {
    return this.ending.promise;
  }

  // Ends the step with problem, or with null when it has passed, unless it has ended
  // already.
  end(problem: HostCheckProblem | null) {
    if (this.ended) return;
    this.ended = true;
    clearTimeout(this.timer);
    HostCheckStep.underWay.delete(this.check);
    this.letGo();
    this.ending.resolve(problem);
  }
}
