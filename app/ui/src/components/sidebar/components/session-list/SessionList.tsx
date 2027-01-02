import { ReorderItem, ReorderList } from '@/components/common/reorder-list/ReorderList';
import type { Tab } from '@/lib/bridge';
import type { Sessions } from '@/components/sidebar/services/sessions/sessions';
import { SidebarTab } from './components/sidebar-tab/SidebarTab';
import { SelectedRowInView } from './lib/selectedRowInView';

// A list of sessions in the sidebar (tabs), as both of its sections show them: the
// sessions in no project under Sessions (SessionsSection), and a project's under it
// (ProjectsSection), so a session looks and works the same wherever it is. Each is a
// row showing what Claude is doing in it (SidebarTab); selectedId is the one you're in,
// whose row is kept in view as it's selected and when the list shows, or undefined while
// you're in none, as while the Performance page is open.
//
// A session can be selected, renamed or deleted from its row, which it reports through
// onSelectTab(id), onRenameTab(id, title) and onDeleteTab(id); selecting it marks it read
// (see Sessions). Once read, its status indicator can mark it unread again, reported
// through onTabReadChange(id, false). Dragging one moves it to another place in this list
// (ReorderList), within the list's box, which is only as tall as its rows, and hands the
// list's IDs in their new order to onReorderTabs(ids).
//
// Each tab has its ID and title, and from its chat: whether Claude is working in it,
// whether it waits on you to allow or deny something (asking), whether its latest answer
// was an error (failed), when you last sent it a message (lastMessageAt), and whether
// it's unread, an answer having come that you haven't opened (unseen). A session shows
// its error whether it's read or not, until Claude works in it again (see
// StatusIndicator). positionInLineOf(tab) says where a session that waits its turn to run
// is in its project's line (see ProjectLine), and its row then says how long the
// message it waits with has. One that works on a task has when Claude last started on it
// (taskStartedAt), for which its row lights up. The tab of a fork with a worktree has the
// folder it works in there, and deleting it removes the worktree, as its row says before it
// goes.
interface SessionListProps {
  tabs: Tab[];
  selectedId?: number;
  positionInLineOf: Sessions['positionInLineOf'];
  onSelectTab: (id: number) => void;
  onRenameTab: (id: number, title: string) => void;
  onDeleteTab: (id: number) => void;
  onTabReadChange: (id: number, read: boolean) => void;
  onReorderTabs: (ids: number[]) => void;
}

export function SessionList({
  tabs,
  selectedId,
  positionInLineOf,
  onSelectTab,
  onRenameTab,
  onDeleteTab,
  onTabReadChange,
  onReorderTabs,
}: SessionListProps) {
  // The selected session's row, when it's in this list, is kept in view as it's selected
  // and as the list shows (see SelectedRowInView).
  const listRef = SelectedRowInView.useSelectedRowInView<HTMLDivElement>(selectedId);

  // A session's name, for screen readers as it's dragged.
  function nameOf(id: number) {
    return tabs.find((tab) => tab.id === id)?.title ?? 'The session';
  }

  return (
    <ReorderList ids={tabs.map((tab) => tab.id)} nameOf={nameOf} onReorder={onReorderTabs}>
      <div ref={listRef} className="flex flex-col gap-0.5">
        {tabs.map((tab) => (
          <ReorderItem key={tab.id} id={tab.id}>
            {({ reordering, reorderable, handle }) => (
              <SidebarTab
                id={tab.id}
                title={tab.title}
                selected={tab.id === selectedId}
                working={tab.working}
                asking={Boolean(tab.asking)}
                waiting={positionInLineOf(tab)}
                failed={Boolean(tab.failed)}
                unread={Boolean(tab.unseen)}
                lastMessageAt={tab.waiting && !tab.waiting.answered ? tab.waiting.since : tab.lastMessageAt}
                taskStartedAt={tab.taskStartedAt}
                hasWorktree={Boolean(tab.folder)}
                reordering={reordering}
                reorderable={reorderable}
                dragHandle={handle}
                onSelect={() => onSelectTab(tab.id)}
                onRename={(title) => onRenameTab(tab.id, title)}
                onDelete={() => onDeleteTab(tab.id)}
                onMarkUnread={() => onTabReadChange(tab.id, false)}
              />
            )}
          </ReorderItem>
        ))}
      </div>
    </ReorderList>
  );
}
