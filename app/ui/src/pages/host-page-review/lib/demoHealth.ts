import type { DemoHost } from './interfaces/DemoHost.ts';
import type { HealthCheck } from './interfaces/HealthCheck.ts';
import type { Room } from './interfaces/Room.ts';

// What's going on on a host in a demo: nothing's wrong, one of the things its checks find, a
// host server from before the health checks (old), or the app's way to it.
export type Condition = 'healthy' | 'disk' | 'refused' | 'not-installed' | 'no-api' | 'several' | 'offline' | 'old' | 'connecting';

// How a host is, in the one word its row says (see HealthStatus). It's connected, rather than
// healthy, when the app reaches it but it can't check itself yet.
export type HealthStatusName = 'healthy' | 'unhealthy' | 'connected' | 'connecting' | 'offline';

// How a host in a demo is (host), as its health checks would find it with condition on it: its
// status, and each check, in words that hold for what the app and the host server really try.
export class DemoHealth {
  private static readonly STATUSES: Record<Condition, HealthStatusName> = {
    healthy: 'healthy',
    disk: 'unhealthy',
    refused: 'unhealthy',
    'not-installed': 'unhealthy',
    'no-api': 'unhealthy',
    several: 'unhealthy',
    offline: 'offline',
    old: 'connected',
    connecting: 'connecting',
  };

  // How long what's wrong has been so, and the rest.
  private static readonly PROBLEM_FOR = '12m';
  private static readonly WELL_FOR = '3h';

  // What's said of a check that wasn't run.
  private static readonly NOT_CHECKED = 'Not checked';

  private readonly host: DemoHost;
  private readonly condition: Condition;

  constructor(host: DemoHost, condition: Condition) {
    this.host = host;
    this.condition = condition;
  }

  status() {
    return DemoHealth.STATUSES[this.condition];
  }

  // Whether its host server is from before the health checks.
  isOutdated() {
    return this.condition === 'old';
  }

  // Every check, always in this order. The local machine needs no connection, and only Linux
  // says how much memory is left.
  checks(): HealthCheck[] {
    const { kind, memory } = this.host;
    return [
      ...(kind === 'local' ? [] : [this.connection()]),
      this.hostServer(),
      this.claudeCode(),
      this.signIn(),
      this.claudeApi(),
      this.disk(),
      ...(memory ? [this.memory(memory)] : []),
      this.processes(),
    ];
  }

  failed() {
    return this.checks().filter((check) => check.state === 'failed');
  }

  passed() {
    return this.checks().filter((check) => check.state === 'found');
  }

  // Whether Reconnect puts right something that's wrong.
  reconnects() {
    return this.checks().some((check) => check.reconnects);
  }

  private connection(): HealthCheck {
    const { name, host } = this.host;
    const check = { name: 'Connection', group: 'Floqix' as const, failsWhen: "Floqix can't connect, or it goes silent" };
    if (this.condition === 'connecting') return { ...check, state: 'running', result: 'Connecting', since: '' };
    if (this.condition !== 'offline') return { ...check, state: 'found', result: 'Connected over SSH', since: DemoHealth.WELL_FOR };
    return {
      ...check,
      state: 'failed',
      result: `No answer from ${host?.address}`,
      since: DemoHealth.PROBLEM_FOR,
      problem: `Floqix can't reach ${name}`,
      help: 'Check that its machine is on and online. Floqix keeps trying. If its container is gone or its address has changed, Reconnect goes through the steps that added it again.',
      reconnects: true,
    };
  }

  private hostServer(): HealthCheck {
    const { kind, version } = this.host;
    const check = { name: 'Host server', group: 'Floqix' as const, failsWhen: "It doesn't answer" };
    if (this.isUnreached()) return { ...check, state: 'pending', result: DemoHealth.NOT_CHECKED, since: '' };
    return { ...check, state: 'found', result: kind === 'local' ? 'Runs as part of Floqix' : `Version ${version}, answering`, since: DemoHealth.WELL_FOR };
  }

  private claudeCode(): HealthCheck {
    const { name } = this.host;
    const check = { name: 'Claude Code', group: 'Claude' as const, failsWhen: "It isn't installed" };
    if (this.isUnreached()) return { ...check, state: 'pending', result: DemoHealth.NOT_CHECKED, since: '' };
    if (this.condition !== 'not-installed') return { ...check, state: 'found', result: 'Installed', since: DemoHealth.WELL_FOR };
    return {
      ...check,
      state: 'failed',
      result: 'Not installed',
      since: DemoHealth.PROBLEM_FOR,
      problem: `Claude Code isn't installed on ${name}`,
      saysResult: true,
      help: 'Reconnect installs it, and then signs Claude in.',
      reconnects: true,
    };
  }

