// The health checks of the machine: its disks, and its memory. They run in a program of their
// own (healthProgram.ts), so that what hangs there, as a disk can, never hangs the server, and
// so that each time also shows that a program can start on this machine and exit.
import { spawn } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import type { HealthCheckResult } from '../../../protocol/interfaces/HealthCheckResult.ts';
import { ServerEnvironment } from '../../../server-environment/serverEnvironment.ts';
import { HealthCheck } from './healthCheck.ts';
import type { HealthProgramOptions } from './HealthProgramOptions.ts';
import { ProgramOutput } from './programOutput.ts';

// The program doesn't exit.
class NotExitingError extends Error {}

export class MachineChecks extends HealthCheck {
  private static readonly PROGRAM = fileURLToPath(new URL('./healthProgram.ts', import.meta.url));

  // How long the program has, in ms. It takes a fraction of a second, and a few on a machine
  // that's very busy.
  private static readonly LIMIT_MS = 20_000;

  private readonly options: HealthProgramOptions;
  private readonly limitMs: number;
  // Whether a program from before still runs, as one waiting for a disk that hangs does even
  // once it's killed. No other is started meanwhile, so they never pile up.
  private running = false;

  // Checks the disks of the folders where claude and the server keep their files, dataDir being
  // the server's, and with memory, the memory too. The temporary folder only has to take a file,
  // as many systems keep it in memory, where it's never big, and with no dataDir, the server
  // keeps its files there.
  constructor(memory: boolean, dataDir?: string, limitMs = MachineChecks.LIMIT_MS) {
    super();
    const servers = dataDir === undefined ? [] : [dataDir];
    const claudes = [os.homedir(), ...(process.env.CLAUDE_CONFIG_DIR ? [process.env.CLAUDE_CONFIG_DIR] : [])];
    this.options = { folders: [...servers, ...claudes], writable: [...servers, os.tmpdir()], memory };
    this.limitMs = limitMs;
  }

  // Finds that a program can run, and what the program found, or else only why it couldn't run.
  async run(): Promise<HealthCheckResult[]> {
    try {
      return [{ check: 'process' }, ...(await this.runProgram())];
    } catch (error) {
      return [{ check: 'process', problem: error instanceof NotExitingError ? 'not-exiting' : 'not-working', why: HealthCheck.whyOf(error) }];
    }
  }

  // Runs the program, and resolves with what it found. Rejects with why when it can't start,
  // doesn't exit in time, or exits some other way than it should.
  private async runProgram(): Promise<HealthCheckResult[]> {
    if (this.running) throw new NotExitingError("the last checks' program still hasn't exited");
    const program = spawn(process.execPath, [MachineChecks.PROGRAM, JSON.stringify(this.options)], {
      env: ServerEnvironment.forPrograms(),
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    });
    program.once('spawn', () => (this.running = true));
    program.once('close', () => (this.running = false));
    const late = Promise.withResolvers<never>();
    const timer = setTimeout(() => {
      late.reject(new NotExitingError(`a program didn't exit within ${this.limitMs / 1000} s`));
      program.kill('SIGKILL');
    }, this.limitMs);
    try {
      const output = await Promise.race([ProgramOutput.of(program), late.promise]);
      if (output.code !== 0) throw new Error(`a program ${output.ending()}`);
      // What healthProgram.ts prints.
      return JSON.parse(output.text) as HealthCheckResult[];
    } finally {
      clearTimeout(timer);
    }
  }
}
