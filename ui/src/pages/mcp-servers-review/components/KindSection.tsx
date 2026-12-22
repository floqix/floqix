import type { ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { PageButtons } from '@/components/skills-page/pageButtons';

// One kind's part of the page, in option B: its title, such as "MCP servers", with its
// Add (add) at the right, over its rows (children).
//
// Its look is the Settings and Performance pages' sections': the title in 14px medium
// near-black, 8px in, with the page's quiet button at its right, and the rows 4px under
// it.
interface KindSectionProps {
  title: string;
  add: string;
  children: ReactNode;
}

export function KindSection({ title, add, children }: KindSectionProps) {
  return (
    <section aria-label={title} className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-4 pl-2">
        <h5 className="text-label font-medium text-foreground">{title}</h5>
        <button type="button" className={PageButtons.QUIET_SM}>
          <Plus size={14} aria-hidden="true" />
          {add}
        </button>
      </div>
      <div className="flex flex-col gap-0.5">{children}</div>
    </section>
  );
}
