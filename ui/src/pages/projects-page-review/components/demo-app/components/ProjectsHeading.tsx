import type { ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { UnreadCount } from '@/components/sidebar/components/UnreadCount';

// The Projects heading where it's the way in: the word opens the page (onOpen), and is selected
// while it's open, and the chevron after it is a button of its own, which folds the list (open,
// onToggle). It looks as every heading of the sidebar does otherwise (see SectionHeading), with
// how many sessions are unread, and its + (children), at its end.
interface ProjectsHeadingProps {
  open: boolean;
  selected: boolean;
  unread: number;
  onToggle: () => void;
  onOpen: () => void;
  children: ReactNode;
}

export function ProjectsHeading({ open, selected, unread, onToggle, onOpen, children }: ProjectsHeadingProps) {
  const foldLabel = open ? 'Fold projects' : 'Unfold projects';

  function handleOpen() {
    onOpen();
  }

  function handleToggle() {
    onToggle();
  }

  return (
    <div
      className={[
        'mx-2 mt-2 flex h-8 shrink-0 items-center gap-0.5 rounded-lg pr-1 text-label font-medium',
        selected
          ? 'bg-interactive-active text-foreground'
          : 'text-muted-foreground hover:text-foreground has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
      ].join(' ')}
    >
      <button
        type="button"
        aria-current={selected ? 'page' : undefined}
        onClick={handleOpen}
        className="flex min-w-0 cursor-pointer items-center self-stretch pr-1 pl-2.5 text-left decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
      >
        <span className={`truncate ${unread > 0 ? 'font-semibold text-foreground' : ''}`}>Projects</span>
      </button>
      <IconButton label={foldLabel} tooltip={foldLabel} aria-expanded={open} onClick={handleToggle}>
        <CollapseChevron open={open} animated />
      </IconButton>
      <span className="ml-auto flex items-center gap-2">
        {unread > 0 && <UnreadCount count={unread} />}
        {children}
      </span>
    </div>
  );
}
