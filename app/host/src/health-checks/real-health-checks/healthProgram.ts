// The program that MachineChecks runs, over and over, to check the machine: it checks what the
// options it's given as JSON say, prints the problems it found as JSON, and ends. It's an entry
// point: Node runs this file, and nothing imports it, so its class isn't exported. It loads
// next to nothing, so that it's quick on a busy machine too.
import { DiskCheck } from './diskCheck.ts';
import type { HealthProgramOptions } from './HealthProgramOptions.ts';
import { MemoryCheck } from './memoryCheck.ts';

class HealthProgram {
  private readonly options: HealthProgramOptions;

  constructor(options: HealthProgramOptions) {
    this.options = options;
  }

  async run() {
    const { folders, writable, memory } = this.options;
    const checks = [new DiskCheck(folders, writable), ...(memory ? [new MemoryCheck()] : [])];
    const found = await Promise.all(checks.map((check) => check.problems()));
    console.log(JSON.stringify(found.flat()));
  }
}

// MachineChecks, the only one that runs it, gives it these.
await new HealthProgram(JSON.parse(process.argv[2]) as HealthProgramOptions).run();