  private signIn(): HealthCheck {
    const check = { name: 'Sign-in', group: 'Claude' as const, failsWhen: 'Claude is signed out, or Anthropic refuses it' };
    if (this.isUnreached() || this.condition === 'not-installed') return { ...check, state: 'pending', result: DemoHealth.NOT_CHECKED, since: '' };
    if (this.condition !== 'refused') return { ...check, state: 'found', result: 'Signed in as sam@example.com', since: DemoHealth.WELL_FOR };
    return {
      ...check,
      state: 'failed',
      result: 'Refused by Anthropic',
      since: DemoHealth.PROBLEM_FOR,
      problem: "Anthropic refused Claude's sign-in",
      saysResult: true,
      help: "Claude can't answer here until it's signed in again. Reconnect does that, in your browser.",
      reconnects: true,
    };
  }

  private claudeApi(): HealthCheck {
    const { name } = this.host;
    const check = { name: 'Claude API', group: 'Claude' as const, failsWhen: 'No connection within 10 seconds' };
    if (this.isUnreached() || this.isOutdated() || this.condition === 'not-installed') return { ...check, state: 'pending', result: DemoHealth.NOT_CHECKED, since: '' };
    if (this.condition !== 'no-api') return { ...check, state: 'found', result: 'api.anthropic.com accepts connections', since: DemoHealth.WELL_FOR };
    return {
      ...check,
      state: 'failed',
      result: 'No answer from api.anthropic.com',
      since: DemoHealth.PROBLEM_FOR,
      problem: `${name} can't connect to the Claude API`,
      help: 'Check its internet connection, and any firewall or proxy between it and api.anthropic.com.',
    };
  }

  private disk(): HealthCheck {
    const { name, disk } = this.host;
    const check = { name: 'Disk', group: 'Machine' as const, failsWhen: 'Under 1 GB is free, or writing a file fails' };
    if (this.isUnreached() || this.isOutdated()) return { ...check, state: 'pending', result: DemoHealth.NOT_CHECKED, since: '' };
    if (this.condition !== 'disk') return { ...check, state: 'found', result: `${DemoHealth.size(disk.free)} free of ${DemoHealth.size(disk.total)}`, room: disk, since: DemoHealth.WELL_FOR };
    const room = { free: 0.4, total: disk.total };
    return {
      ...check,
      state: 'failed',
      result: `${DemoHealth.size(room.free)} free of ${DemoHealth.size(room.total)}`,
      room,
      since: DemoHealth.PROBLEM_FOR,
      problem: 'The disk is almost full',
      help: `Claude needs at least 1 GB free in /home/claude. Free some space on that disk: ${name} checks again every minute.`,
    };
  }

  private memory(memory: Room): HealthCheck {
    const check = { name: 'Memory', group: 'Machine' as const, failsWhen: 'Under 256 MB is available' };
    if (this.isUnreached() || this.isOutdated()) return { ...check, state: 'pending', result: DemoHealth.NOT_CHECKED, since: '' };
    if (this.condition !== 'several') return { ...check, state: 'found', result: `${DemoHealth.size(memory.free)} available of ${DemoHealth.size(memory.total)}`, room: memory, since: DemoHealth.WELL_FOR };
    const room = { free: 0.18, total: memory.total };
    return {
      ...check,
      state: 'failed',
      result: `${DemoHealth.size(room.free)} available of ${DemoHealth.size(room.total)}`,
      room,
      since: DemoHealth.PROBLEM_FOR,
      problem: 'Memory is almost full',
      help: 'Claude needs at least 256 MB. Stop something that runs there, or give the container more memory.',
    };
  }

  private processes(): HealthCheck {
    const check = { name: 'Processes', group: 'Machine' as const, failsWhen: "One doesn't start, or exit within 20 seconds" };
    if (this.isUnreached() || this.isOutdated()) return { ...check, state: 'pending', result: DemoHealth.NOT_CHECKED, since: '' };
    if (this.condition !== 'several') return { ...check, state: 'found', result: 'New ones start and exit', since: DemoHealth.WELL_FOR };
    return {
      ...check,
      state: 'failed',
      result: "A new one didn't exit within 20 seconds",
      since: DemoHealth.PROBLEM_FOR,
      problem: 'New processes hang',
      help: 'Its machine may be overloaded, or one of its disks may not respond. If this goes on, restart the machine, which stops the sessions there.',
    };
  }

  // Whether the app has no way to the host now, so that nothing there can be checked.
  private isUnreached() {
    return this.condition === 'offline' || this.condition === 'connecting';
  }

  // A size given in GB, such as "38 GB", "400 MB" or "1.2 TB".
  private static size(gb: number) {
    if (gb < 1) return `${Math.round(gb * 1000)} MB`;
    return gb < 1000 ? `${gb} GB` : `${gb / 1000} TB`;
  }
}
