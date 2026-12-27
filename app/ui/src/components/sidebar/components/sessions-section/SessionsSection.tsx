import type { ComponentProps } from 'react';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SessionList } from '@/components/sidebar/components/session-list/SessionList';
import { LatestTaskStart } from '@/components/sidebar/lib/latestTaskStart';
import { SectionFold } from '@/components/sidebar/lib/sectionFold';
import type { Tab } from '@/lib/bridge';
import { NewSessionButton } from './components/NewSessionButton';

// The sidebar's Sessions section: the sessions in no project (tabs), under the "Sessions"
// heading (SectionHeading), which folds them away and brings them back, with a + at its
// end (NewSessionButton) that asks for a new one through onAddTab(). The sidebar
// remembers between runs whether it's folded. When one of its sessions is selected while
// it's folded (selectedId), such as a new one from the +, it opens again to show its row,
// which isn't remembered (see SectionFold). While any of its sessions are unread, or wait
// on you to allow something (asking), the heading is semibold and says how many. While it's
// folded, it lights up as Claude starts on a task in one of them (see LatestTaskStart).
//
// Its sessions are a SessionList, which selectedId and what else it's given (listProps:
// positionInLineOf, onSelectTab, onRenameTab, onDeleteTab, onTabReadChange and
// onReorderTabs) go to.
interface SessionsSectionProps extends Omit<ComponentProps<typeof SessionList>, 'tabs' | 'selectedId'> {
  tabs: Tab[];
  selectedId: number | null;
  onAddTab: () => void;
}

export function SessionsSection({ tabs, selectedId, onAddTab, ...listProps }: SessionsSectionProps) {
  const fold = SectionFold.useSectionFold(SectionFold.SESSIONS, tabs, selectedId ?? undefined);
  const open = fold.isOpen();

  function handleToggle() {
    fold.toggle();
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
        taskStartedAt={LatestTaskStart.among(tabs)}
        onToggle={handleToggle}
      >
        <NewSessionButton onAdd={handleAdd} />
      </SectionHeading>
      {open && (
        <div className="px-2 pt-0.5">
          <SessionList tabs={tabs} selectedId={selectedId} {...listProps} />
        </div>
      )}
    </section>
  );
}
