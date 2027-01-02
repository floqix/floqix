import { AppImageSystem } from './appImageSystem';
import { DebSystem } from './debSystem';
import type { DemoSystem } from './demoSystem';
import { MacSystem } from './macSystem';
import { WindowsSystem } from './windowsSystem';

// Every DemoSystem, in the order they're offered over a demo. Each demo starts with WINDOWS, where the
// update takes longest.
export class DemoSystems {
  static readonly WINDOWS: DemoSystem = new WindowsSystem();
  static readonly ALL: DemoSystem[] = [DemoSystems.WINDOWS, new MacSystem(), new DebSystem(), new AppImageSystem()];
}
