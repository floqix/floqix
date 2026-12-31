import { useLayoutEffect, type createRef } from 'react';

// Where the focus goes as a page that opened in the Skills page's list's place closes: back to what
// had it in the list, such as the row that opened the page, or, where that has gone, as a skill's
// row does once you've removed the skill, to the tab that's open.
export class ListFocus {
  // Gives the focus back to list, the element that holds the page's tabs and what they list, each
  // time a page in its place (open) has closed.
  static useListFocus(list: ReturnType<typeof createRef<HTMLElement>>, open: boolean) {
    useLayoutEffect(() => {
      if (!open) return;
      const opener = document.activeElement;
      return () => {
        // Once the list shows again.
        requestAnimationFrame(() => {
          const openTab = list.current?.querySelector('[role="tab"][data-state="active"]');
          const back = [opener, openTab].find((element) => element?.isConnected && element !== document.body);
          if (back instanceof HTMLElement) back.focus({ preventScroll: true });
        });
      };
    }, [open]);
  }
}
