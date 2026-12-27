// What a test points at on the page, as a user finds it: name, its text, or its accessible
// name (its aria-label, title or placeholder), the whole of it, or pattern, a pattern it has
// in it; selector, a CSS selector it matches, such as 'button' or '[role="menuitem"]';
// within, what it's inside; and nth, which of those that match it is, from 0, or from the
// end when it's negative, the first when it's left out. Of the elements on the page that
// have it, it's the innermost: a button's label rather than the button, which a click still
// reaches.
export interface Target {
  name?: string;
  pattern?: RegExp;
  selector?: string;
  within?: Target;
  nth?: number;
}
