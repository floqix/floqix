import { CheckGroup } from './checkGroup.ts';

// The checks of what everything that runs on the machine needs.
export class MachineGroup extends CheckGroup {
  static readonly GROUP = new MachineGroup();

  name() {
    return 'Machine';
  }
}
