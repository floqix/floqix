import type { DemoHost } from './interfaces/DemoHost';
import type { HealthCheck } from './interfaces/HealthCheck';
import type { HealthSummary } from './interfaces/HealthSummary';
import type { HostPart } from './interfaces/HostPart';

// The first thing the checks found wrong on a host: the app can't reach it (offline); the
// host server there doesn't answer (not-responding); Claude Code isn't there
// (not-installed) or can't reach Anthropic (unreachable); or its sign-in is one that
// Anthropic rejects (rejected), or that can't be checked without a message, as an API key
// can't (unconfirmed).
export type HealthProblem = 'rejected' | 'not-responding' | 'not-installed' | 'unreachable' | 'unconfirmed' | 'offline';

// How a host is doing: nothing's wrong (healthy), something is, or it's being put right.
export type HealthState = HealthProblem | 'healthy' | 'connecting' | 'installing' | 'signing-in' | 'checking';

// How a host is doing, in the words of each option: in the Status column (summaryOf), check
// by check (checksOf), part by part (partsOf), and in a sentence that says what to do
// (aboutOf).
export class HealthWords {
  // When the demos' host went wrong.
  private static readonly SINCE = 'since 2:10 PM';

  private static readonly SUMMARIES: Record<HealthState, HealthSummary> = {
    healthy: { words: 'Healthy', dot: 'bg-success' },
    rejected: { words: 'Signed out', dot: 'bg-caution', reason: `Rejected ${HealthWords.SINCE}`, fix: 'Sign in' },
    'not-responding': { words: 'Not responding', dot: 'bg-destructive', reason: 'Since 2:10 PM', fix: 'Restart' },
    'not-installed': { words: 'Not installed', dot: 'bg-caution', reason: 'No Claude Code there', fix: 'Install' },
    unreachable: { words: "Can't reach Anthropic", dot: 'bg-destructive', reason: 'Since 2:10 PM' },
    unconfirmed: { words: 'Connected', dot: 'bg-status-quiet', reason: 'Sign-in not confirmed', fix: 'Test' },
    offline: { words: 'Offline', dot: 'bg-destructive', reason: 'Since 2:10 PM', fix: 'Retry' },
    connecting: { words: 'Connecting', dot: 'bg-status-quiet' },
    installing: { words: 'Installing', dot: 'bg-status-quiet' },
    'signing-in': { words: 'Signing in', dot: 'bg-status-quiet' },
    checking: { words: 'Checking', dot: 'bg-status-quiet' },
  };

  // What the check that each problem fails is called, how it went and what came of it.
  private static readonly FAILED: Record<HealthProblem, HealthCheck> = {
    offline: { name: 'Connection', state: 'failed', detail: `No answer ${HealthWords.SINCE}` },
    'not-responding': { name: 'Host server', state: 'failed', detail: `No answer ${HealthWords.SINCE}` },
    'not-installed': { name: 'Claude Code', state: 'needs', detail: 'Not installed' },
    unreachable: { name: 'Anthropic', state: 'failed', detail: `Can't be reached ${HealthWords.SINCE}` },
    rejected: { name: 'Sign-in', state: 'needs', detail: `Rejected ${HealthWords.SINCE}` },
    unconfirmed: { name: 'Sign-in', state: 'needs', detail: 'An API key, not confirmed' },
  };

  // The same for what's under way, by the check it's about.
  private static readonly RUNNING: Partial<Record<HealthState, HealthCheck>> = {
    connecting: { name: 'Connection', state: 'running', detail: 'Connecting' },
    installing: { name: 'Claude Code', state: 'running', detail: 'Installing' },
    'signing-in': { name: 'Sign-in', state: 'running', detail: 'Waiting for your browser' },
    checking: { name: 'Sign-in', state: 'running', detail: 'Checking' },
  };

  // The sign-in in its column, where the host server and Claude Code are both well.
  private static readonly SIGN_INS: Record<Exclude<HealthState, 'offline' | 'connecting' | 'not-responding' | 'not-installed' | 'installing'>, HostPart> = {
    healthy: { state: 'found', words: 'Accepted' },
    rejected: { state: 'needs', words: 'Rejected', fix: 'Sign in' },
    unreachable: { state: 'failed', words: "Can't reach Anthropic" },
    unconfirmed: { state: 'needs', words: 'Not confirmed', fix: 'Test' },
    'signing-in': { state: 'running', words: 'Signing in' },
    checking: { state: 'running', words: 'Checking' },
  };

