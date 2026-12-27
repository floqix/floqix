// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a mock of a claude on a host that crashes as it starts, which MockHostServer runs
// where every claude does (see crashing in MockHost). It says nothing first, as the system ends
// it at once.
import { MockHostClaude } from './mockHostClaude.main.ts';

export class MockCrashingClaude extends MockHostClaude {
  start() {
    this.tell({ type: 'exit', code: null, signal: 'SIGILL' });
  }

  // It has crashed by the time the app writes to it.
  write() {}
}
