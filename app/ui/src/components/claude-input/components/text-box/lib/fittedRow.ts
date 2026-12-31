import { useLayoutEffect, type createRef } from 'react';

// The row under the text box's text (see TextBox), fitted into the width it has, however
// narrow the box and whatever is in the row. It wraps, so nothing in it is ever drawn over
// something else; before it does, it leaves out what can best go, a step at a time (STEPS),
// and brings each back as soon as there's room for it. It says what it leaves out in
// data-without, which what's in it follows, as with in-data-[without~=arrows]:hidden.
export class FittedRow {
  // What the row leaves out at each step: nothing; the pickers' arrows; with them, the words
  // after the counts in the pills; the permission mode's name too, which its icon tells; and
  // the effort level's name as well.
  private static readonly STEPS = ['', 'arrows', 'arrows words', 'arrows words mode', 'arrows words mode effort'];

  // Keeps the row (row) fitted, before the window paints: as the text box changes width, as
  // what's in the row changes, such as when a pill comes, and once the app's fonts have
  // loaded. It takes the width from the box's text (text), which is as wide as the row, as
  // the row itself grows taller when it wraps, and a ResizeObserver reports an error when
  // what it calls resizes the element it observes.
  static useFittedRow(row: ReturnType<typeof createRef<HTMLElement>>, text: ReturnType<typeof createRef<HTMLElement>>) {
    useLayoutEffect(() => {
      const fitted = row.current;
      if (!fitted || !text.current) return;
      const fit = () => FittedRow.fit(fitted);
      const width = new ResizeObserver(fit);
      const contents = new MutationObserver(fit);
      width.observe(text.current);
      contents.observe(fitted, { subtree: true, childList: true, characterData: true, attributeFilter: ['hidden'] });
      document.fonts.addEventListener('loadingdone', fit);
      return () => {
        width.disconnect();
        contents.disconnect();
        document.fonts.removeEventListener('loadingdone', fit);
      };
    }, []);
  }

  // Leaves as little out of row as keeps it as low as leaving all of it out would: on one
  // line, unless the box is very narrow.
  private static fit(row: HTMLElement) {
    const lowest = FittedRow.heightWithout(row, FittedRow.STEPS[FittedRow.STEPS.length - 1]);
    for (const step of FittedRow.STEPS) {
      if (FittedRow.heightWithout(row, step) === lowest) return;
    }
  }

  // How tall row is once it leaves out what step says, as it does from now on.
  private static heightWithout(row: HTMLElement, step: string) {
    row.dataset.without = step;
    return row.offsetHeight;
  }
}
