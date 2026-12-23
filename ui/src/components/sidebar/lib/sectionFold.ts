import { useEffect, useRef, useSyncExternalStore } from 'react';

// The sidebar's sections that fold their lists away under their headings.
type Section = 'sessions' | 'projects' | 'tasks';

// Whether one of the sidebar's sections, Sessions, Projects or Tasks, shows its list under
// its heading or has folded it away (see SectionHeading). Folding it or bringing it back
// from the heading is remembered between runs, in the page's localStorage. It also opens
// by itself to show something new in it, which isn't remembered: one of its rows selected
// while it's folded, such as a new session or task, or something added to it, such as a
// project.
//
// One SectionFold folds one section, made by useSectionFold for the section that calls it.
export class SectionFold {
  // Where each section's is kept: "false" once it's folded.
  private static readonly KEYS: Record<Section, string> = {
    sessions: 'sidebar-sessions-open',
    projects: 'sidebar-projects-open',
    tasks: 'sidebar-tasks-open',
  };

  private readonly section: Section;
  // Whether the section shows its list, and what to tell when that changes.
  private open: boolean;
  private readonly listeners = new Set<() => void>();
  // The row selected when it last looked, so that only a new selection opens it.
  private shownSelection: number | null;

  private constructor(section: Section, selectedId: number | null) {
    this.section = section;
    this.open = SectionFold.wasOpen(section);
    this.shownSelection = selectedId;
  }

  // The fold of section, for the section that calls it, made once for it, folded or not
  // as it was left when the app last closed, which draws the section again each time it
  // folds or opens. It opens when one of its rows, its sessions or tasks (rows, by their
  // numbers), is selected (selectedId) while it's folded.
  static useSectionFold(section: Section, rows: { id: number }[], selectedId: number | null) {
    const made = useRef<SectionFold | null>(null);
    made.current ??= new SectionFold(section, selectedId);
    const fold = made.current;
    useSyncExternalStore(fold.subscribe, fold.isOpen);

    useEffect(() => fold.showSelected(rows, selectedId), [selectedId, rows]);

    return fold;
  }

  // Whether the section shows its list.
  readonly isOpen = () => this.open;

  // Folds the section's list away, or brings it back, from its heading, which is
  // remembered between runs.
  toggle() {
    this.change(!this.open);
    localStorage.setItem(SectionFold.KEYS[this.section], String(this.open));
  }

  // Opens the section to show something new in it, without remembering it.
  show() {
    this.change(true);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(open: boolean) {
    if (open === this.open) return;
    this.open = open;
    for (const listener of this.listeners) listener();
  }

  // Opens the section when one of its rows (rows) has just been selected (selectedId), to
  // show it.
  private showSelected(rows: { id: number }[], selectedId: number | null) {
    if (selectedId === this.shownSelection) return;
    this.shownSelection = selectedId;
    if (rows.some((row) => row.id === selectedId)) this.show();
  }

  // Whether section showed its list when the app last closed: it did unless it was folded.
  private static wasOpen(section: Section) {
    return localStorage.getItem(SectionFold.KEYS[section]) !== 'false';
  }
}
