import type { SetupCommand } from './SetupCommand.ts';

// One numbered step of Add a container or Add a host, as the demos of the setup steps review
// show it: its title, the steps it runs (commands), and what it holds besides: the command
// you run on the host (hostCommand), or the buttons that sign Claude in (signIn).
export interface SetupPhase {
  title: string;
  commands: SetupCommand[];
  hostCommand?: string;
  signIn?: boolean;
}
