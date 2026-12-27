import { CommandSystem } from './commandSystem.ts';

// Linux, where the command installs Docker first if it isn't there (see CommandSystem).
export class LinuxSystem extends CommandSystem {
  readonly text = 'linux';
  readonly label = 'Linux';

  // Docker needs sudo, as a user isn't in the docker group, which would make it root.
  command(setUp: string, code: string) {
    return `command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh; echo ${code} | sudo ${setUp}`;
  }
}
