// Gives the host server the health checks of its host, as HealthChecks, so that nothing else knows
// which they are: those that try each thing here. A test that runs a server itself gives that a
// mock, and one of the whole program runs these.
import type { HealthChecks } from './healthChecks.ts';
import { RealHealthChecks } from './real-health-checks/realHealthChecks.ts';

export class HealthChecksProvider {
  // The checks of a host of kind, one of Protocol.HOST_KINDS, whose server keeps its records in
  // dataDir. On the local machine, they leave out the memory, which only Linux says enough of (see
  // MemoryCheck), and the records, as those are in the temporary folder, which they check anyway.
  static get(kind: string, dataDir: string): HealthChecks {
    return new RealHealthChecks(kind === 'local-machine' ? { memory: false } : { memory: true, dataDir });
  }
}
