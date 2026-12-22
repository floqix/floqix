import type { ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';

// What they are, said over them once they're unfolded, as over the system skills.
const WHAT = 'They come with Floqix, and Claude has them in every session.';

// What comes with Floqix, at the end of a list, after yours: folded away under a quiet
// line that says how many there are (label), drawn as the Skills page folds its system
// skills (SystemSkills). A click on the line unfolds them (children) under it, after a
// line saying what they are, and another folds them away again (open, said through
// onOpenChange). name is what screen readers call the section.
//
// Its look is SystemSkills': a 32px row, 8px in, with the sidebar's 14px chevron turning
// over 150ms, 6px before 12px medium grey text, which darkens as you point at it, tinted
// 4% with a mouse or keyboard focus; and once open, what they are in 11px faint grey.
interface SystemFoldProps {
  name: string;
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function SystemFold({ name, label, open, onOpenChange, children }: SystemFoldProps) {
  function handleToggle() {
    onOpenChange(!open);
  }

  return (
    <section aria-label={name} className="flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-small font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        <CollapseChevron open={open} animated />
        {label}
      </button>
      {open && (
        <>
          <p className="px-2 pb-1 text-caption text-passive">{WHAT}</p>
          {children}
        </>
      )}
    </section>
  );
}
