import { useLayoutEffect, useState, type RefObject } from 'react';
import type { Placement } from './Placement';

// Where the add menu's panel goes (see Placement): on the text box the + is in, 6px above
// its top edge, as wide as it and lined up with its left edge.
export class MenuPlacement {
  // How far the panel's bottom edge is above the text box's top edge, in px.
  private static readonly GAP = 6;

  // Where the panel goes for the + (trigger), measured as the menu opens (open), before the
  // window paints, and again as the text box changes size under it, as it does with the
  // window. It's undefined until the menu has opened.
  static useMenuPlacement(trigger: RefObject<HTMLElement | null>, open: boolean): Placement | undefined {
    const [placement, setPlacement] = useState<Placement>();

    useLayoutEffect(() => {
      const button = trigger.current;
      const box = button?.closest('form');
      if (!open || !button || !box) return;
      const measure = () => setPlacement(MenuPlacement.onTextBox(button, box));
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(box);
      return () => observer.disconnect();
    }, [open]);

    return placement;
  }

  // Where the panel goes for the + (trigger) in the text box (textBox), as they are now.
  private static onTextBox(trigger: HTMLElement, textBox: HTMLElement): Placement {
    const button = trigger.getBoundingClientRect();
    const box = textBox.getBoundingClientRect();
    return { lift: button.top - box.top + MenuPlacement.GAP, shift: box.left - button.left, width: box.width };
  }
}
