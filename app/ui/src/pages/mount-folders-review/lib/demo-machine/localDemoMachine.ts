import { HostLine } from '@/lib/hostLine';
import type { DemoFolder } from '../interfaces/DemoFolder';
import { DemoMachine } from './demoMachine';

// Your local machine, as the demos make it up: a PC with Windows (see DemoMachine).
export class LocalDemoMachine extends DemoMachine {
  readonly address = HostLine.LOCAL_MACHINE;
  readonly name = 'your local machine';
  readonly isLocal = true;
  readonly example = 'C:\\Users\\you\\code';
  readonly folders: readonly DemoFolder[] = [
    { path: 'C:\\Users\\you\\code', about: 'All your projects' },
    { path: 'C:\\Users\\you\\code\\shop', about: 'One project, a Git repository' },
    { path: 'D:\\datasets', about: 'Files that Claude only needs to read' },
    { path: 'C:\\Users\\you', about: 'Your whole home folder', isHome: true },
  ];

  readonly absoluteAdvice = 'Give the absolute path to the folder, starting from its drive.';

  protected isAbsolute(path: string) {
    return /^[a-z]:[\\/]/i.test(path);
  }

  protected isDisk(path: string) {
    return /^[a-z]:[\\/]+$/i.test(path);
  }

  // Windows takes either slash, and either case.
  protected comparable(path: string) {
    return path.replaceAll('/', '\\').replace(/\\+$/, '').toLowerCase();
  }
}
