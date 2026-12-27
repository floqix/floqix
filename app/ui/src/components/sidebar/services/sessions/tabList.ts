// The list of tabs, as the sidebar has them, with a change made to it: a tab read, added or
// moved, and the tab to go to once one is deleted.
import type { Tab } from '../../../../lib/bridge.ts';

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

  // The tabs, as the folder of the project whose ID is projectId changes from folder: each of
  // its tabs that works in the project's folder keeps working in folder (projectFolder). A
  // fork with a worktree of its own (folder), and a tab that kept a folder from an earlier
  // change, keep theirs.
  static withProjectFolderKept(tabs: Tab[], projectId: number, folder: string) {
    return tabs.map((tab) =>
      tab.projectId === projectId && tab.folder === undefined && tab.projectFolder === undefined ? { ...tab, projectFolder: folder } : tab,
    );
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
