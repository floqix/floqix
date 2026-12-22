import type { ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';

// A quiet line in a demo's list that folds away the rows under it (children), as the page
// folds away the system MCP servers (SystemMcpServers): it says what they are, with how
// many (label), and a click unfolds them under it, after a line saying more of them
// (what), and folds them away again (open, said through onOpenChange).
//
// Its look is SystemMcpServers'.
interface DemoFoldProps {
  label: string;
  what: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function DemoFold({ label, what, open, onOpenChange, children }: DemoFoldProps) {
  function handleToggle() {
    onOpenChange(!open);
  }

  return (
    <section aria-label={label} className="flex flex-col gap-0.5">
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
          <p className="px-2 pb-1 text-caption text-passive">{what}</p>
          {children}
        </>
      )}
    </section>
  );
}
