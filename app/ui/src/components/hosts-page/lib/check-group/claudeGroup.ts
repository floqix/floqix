import { CheckGroup } from './checkGroup.ts';

// The checks of what Claude needs.
export class ClaudeGroup extends CheckGroup {
  static readonly GROUP = new ClaudeGroup();

  name() {
    return 'Claude';
  }
}
