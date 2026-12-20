import type { ReactNode } from 'react';
import { SettingsTabs } from '@/components/settings-page/components/SettingsTabs';

// The Settings page in the small window, as SettingsPage draws it with less room around
// it: "Settings" in the 21px heading, then the app's own tabs down the left
// (SettingsTabs) and the open tab (children) beside them, the page scrolling with a thin
// scrollbar when it's taller than the panel.
interface MiniSettingsProps {
  children: ReactNode;
}

export function MiniSettings({ children }: MiniSettingsProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="flex flex-col gap-6 px-5 pt-6 pb-8">
        <h1 className="px-4 text-heading text-foreground">Settings</h1>
        <div className="flex items-start gap-5">
          <div className="w-[150px] shrink-0 px-1.5">
            <SettingsTabs />
          </div>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
