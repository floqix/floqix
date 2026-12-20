import { useEffect, useRef, useState } from 'react';
import type { Tab } from '@/lib/bridge';

// The sidebar's sections that fold their lists away under their headings.
type Section = 'sessions' | 'projects';

// Whether one of the sidebar's sections, Sessions or Projects, shows its list under its
// heading or has folded it away (see SectionHeading). Folding it or bringing it back from
// the heading is remembered between runs, in the page's localStorage. It also opens by
// itself to show something new in it, which isn't remembered: one of its sessions
// selected while it's folded, such as a new one, or something added to it, such as a
// project.
//
// One SectionFold folds one section, made by useSectionFold for the section that calls it.
export class SectionFold {
  // Where each section's is kept: "false" once it's folded.
  private static readonly KEYS: Record<Section, string> = {
    sessions: 'sidebar-sessions-open',
    projects: 'sidebar-projects-open',
  };

  private readonly section: Section;
  // Draws the section again, with its list or without it.
  private readonly setOpen: (open: boolean) => void;
  // The session selected when it last looked, so that only a new selection opens it.
  private shownSelection: number | null;

  private constructor(section: Section, setOpen: (open: boolean) => void, selectedId: number | null) {
    this.section = section;
    this.setOpen = setOpen;
    this.shownSelection = selectedId;
  }

  // Whether section shows its list, as it was left when the app last closed, and the
  // SectionFold that folds and opens it, for the section that calls it, made once for it.
  // It opens when one of its sessions (tabs) is selected (selectedId) while it's folded.
  static useSectionFold(section: Section, tabs: Tab[], selectedId: number | null): [boolean, SectionFold] {
    const [open, setOpen] = useState(() => SectionFold.wasOpen(section));
    const fold = useRef<SectionFold | null>(null);
    fold.current ??= new SectionFold(section, setOpen, selectedId);
    const sectionFold = fold.current;

    useEffect(() => sectionFold.showSelected(tabs, selectedId), [selectedId, tabs]);

    return [open, sectionFold];
  }

  // You fold the section's list away or bring it back (open), from its heading, which is
  // remembered between runs.
  choose(open: boolean) {
    this.setOpen(open);
    localStorage.setItem(SectionFold.KEYS[this.section], String(open));
  }

  // Opens the section to show something new in it, without remembering it.
  show() {
    this.setOpen(true);
  }

  // Opens the section when one of its sessions (tabs) has just been selected
  // (selectedId), to show its row.
  private showSelected(tabs: Tab[], selectedId: number | null) {
    if (selectedId === this.shownSelection) return;
    this.shownSelection = selectedId;
    if (tabs.some((tab) => tab.id === selectedId)) this.show();
  }

  // Whether section showed its list when the app last closed: it did unless it was folded.
  private static wasOpen(section: Section) {
    return localStorage.getItem(SectionFold.KEYS[section]) !== 'false';
  }
}
