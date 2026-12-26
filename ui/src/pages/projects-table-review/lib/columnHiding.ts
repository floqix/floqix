// The widths of a table, in px, below which one of its columns is hidden.
export type HidingWidth = 636 | 540 | 360;

// How a table that gets narrow leaves out a column: its <col> takes no width below one of these
// widths, and its header and its cells take the class for the same one, which keeps what they
// hold from the eye, the keyboard and screen readers alike. The first two are where a project's
// name would otherwise have less than 8rem, and go on two lines. The narrowest a page's table gets
// in the app is 380px, in the narrowest window, so what's hidden below 360 always shows there.
export class ColumnHiding {
  static readonly CLASSES: Record<HidingWidth, string> = {
    636: '@max-[39.75rem]:invisible',
    540: '@max-[33.75rem]:invisible',
    360: '@max-[22.5rem]:invisible',
  };
}
