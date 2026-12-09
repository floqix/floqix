import { useEffect, useRef } from 'react';
import { ReorderItem, ReorderList } from '@/components/common/reorder-list/ReorderList';
import type { Tab } from '@/lib/bridge';
import { SidebarTab } from './components/sidebar-tab/SidebarTab';

// A list of sessions in the sidebar (tabs), as both of its sections show them: the
// sessions in no project under Sessions (SessionsSection), and a project's under it
// (ProjectsSection), so a session looks and works the same wherever it is. Each is a
// row showing what its agent is doing (SidebarTab); selectedId is the one you're in,
// whose row is kept in view as it's selected and when the list shows, or null while
// you're in none, as while the Performance page is open.
//
// A session can be selected, renamed or deleted from its row, which it reports through
// onSelectTab(id), onRenameTab(id, title) and onDeleteTab(id); selecting it marks it
// seen (see Sessions). Once seen, its status mark can mark it unseen again, reported
// through onTabSeenChange(id, false). Dragging one moves it to another place in this
// list (ReorderList), within the list's box, which is only as tall as its rows, and
// hands the list's IDs in their new order to onReorderTabs(ids).
//
// Each tab has its id and title, and from its chat: whether its agent is working,
// whether it waits on you to allow or deny something (asking), whether its latest answer
// was an error (failed), when you last sent it a message (lastMessageAt), and whether an
// answer has come that you haven't opened (unseen).
// Only an unseen session shows its error (see StatusMark). A fork's tab has the folder of
// its own worktree, which deleting it removes, as its row says before it goes.
interface SessionListProps {
  tabs: Tab[];
  selectedId: number | null;
  onSelectTab: (id: number) => void;
  onRenameTab: (id: number, title: string) => void;
  onDeleteTab: (id: number) => void;
  onTabSeenChange: (id: number, seen: boolean) => void;
  onReorderTabs: (ids: number[]) => void;
}

export function SessionList({ tabs, selectedId, onSelectTab, onRenameTab, onDeleteTab, onTabSeenChange, onReorderTabs }: SessionListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // The selected session's row, when it's in this list, is scrolled into view: as it's
  // selected, such as a new one once the sidebar is longer than the window, and as the
  // list shows, such as when its section or project opens to show it.
  useEffect(() => {
    listRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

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
                title={tab.title}
                selected={tab.id === selectedId}
                working={tab.working}
                asking={Boolean(tab.asking)}
                failed={Boolean(tab.failed)}
                unread={Boolean(tab.unseen)}
                lastMessageAt={tab.lastMessageAt}
                forked={Boolean(tab.folder)}
                reordering={reordering}
                reorderable={reorderable}
                dragHandle={handle}
                onSelect={() => onSelectTab(tab.id)}
                onRename={(title) => onRenameTab(tab.id, title)}
                onDelete={() => onDeleteTab(tab.id)}
                onMarkUnseen={() => onTabSeenChange(tab.id, false)}
              />
            )}
          </ReorderItem>
        ))}
      </div>
    </ReorderList>
  );
}
