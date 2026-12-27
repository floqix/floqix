import { CheckGroup } from './checkGroup.ts';

// The checks of what the app needs.
export class FloqixGroup extends CheckGroup {
  static readonly GROUP = new FloqixGroup();

  name() {
    return 'Floqix';
  }
}
