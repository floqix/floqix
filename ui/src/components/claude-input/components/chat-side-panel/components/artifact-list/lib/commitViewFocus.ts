import { createRef, useRef } from 'react';

// Where the keyboard's focus goes as a commit's own view opens and closes in the chat's
// side panel: to the view's back arrow as it opens, so the keyboard carries on in the
// view, and back to the commit's line as it closes, so it carries on in the list where it
// left it. One for each list, made by useCommitViewFocus.
export class CommitViewFocus {
  // The view's back arrow.
  readonly backArrow = createRef<HTMLButtonElement>();
  // Each commit's line, and what keeps it, by the commit's key (see ChatArtifacts.keyOf).
  private readonly lines = new Map<string, HTMLButtonElement>();
  private readonly lineRefs = new Map<string, (line: HTMLButtonElement | null) => void>();

  // The focus of the list that calls it, made once for it.
  static useCommitViewFocus() {
    const made = useRef<CommitViewFocus | null>(null);
    made.current ??= new CommitViewFocus();
    return made.current;
  }

  // What keeps the line of the commit known by key, to give it the focus back (see toLine):
  // the same each time for the same commit, so React doesn't hand it the line afresh at
  // each draw.
  lineRef(key: string) {
    let ref = this.lineRefs.get(key);
    if (!ref) {
      ref = (line) => {
        if (line) this.lines.set(key, line);
        else this.lines.delete(key);
      };
      this.lineRefs.set(key, ref);
    }
    return ref;
  }

  // Gives the focus to the view's back arrow, once the view is drawn.
  toBackArrow() {
    requestAnimationFrame(() => this.backArrow.current?.focus());
  }

  // Gives the focus back to the line of the commit known by key, once the list shows again.
  toLine(key: string) {
    requestAnimationFrame(() => this.lines.get(key)?.focus());
  }
}
