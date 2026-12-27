import { useEffect, useRef } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';

// Whether one of the sidebar's sections, Sessions or Projects, shows its list under its
// heading or has folded it away (see SectionHeading). Folding it or bringing it back from
// the heading is remembered between runs, in the page's localStorage. It also opens by
// itself to show something new in it, which isn't remembered: one of its rows selected
// while it's folded, such as a new session, or something added to it, such as a project.
//
// One SectionFold folds one section, made by useSectionFold for the section that calls it.
export class SectionFold {
  // The sections, by where each one's fold is kept: "false" once it's folded.
  static readonly SESSIONS = 'sidebar-sessions-open';
  static readonly PROJECTS = 'sidebar-projects-open';

  // Where the section's fold is kept (SESSIONS or PROJECTS).
  private readonly key: string;
  // Whether the section shows its list, and what has the section drawn again when that
  // changes.
  private open: boolean;
  private readonly changes = new ChangeNotifier();
  // The row selected when it last looked, so that only a new selection opens it.
  private shownSelection?: number;

  private constructor(key: string, selectedId?: number) {
    this.key = key;
    this.open = SectionFold.wasOpen(key);
    this.shownSelection = selectedId;
  }

  // The fold of the section whose fold is kept under key, for the section that calls it, made once for it, folded or not
  // as it was left when the app last closed, which draws the section again each time it
  // folds or opens. It opens when one of its rows, its sessions (rows, by their IDs),
  // is selected (selectedId) while it's folded.
  static useSectionFold(key: string, rows: { id: number }[], selectedId?: number) {
    const made = useRef<SectionFold>(null);
    made.current ??= new SectionFold(key, selectedId);
    const fold = made.current;
    ChangeNotifier.useChanges(fold.changes);

    useEffect(() => fold.showSelected(rows, selectedId), [selectedId, rows]);

    return fold;
  }

  // Whether the section shows its list.
  isOpen() {
    return this.open;
  }

  // Folds the section's list away, or brings it back, from its heading, which is
  // remembered between runs.
  toggle() {
    this.change(!this.open);
    localStorage.setItem(this.key, String(this.open));
  }

  // Opens the section to show something new in it, without remembering it.
  show() {
    this.change(true);
  }

  private change(open: boolean) {
    if (open === this.open) return;
    this.open = open;
    this.changes.notify();
  }

  // Opens the section when one of its rows (rows) has just been selected (selectedId), to
  // show it.
  private showSelected(rows: { id: number }[], selectedId?: number) {
    if (selectedId === this.shownSelection) return;
    this.shownSelection = selectedId;
    if (rows.some((row) => row.id === selectedId)) this.show();
  }

  // Whether the section whose fold is kept under key showed its list when the app last
  // closed: it did unless it was folded.
  private static wasOpen(key: string) {
    return localStorage.getItem(key) !== 'false';
  }
}
