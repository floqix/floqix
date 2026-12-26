import { createRef, useRef } from 'react';

// Where the keyboard's focus goes as an artifact's own view, such as a commit's, opens
// and closes in the chat's side panel, in the list's place: to the view's back arrow as
// it opens, so the keyboard carries on in the view, and back to what opened it, such as
// the commit's line, as it closes, so it carries on in the list where it left it. One for
// each list, made by useArtifactViewFocus.
export class ArtifactViewFocus {
  // The view's back arrow.
  readonly backArrow = createRef<HTMLButtonElement>();
  // What opens each artifact's view, and what keeps it, by the artifact's key (see
  // ChatArtifacts.keyOf).
  private readonly openers = new Map<string, HTMLButtonElement>();
  private readonly openerRefs = new Map<string, (opener: HTMLButtonElement | null) => void>();

  // The focus of the list that calls it, made once for it.
  static useArtifactViewFocus() {
    const made = useRef<ArtifactViewFocus | null>(null);
    made.current ??= new ArtifactViewFocus();
    return made.current;
  }

  // What keeps the button that opens the view of the artifact known by key, such as a
  // commit's line, to give it the focus back (see toOpener): the same each time for the
  // same artifact, so React doesn't hand it the button afresh at each draw.
  openerRef(key: string) {
    let ref = this.openerRefs.get(key);
    if (!ref) {
      ref = (opener) => {
        if (opener) this.openers.set(key, opener);
        else this.openers.delete(key);
      };
      this.openerRefs.set(key, ref);
    }
    return ref;
  }

  // Gives the focus to the view's back arrow, once the view is drawn.
  toBackArrow() {
    requestAnimationFrame(() => this.backArrow.current?.focus());
  }

  // Gives the focus back to what opened the view of the artifact known by key, once the
  // list shows again.
  toOpener(key: string) {
    requestAnimationFrame(() => this.openers.get(key)?.focus());
  }
}
