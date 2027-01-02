// The app's command that sets a host up (see
// src/command-handlers/setup/setupCommandHandler.ts), as the image's check (check.ts, beside
// this file's folder) runs it.
import { spawnSync } from 'node:child_process';
import type { SetupCommandOptions } from './SetupCommandOptions.ts';

export class SetupCommand {
  // Runs host-server setup from image as the app's command does, as root with Docker's
  // socket, for the app whose public key is key, creating or keeping container, as options say.
  // Gives how it ended and what it printed.
  static run(image: string, key: string, container: string, { port = '0', code, mount }: SetupCommandOptions = {}) {
    const ran = spawnSync(
      'docker',
      [
        'run',
        ...(code ? ['-i'] : []),
        '--rm',
        '-u',
        'root',
        '-v',
        '/var/run/docker.sock:/var/run/docker.sock',
        '-e',
        'FLOQIX_NAME=check-host',
        '-e',
        `FLOQIX_CONTAINER=${container}`,
        '-e',
        `FLOQIX_PORT=${port}`,
        image,
        'setup',
        key,
        ...(mount === undefined ? [] : ['--mount', mount]),
      ],
      { encoding: 'utf8', input: code ? `${code}\n` : undefined },
    );
    if (ran.error) throw new Error(`Couldn't run docker: ${ran.error.message}`);
    return { status: ran.status, printed: `${ran.stdout}${ran.stderr}` };
  }
}
