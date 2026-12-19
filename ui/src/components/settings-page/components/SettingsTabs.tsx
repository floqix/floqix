import { ArrowUpCircle } from '@mynaui/icons-react';

// The Settings page's tabs, listed down its left, with Updates, the only one so far,
// open. Screen readers hear it as the current page.
//
// Its look: drawn as the sidebar's rows are, a 32px row of 14px medium text 10px in,
// after a 14px icon, and open, the 7% tint and near-black text.
export function SettingsTabs() {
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
