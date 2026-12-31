// Says how the mock host is, as the health checks of a host server would find it, with figures
// made up for its disk and its memory: nothing is wrong there but that Claude can't work until
// Claude Code is installed and Claude is signed in, or where claude crashes, or while the host
// has no internet access, and what the mock host has wrong with it (see MockHost). The checks
// run as the app first asks on a connection, and each time it asks for them to run now.
import type { Requests } from '../../../../../../../host/src/protocol/interfaces/Requests.ts';
import type { ApiCheckResult } from '../../../../../../../host/src/protocol/interfaces/ApiCheckResult.ts';
import type { DiskCheckResult } from '../../../../../../../host/src/protocol/interfaces/DiskCheckResult.ts';
import type { HealthCheckResult } from '../../../../../../../host/src/protocol/interfaces/HealthCheckResult.ts';
import type { MemoryCheckResult } from '../../../../../../../host/src/protocol/interfaces/MemoryCheckResult.ts';
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class HealthMockRequestHandler extends MockRequestHandler {
  private static readonly MB = 1024 ** 2;
  private static readonly GB = 1024 ** 3;

  // The folder whose disk is checked, and the server that Claude connects to.
  private static readonly FOLDER = '/home/claude';
  private static readonly API = 'api.anthropic.com';

  private readonly host: MockHost;
  // What the checks found when they last ran, and when that was, as a Date.now() time.
  private found?: { results: HealthCheckResult[]; at: number };

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'health' && !this.host.old && this.host.healthReport !== 'none';
  }

  handle({ params }: MockRequestInput) {
    if (params.now || !this.found) this.found = { results: [...this.machine(), ...this.claude()], at: Date.now() };
    const { results, at } = this.found;
    const failed = results.filter(({ problem }) => problem !== undefined).map(({ check }) => HealthMockRequestHandler.nameOf(check));
    const said = this.host.healthReport === 'only-failed' ? {} : { results };
    const result: Requests['health']['result'] = { report: { failed, secondsAgo: Math.round((Date.now() - at) / 1000), ...said } };
    return new MockRequestOutput({ result });
  }

  // What the checks of the machine find. While new processes hang there, the program that checks
  // its disk and its memory does too.
  private machine(): HealthCheckResult[] {
    if (this.host.problem === 'not-exiting') return [{ check: 'process', problem: 'not-exiting', why: "a program didn't exit within 20 s" }];
    return [{ check: 'process' }, this.disk(), ...(this.host.local ? [] : [this.memory()])];
  }

  private disk(): DiskCheckResult {
    const { FOLDER: folder, MB, GB } = HealthMockRequestHandler;
    const disk = { check: 'disk', folder, total: 64 * GB } as const;
    if (this.host.problem !== 'low-space') return { ...disk, free: 38 * GB };
    return { ...disk, free: 400 * MB, problem: 'low-space', why: `under 1024 MB is free in ${folder}` };
  }

  private memory(): MemoryCheckResult {
    const { MB, GB } = HealthMockRequestHandler;
    const memory = { check: 'memory', total: 16 * GB } as const;
    if (this.host.problem !== 'low-memory') return { ...memory, available: 9.4 * GB };
    return { ...memory, available: 180 * MB, problem: 'low-memory', why: 'under 256 MB of memory is left' };
  }

  // What the checks of Claude find, up to the first that fails, as the next one needs it.
  private claude(): HealthCheckResult[] {
    const { API: hostname } = HealthMockRequestHandler;
    if (this.host.problem === 'not-exiting') return [{ check: 'claude-code', problem: 'not-working', why: "claude didn't say within 60 s whether it's signed in" }];
    if (this.host.install) return [{ check: 'claude-code', problem: 'not-installed', why: "Claude Code isn't installed" }];
    if (this.host.crashing) return [{ check: 'claude-code', problem: 'not-working', why: 'claude was terminated by SIGILL' }];
    if (!this.host.account.isSignedIn()) return [{ check: 'claude-code' }, { check: 'sign-in', problem: 'signed-out', why: "claude isn't signed in" }];
    const api: ApiCheckResult = { check: 'api', hostname };
    if (this.host.noInternet) return [{ check: 'claude-code' }, { check: 'sign-in' }, { ...api, problem: 'no-connection', why: `couldn't connect to ${hostname}: ENOTFOUND` }];
    return [{ check: 'claude-code' }, { check: 'sign-in' }, api];
  }

  // What the host server calls a check among those that fail, where Claude's are one.
  private static nameOf(check: string) {
    return check === 'process' || check === 'disk' || check === 'memory' ? check : 'claude';
  }
}
