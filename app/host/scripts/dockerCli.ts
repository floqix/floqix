// The docker command, as the checks (check.ts, in container/ and in ssh-host/) run it.
import { spawnSync } from 'node:child_process';

export class DockerCli {
  // Runs docker with args, and gives what it printed, both to stdout and to stderr.
  // It fails with what docker said when docker fails, unless it may (mayFail).
  static run(args: string[], { mayFail = false } = {}) {
    const result = spawnSync('docker', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    if (result.error) throw new Error(`Couldn't run docker: ${result.error.message}`);
    const printed = `${result.stdout}${result.stderr}`;
    if (result.status !== 0 && !mayFail) throw new Error(`docker ${args.join(' ')} failed:\n${printed.trim()}`);
    return printed;
  }
}
