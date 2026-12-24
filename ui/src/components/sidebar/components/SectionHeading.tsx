import type { ReactNode } from 'react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { UnreadCount } from '@/components/sidebar/components/UnreadCount';

// A heading in the sidebar, such as "Sessions" or "Projects" (label), over the list it
// folds away and brings back (open): a click on it reports through onToggle. Its button
// for adding to the list, such as a + (children), sits at its end. While sessions in its
// list are unread, or wait on you to allow something (unread, how many), its own or those
// in its projects, the word is semibold and near-black, as such a session's title is (see
// SidebarTab), and their number shows at the end of the row, before its button
// (UnreadCount), folded or not, as the user picked in a design review. Screen readers
// hear the number after the word.
//
// While its list is folded away, the heading lights up as Claude starts on a task in one of
// its sessions (taskStartedAt, when it last did), in place of the session's own row, which
// doesn't show then (see SidebarTab).
//
// Its look: a 32px row of 14px medium text in the grey of an unselected tab's title, 10px
// in from the row's start and 4px from its end, with a 14px chevron (CollapseChevron) 8px
// after the word that points down while the list shows and right while it's folded,
// turning over 150ms. Pointing at the row darkens its text and, with a mouse only, tints
// it 4%, at once; keyboard focus in it shows the tint alone, with no focus ring. Its + is
// at the row's end.
interface SectionHeadingProps {
  label: string;
  open: boolean;
  unread?: number;
  taskStartedAt?: number;
  onToggle: () => void;
  children?: ReactNode;
}

export function SectionHeading({ label, open, unread = 0, taskStartedAt = 0, onToggle, children }: SectionHeadingProps) {
  function handleClick() {
    onToggle();
  }

  return (
    <div
      data-section-heading=""
      className="relative mx-2 mt-2 flex h-8 shrink-0 items-center gap-2 rounded-lg pr-1 pl-2.5 text-label font-medium text-muted-foreground hover:text-foreground has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
    >
      {!open && <ArrivalGlow at={taskStartedAt} intoView />}
      <button
        type="button"
        aria-expanded={open}
        aria-label={unread > 0 ? `${label}, ${unread} unread` : label}
        onClick={handleClick}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 self-stretch text-left outline-none"
      >
        <span className={`truncate ${unread > 0 ? 'font-semibold text-foreground' : ''}`}>{label}</span>
        <CollapseChevron open={open} animated />
        {unread > 0 && (
          <span className="ml-auto flex">
            <UnreadCount count={unread} />
          </span>
        )}
      </button>
      {children}
    </div>
  );
}
