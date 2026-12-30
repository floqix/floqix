import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';

// The options of a field's list, by the ID that the text box names the active one by.
export class PickOptions {
  // The ID of the option for item in the list whose ID is listId.
  static idOf(listId: string, item: DemoCustomization) {
    return `${listId}-${item.id.replace(/\W+/g, '-')}`;
  }
}
