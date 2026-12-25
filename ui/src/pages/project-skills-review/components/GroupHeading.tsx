import type { ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';

// A quiet line over a group of skills that folds them away, as the Skills page's line
// over its system skills does: a chevron, an icon (icon), the group's name (label), and
// after it in fainter grey how many there are (count). Under it, while open, what the
// group is (note), in 11px faint grey.
interface GroupHeadingProps {
  icon?: ReactNode;
  label: string;
  count: string;
  note?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GroupHeading({ icon, label, count, note, open, onOpenChange }: GroupHeadingProps) {
  function handleToggle() {
    onOpenChange(!open);
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex h-8 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <CollapseChevron open={open} animated />
        {icon}
        <span className="truncate">{label}</span>
        <span className="shrink-0 font-normal text-passive">{count}</span>
      </button>
      {open && note && <p className="px-2 pb-1 text-caption text-passive">{note}</p>}
    </>
  );
}
