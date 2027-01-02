import { useLayoutEffect, useState, type createRef } from 'react';

// Keeps the focus in a view that has it, for the view's keys to go on working. A button that you
// press until it has nowhere left to go, such as Next at the last image, is drawn anew as disabled,
// which drops the focus to the page. The view itself takes it then.
export class ViewFocus {
  private inView = false;

  static useViewFocus(viewRef: ReturnType<typeof createRef<HTMLElement>>) {
    const [focus] = useState(() => new ViewFocus());

    useLayoutEffect(() => {
      if (focus.inView && document.activeElement === document.body) viewRef.current?.focus({ preventScroll: true });
    });

    return focus;
  }

  // As the focus comes to the view, or to something in it, and as it goes.
  readonly enter = () => {
    this.inView = true;
  };

  readonly leave = () => {
    this.inView = false;
  };
}
