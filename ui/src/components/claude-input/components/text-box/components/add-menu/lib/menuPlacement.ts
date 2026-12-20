import type { Placement } from './Placement';

// Where the add menu's panel goes (see Placement): on the text box the + is in, 6px above
// its top edge, as wide as it and lined up with its left edge, measured as the menu
// opens.
export class MenuPlacement {
  // How far the panel's bottom edge is above the text box's top edge, in px.
  private static readonly GAP = 6;

  // Where the panel goes for the + (trigger), or undefined when it isn't in a text box.
  static onTextBox(trigger: HTMLElement | null): Placement | undefined {
    const form = trigger?.closest('form');
    if (!trigger || !form) return undefined;
    const button = trigger.getBoundingClientRect();
    const box = form.getBoundingClientRect();
    return { lift: button.top - box.top + MenuPlacement.GAP, shift: box.left - button.left, width: box.width };
  }
}
