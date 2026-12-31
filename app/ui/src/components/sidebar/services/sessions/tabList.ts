// The list of tabs, as the sidebar has them, with a change made to it: a tab read, added or
// moved, those whose sessions wait their turn to run, and the tab to go to once one is deleted.
import type { Tab } from '../../../../lib/bridge.ts';
import type { SessionWait } from '../../../../lib/interfaces/SessionWait.ts';

export class TabList {
  // The tabs, with the one whose ID is id marked read (see the top of sessions.ts). When
  // it's read already, they're the same list, so the tabs aren't saved again when nothing
  // has changed.
  static withRead(tabs: Tab[], id: number) {
    return tabs.some((tab) => tab.id === id && tab.unseen)
      ? tabs.map((tab) => (tab.id === id ? { ...tab, unseen: false } : tab))
      : tabs;
  }

  // The tabs, with tab put right under the one whose ID is id.
  static withTabUnder(tabs: Tab[], id: number, tab: Tab) {
    return tabs.toSpliced(tabs.findIndex((each) => each.id === id) + 1, 0, tab);
  }

  // The tabs, as the folder of the project whose ID is projectId changes. Each of its tabs
  // that has a conversation with Claude, as hasConversation says, keeps working in the folder
  // the project had (folder), or in the one it kept from an earlier change (projectFolder).
  // The others work in the project's new folder, as a new tab does, and so do they all when
  // the one it had isn't there any more (folder left out), but for those that kept another. A
  // fork with a worktree of its own keeps working there.
  static withProjectFolderKept(tabs: Tab[], projectId: number, hasConversation: (tab: Tab) => boolean, folder?: string) {
    return tabs.map((tab) => {
      if (tab.projectId !== projectId || tab.folder !== undefined) return tab;
      return { ...tab, projectFolder: hasConversation(tab) ? (tab.projectFolder ?? folder) : undefined };
    });
  }

  // The tabs, with those whose sessions wait their turn to run as waits says, and no others (see
  // ConcurrencyManager). One that begins to wait with a message no longer works meanwhile, as
  // between two of its queued messages, while one that waits with your answer is still in the
  // middle of what Claude works on. When nothing changes, they're the same list.
  static withWaits(tabs: Tab[], waits: SessionWait[]) {
    const now = tabs.map((tab) => {
      const wait = waits.find(({ tabId }) => tabId === tab.id);
      if (wait?.since === tab.waiting?.since && wait?.answered === tab.waiting?.answered) return tab;
      if (!wait) return { ...tab, waiting: undefined };
      const { since, answered } = wait;
      return { ...tab, waiting: { since, answered }, working: answered && tab.working };
    });
    return now.some((tab, index) => tab !== tabs[index]) ? now : tabs;
  }

  // The tabs in the order of ids, and after them, in the order they were, any that aren't
  // in it.
  static inOrder(tabs: Tab[], ids: number[]) {
    const place = new Map(ids.map((id, index) => [id, index]));
    return [...tabs].sort((a, b) => (place.get(a.id) ?? Infinity) - (place.get(b.id) ?? Infinity));
  }

  // The tab you go to when the one with the ID id, which you're in, is deleted from tabs,
  // leaving rest: the one below it in its list, or above it when it was last, or else the
  // first tab left.
  static tabInPlaceOf(tabs: Tab[], id: number, rest: Tab[]) {
    const gone = tabs.find((tab) => tab.id === id);
    if (!gone) return rest[0];
    const list = tabs.filter((tab) => tab.projectId === gone.projectId);
    const index = list.findIndex((tab) => tab.id === id);
    return list[index + 1] ?? list[index - 1] ?? rest[0];
  }
}
