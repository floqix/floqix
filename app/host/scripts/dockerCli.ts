// The docker command, as the checks (check.ts, in container/ and in ssh-host/) run it.
import { spawnSync } from 'node:child_process';

export class DockerCli {
  // Runs docker with args, giving it input, if any, and gives what it printed, both to stdout
  // and to stderr. It fails with what docker said when docker fails, unless it may (mayFail).
  static run(args: string[], { mayFail = false, input }: { mayFail?: boolean; input?: string | Buffer } = {}) {
    const result = spawnSync('docker', args, { encoding: 'utf8', input, maxBuffer: 256 * 1024 * 1024 });
    if (result.error) throw new Error(`Couldn't run docker: ${result.error.message}`);
    const printed = `${result.stdout}${result.stderr}`;
    if (result.status !== 0 && !mayFail) throw new Error(`docker ${args.join(' ')} failed:\n${printed.trim()}`);
    return printed;
  }

  // Writes content to file in container, as the user that commands run as there.
  static writeFile(container: string, file: string, content: string | Buffer) {
    DockerCli.run(['exec', '-i', container, 'sh', '-c', 'mkdir -p "$(dirname "$1")" && cat >"$1"', 'sh', file], { input: content });
  }
}
