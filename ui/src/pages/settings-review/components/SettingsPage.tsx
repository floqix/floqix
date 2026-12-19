import type { ReactNode } from 'react';
import { SideTabs } from './SideTabs';
import { TopTabs } from './TopTabs';

// Settings as a page in the chat's place, as the Skills and Performance pages open:
// "Settings" in the 21px heading, then its tabs, down the left (tabs 'side') or across
// the top (tabs 'top'), and the open tab's content (children). It scrolls on its own.
interface SettingsPageProps {
  tabs: 'side' | 'top';
  children: ReactNode;
}

export function SettingsPage({ tabs, children }: SettingsPageProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pt-7 pb-6 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <h1 className="px-2 text-heading text-foreground">Settings</h1>
      {tabs === 'side' ? (
        <div className="flex items-start gap-4">
          <div className="w-[150px] shrink-0">
            <SideTabs />
          </div>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="px-2">
            <TopTabs />
          </div>
          {children}
        </div>
      )}
    </div>
  );
}
