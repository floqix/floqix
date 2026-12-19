import { ArrowUpCircle } from '@mynaui/icons-react';

// The Settings tabs as a list down the left, with Updates, the only one so far, selected:
// drawn as the sidebar's rows are, a 32px row of 14px medium text 10px in, after a 14px
// icon, selected with the 7% tint and near-black text. More tabs join the list as
// Settings grows.
export function SideTabs() {
  return (
    <nav aria-label="Settings" className="flex flex-col gap-0.5">
      <span
        aria-current="page"
        className="flex h-8 items-center gap-2 rounded-lg bg-interactive-active px-2.5 text-label font-medium text-foreground"
      >
        <ArrowUpCircle size={14} aria-hidden="true" />
        Updates
      </span>
    </nav>
  );
}
