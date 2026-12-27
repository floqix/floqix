import { CommandSystem } from './commandSystem.ts';

// macOS and Windows, which take one command between them, with Docker Desktop running (see
// CommandSystem).
export class DesktopSystem extends CommandSystem {
  readonly text = 'desktop';
  readonly label = 'macOS or Windows';

  command(setUp: string, code: string) {
    return `echo ${code} | ${setUp}`;
  }
}