  // How many hosts have what's wrong, in the line under the page's heading.
  private static readonly COUNTS: Record<HealthProblem, string> = {
    rejected: '1 signed out',
    'not-responding': '1 not responding',
    'not-installed': '1 without Claude Code',
    unreachable: "1 can't reach Anthropic",
    unconfirmed: '1 sign-in not confirmed',
    offline: '1 offline',
  };

  static summaryOf(state: HealthState) {
    return HealthWords.SUMMARIES[state];
  }

  // The line under the page's heading: how many hosts there are, what's wrong on the one
  // that's in state, and when they were checked.
  static pageLineOf(hosts: number, state: HealthState, checked: string) {
    return [`${hosts} hosts`, HealthWords.isProblem(state) ? HealthWords.COUNTS[state] : '', `Checked ${checked}`].filter(Boolean).join(' · ');
  }

  // Every check on host, each after the one before it: those that passed, the one that
  // didn't or that's under way, and those after it, which had to wait for it. The local
  // machine has no connection to check.
  static checksOf(host: DemoHost, state: HealthState): HealthCheck[] {
    const passed: HealthCheck[] = [
      { name: 'Connection', state: 'found', detail: 'Connected over SSH' },
      { name: 'Host server', state: 'found', detail: 'Answered in 38 ms' },
      { name: 'Claude Code', state: 'found', detail: host.claudeVersion },
      { name: 'Anthropic', state: 'found', detail: 'Reached' },
      { name: 'Sign-in', state: 'found', detail: 'Accepted by Anthropic' },
    ];
    const checks = host.kind === 'local' ? passed.slice(1) : passed;
    const stopped = HealthWords.isProblem(state) ? HealthWords.FAILED[state] : HealthWords.RUNNING[state];
    if (!stopped) return checks;
    const at = checks.findIndex((check) => check.name === stopped.name);
    return checks.map((check, index) => {
      if (index === at) return stopped;
      // Only a message would show whether an API key's host reaches Anthropic too.
      const unknown = index > at || (state === 'unconfirmed' && check.name === 'Anthropic');
      return unknown ? { name: check.name, state: 'pending', detail: stopped.state === 'running' ? undefined : 'Not checked' } : check;
    });
  }

  // The host server, Claude Code and the sign-in on host, for a column each.
  static partsOf(host: DemoHost, state: HealthState): [HostPart, HostPart, HostPart] {
    const server: HostPart = { state: 'found', words: host.version ?? 'Running' };
    const claude: HostPart = { state: 'found', words: host.claudeVersion };
    const unchecked: HostPart = { state: 'pending', words: 'Not checked' };
    if (state === 'offline') return [{ state: 'failed', words: 'Offline', fix: 'Retry' }, unchecked, unchecked];
    if (state === 'connecting') return [{ state: 'running', words: 'Connecting' }, unchecked, unchecked];
    if (state === 'not-responding') return [{ state: 'failed', words: 'No answer', fix: 'Restart' }, unchecked, unchecked];
    if (state === 'not-installed') return [server, { state: 'needs', words: 'Not installed', fix: 'Install' }, unchecked];
    if (state === 'installing') return [server, { state: 'running', words: 'Installing' }, unchecked];
    return [server, claude, HealthWords.SIGN_INS[state]];
  }

  // What Claude Code said on the host as it failed, in its own words, where it did.
  static errorOf(problem: HealthProblem) {
    return problem === 'rejected' ? 'Failed to authenticate. API Error: 401 OAuth access token is invalid.' : undefined;
  }

  // What's wrong on host and what to do about it, in a sentence or two.
  static aboutOf({ name }: DemoHost, problem: HealthProblem) {
    return {
      rejected: `Anthropic rejects the sign-in on ${name}, so every message you send there fails. Sign in again to go on.`,
      'not-responding': `The app still has its connection to ${name}, but the host server there has stopped answering. Restart it by running this there, which ends what Claude is doing on it:`,
      'not-installed': `Claude Code isn't installed on ${name}, as in a container that has been recreated.`,
      unreachable: `Claude Code on ${name} can't reach Anthropic, so it can't answer. Check the internet connection there, and its firewall or proxy.`,
      unconfirmed: `Claude is signed in on ${name} with an API key, which only a message can check. Test sends one word, for about $0.0002.`,
      offline: `The app can't reach ${name}. What's below is as the app last had it.`,
    }[problem];
  }

  static isProblem(state: HealthState): state is HealthProblem {
    return state in HealthWords.FAILED;
  }
}
