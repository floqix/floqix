// The health checks of the machine: its disks, and its memory. They run in a program of their
// own (healthProgram.ts), so that what hangs there, as a disk can, never hangs the server, and
// so that each time also shows that a program can start on this machine and end.
import { spawn } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import type { HealthProblem } from '../../interfaces/HealthProblem.ts';
import { ServerEnvironment } from '../../serverEnvironment.ts';
import { HealthCheck } from './healthCheck.ts';
import type { HealthProgramOptions } from './HealthProgramOptions.ts';
import { ProgramOutput } from './programOutput.ts';

export class MachineChecks {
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
  constructor(dataDir: string | undefined, memory: boolean, limitMs = MachineChecks.LIMIT_MS) {
    const servers = dataDir === undefined ? [] : [dataDir];
    const claudes = [os.homedir(), ...(process.env.CLAUDE_CONFIG_DIR ? [process.env.CLAUDE_CONFIG_DIR] : [])];
    this.options = { folders: [...servers, ...claudes], writable: [...servers, os.tmpdir()], memory };
    this.limitMs = limitMs;
  }

  // The problems the program found, or that it couldn't run.
  async problems(): Promise<HealthProblem[]> {
    try {
      return await this.run();
    } catch (error) {
      return [HealthCheck.problemOf('process', error)];
    }
  }

  // Runs the program, and resolves with the problems it found. Rejects with why when it can't
  // start, doesn't end in time, or ends some other way than it should.
  private async run(): Promise<HealthProblem[]> {
    if (this.running) throw new Error("the last checks' program still hasn't ended");
    const program = spawn(process.execPath, [MachineChecks.PROGRAM, JSON.stringify(this.options)], {
      env: ServerEnvironment.forPrograms(),
      stdio: ['ignore', 'pipe', 'ignore'],
      windowsHide: true,
    });
    program.once('spawn', () => (this.running = true));
    program.once('close', () => (this.running = false));
    const late = Promise.withResolvers<never>();
    const timer = setTimeout(() => {
      late.reject(new Error(`a program didn't end within ${this.limitMs / 1000} s`));
      program.kill('SIGKILL');
    }, this.limitMs);
    try {
      const { text, code, signal } = await Promise.race([ProgramOutput.of(program), late.promise]);
      if (code !== 0) throw new Error(`a program ended with ${signal ?? `code ${code}`}`);
      // What healthProgram.ts prints.
      return JSON.parse(text) as HealthProblem[];
    } finally {
      clearTimeout(timer);
    }
  }
}
