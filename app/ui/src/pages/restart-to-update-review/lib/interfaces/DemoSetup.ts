import type { DemoScenario } from '../demo-scenario/demoScenario.ts';
import type { DemoSystem } from '../demo-system/demoSystem.ts';

// What you've picked over a demo: the operating system, what comes of the update, and whether the
// installer shows its own window, where it has one.
export interface DemoSetup {
  system: DemoSystem;
  scenario: DemoScenario;
  installerWindow: boolean;
}
