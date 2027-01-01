import type { DemoFolder } from '../interfaces/DemoFolder';
import { DemoMachine } from './demoMachine';

// A remote host, as the demos make it up: a server with Linux (see DemoMachine).
export class RemoteDemoMachine extends DemoMachine {
  readonly address = 'build-server';
  readonly name = 'build-server';
  readonly isLocal = false;
  readonly example = '/srv/projects';
  readonly folders: readonly DemoFolder[] = [
    { path: '/srv/projects', about: 'All your projects' },
    { path: '/srv/projects/shop', about: 'One project, a Git repository' },
    { path: '/srv/datasets', about: 'Files that Claude only needs to read' },
    { path: '/srv/shared', about: "Another user's files", isAnotherUsers: true },
    { path: '/home/you', about: 'Your whole home folder', isHome: true },
  ];

  readonly absoluteAdvice = 'Give the absolute path to the folder, starting with /.';

  protected isAbsolute(path: string) {
    return path.startsWith('/');
  }

  protected isDisk(path: string) {
    return /^\/+$/.test(path);
  }

  protected comparable(path: string) {
    return path.replace(/\/+$/, '');
  }
}
