import type { Tab } from '@/lib/bridge';

// When Claude last started on a task in any of several sessions, for what they're folded
// under in the sidebar, a project's row or a section's heading: it lights up in place of
// the session's own row, which doesn't show then (see SidebarTab).
export class LatestTaskStart {
  // The latest among tabs, a Date.now() time, or 0 when Claude has started on none.
  static among(tabs: Tab[]) {
    return Math.max(0, ...tabs.map((tab) => tab.taskStartedAt ?? 0));
  }
}
