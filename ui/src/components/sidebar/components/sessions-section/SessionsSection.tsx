import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SessionList } from '@/components/sidebar/components/session-list/SessionList';
import type { Tab } from '@/lib/bridge';
import { NewTabButton } from './components/NewTabButton';

// Whether the section shows its sessions, remembered between runs: "false" once folded.
const OPEN_KEY = 'sidebar-sessions-open';

// The sidebar's Sessions section: the sessions in no project (tabs), under the "Sessions"
// heading (SectionHeading), which folds them away and brings them back, with a + at its
// end (NewTabButton) that asks for a new one through onAddTab(). The sidebar remembers
// between runs whether it's folded. When one of its sessions is selected while it's
// folded (selectedId), such as a new one from the +, it opens again to show its row,
// which isn't remembered. While any of its sessions are unread, or wait on you to allow
// something (asking), the heading is semibold and says how many.
//
// Its sessions are a SessionList, which selectedId and what else it's given (listProps:
// onSelectTab, onRenameTab, onDeleteTab, onTabSeenChange and onReorderTabs) go to.
interface SessionsSectionProps extends Omit<ComponentProps<typeof SessionList>, 'tabs' | 'selectedId'> {
  tabs: Tab[];
  selectedId: number | null;
  onAddTab: () => void;
}

export function SessionsSection({ tabs, selectedId, onAddTab, ...listProps }: SessionsSectionProps) {
  const [open, setOpen] = useState(() => localStorage.getItem(OPEN_KEY) !== 'false');
  const shownSelection = useRef(selectedId);

  useEffect(() => {
    if (selectedId === shownSelection.current) return;
    shownSelection.current = selectedId;
    if (tabs.some((tab) => tab.id === selectedId)) setOpen(true);
  }, [selectedId, tabs]);

  function handleToggle() {
    setOpen(!open);
    localStorage.setItem(OPEN_KEY, String(!open));
  }

  function handleAdd() {
    onAddTab();
  }

  return (
    <section aria-label="Sessions" className="flex shrink-0 flex-col">
      <SectionHeading
        label="Sessions"
        open={open}
        unread={tabs.filter((tab) => tab.unseen || tab.asking).length}
        onToggle={handleToggle}
      >
        <NewTabButton onAdd={handleAdd} />
      </SectionHeading>
      {open && (
        <div className="px-2 pt-0.5">
          <SessionList tabs={tabs} selectedId={selectedId} {...listProps} />
        </div>
      )}
    </section>
  );
}
