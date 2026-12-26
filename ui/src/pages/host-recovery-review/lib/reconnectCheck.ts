import { useEffect, useState } from 'react';
import type { SetupStepState } from '@/lib/setupStepStyles';
import type { DemoHost } from './demoHost';

// What has to work for Claude to work on a host, in the order each needs the one before.
export type CheckedPart = 'host' | 'runner' | 'claude-code' | 'sign-in';

// Reconnect's check of a host: it goes through what has to work there, one part at a time, stops
// at the first that doesn't, and goes on by itself once that's put right.
export class ReconnectCheck {
  private static readonly PARTS: CheckedPart[] = ['host', 'runner', 'claude-code', 'sign-in'];
  private static readonly PART_MS = 340;

  private readonly host: DemoHost;
  // How many parts it has found to work, and how many do.
  private readonly passed: number;
  private readonly works: number;

  private constructor(host: DemoHost, passed: number, works: number) {
    this.host = host;
    this.passed = passed;
    this.works = works;
  }

  // The check of host, from its first part, or for one that has been checked already
  // (checkedBefore), from the part that doesn't work.
  static useReconnectCheck(host: DemoHost, checkedBefore: boolean) {
    const works = ReconnectCheck.workingParts(host);
    const [passed, setPassed] = useState(checkedBefore ? works : 0);
    const reached = Math.min(passed, works);

    useEffect(() => {
      if (passed > works) setPassed(works);
      if (passed >= works) return undefined;
      const timer = setTimeout(() => setPassed(passed + 1), ReconnectCheck.PART_MS);
      return () => clearTimeout(timer);
    }, [passed, works]);

    return new ReconnectCheck(host, reached, works);
  }

  // How many parts work, from the first: all of them, or those before the one that doesn't or
  // that the app is seeing to.
  private static workingParts(host: DemoHost) {
    const activity = host.activity();
    const problem = host.problem();
    if (activity === 'restarting' || activity === 'starting') return ReconnectCheck.PARTS.indexOf('runner');
    if (activity === 'connecting' || problem === 'unreachable') return ReconnectCheck.PARTS.indexOf('host');
    if (problem === 'stopped') return ReconnectCheck.PARTS.indexOf('runner');
    if (problem === 'signed-out') return ReconnectCheck.PARTS.indexOf('sign-in');
    return ReconnectCheck.PARTS.length;
  }

  allWork() {
    return this.passed === ReconnectCheck.PARTS.length;
  }

  // Where the check of part has got to, as a step's line shows it (see StepLine).
  stateOf(part: CheckedPart): SetupStepState {
    const index = ReconnectCheck.PARTS.indexOf(part);
    if (index < this.passed) return 'done';
    if (index > this.passed) return 'pending';
    if (this.passed < this.works || this.host.activity() !== undefined) return 'running';
    if (part === 'sign-in') return this.host.signInFailed() ? 'failed' : 'needs';
    return part === 'host' ? 'failed' : 'needs';
  }
}
