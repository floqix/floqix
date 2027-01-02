import type { ApiCheckResult, DiskCheckResult, HealthCheckResult, HostHealth, MemoryCheckResult } from '@/lib/bridge';

// How a demo's host is, as its own health checks would have found it: all of it made up.
export class SampleHealth {
  private static readonly GB = 1_024 ** 3;
  private static readonly API: ApiCheckResult = { check: 'api', hostname: 'api.anthropic.com' };
  private static readonly DISK: DiskCheckResult = { check: 'disk', folder: '/home/dev', free: 312 * SampleHealth.GB, total: 500 * SampleHealth.GB };
  private static readonly MEMORY: MemoryCheckResult = { check: 'memory', available: 21 * SampleHealth.GB, total: 32 * SampleHealth.GB };
  private static readonly LOW_MEMORY: MemoryCheckResult = {
    check: 'memory',
    available: 0.14 * SampleHealth.GB,
    total: 8 * SampleHealth.GB,
    problem: 'low-memory',
    why: 'under 256 MB of memory is left',
  };

  // Every check passed, as they last ran at a time (checkedAt, a Date.now() time). The local machine
  // has no memory check (local).
  static passing(checkedAt: number, local = false): HostHealth {
    return SampleHealth.found(checkedAt, 'healthy', [], local ? [] : [SampleHealth.MEMORY]);
  }

  // Every check passed but the one of its memory.
  static lowOnMemory(checkedAt: number): HostHealth {
    return SampleHealth.found(checkedAt, 'unhealthy', ['memory'], [SampleHealth.LOW_MEMORY]);
  }

  // Every check passed, of a host server that says only which of them fail.
  static passingUnsaid(checkedAt: number): HostHealth {
    return { status: 'healthy', failed: [], checkedAt, checking: false, signInRefused: false };
  }

  // The app can't reach it, for a reason (why) in the words of what ran into it.
  static offline(why: string): HostHealth {
    return { status: 'offline', failed: [], checking: false, signInRefused: false, whyOffline: why };
  }

  private static found(checkedAt: number, status: string, failed: string[], memory: HealthCheckResult[]): HostHealth {
    const results = [{ check: 'claude-code' }, { check: 'sign-in' }, SampleHealth.API, SampleHealth.DISK, ...memory, { check: 'process' }];
    return { status, failed, results, checkedAt, checking: false, signInRefused: false };
  }
}
