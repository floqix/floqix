import { Tabs } from 'radix-ui';
import { ColumnArea } from '@/lib/columnArea';
import { SettingsTabs } from './components/SettingsTabs';
import { UpdatesTab } from './components/updates-tab/UpdatesTab';
import { UsageTab } from './components/usage-tab/UsageTab';

// The Settings page's tabs.
export type SettingsTab = 'updates' | 'usage';

// The Settings page, which the sidebar's Settings row opens in the chat's place, as the
// Skills and Performance rows open theirs: "Settings", then its tabs, listed down its left
// (SettingsTabs), and beside them the one open (tab): Updates (UpdatesTab) or Usage
// (UsageTab). Picking a tab opens it through onOpenTab.
//
// Its look: the page scrolls on its own, with a thin scrollbar, in the panel's column
// (centre-column), which stays put as the panels beside it change (see ColumnArea.ref),
// 24px in at the sides: "Settings" in the 21px heading, 16px in, as the Performance
// page's title is, then 32px under it the tabs, 150px wide and 6px in, so their words
// line up with the heading's, and 24px from them the open tab.
interface SettingsPageProps {
  tab: SettingsTab;
  onOpenTab: (tab: SettingsTab) => void;
}

export function SettingsPage({ tab, onOpenTab }: SettingsPageProps) {
  function handleTabChange(value: string) {
    onOpenTab(value === 'usage' ? 'usage' : 'updates');
  }

  return (
    <div
      ref={ColumnArea.ref}
      className="h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
    >
      <div className="centre-column flex flex-col gap-8 px-6 pt-8 pb-12">
        <header className="px-4">
          <h1 className="text-heading text-foreground">Settings</h1>
        </header>
        <Tabs.Root value={tab} onValueChange={handleTabChange} orientation="vertical" className="flex items-start gap-6">
          <div className="w-[150px] shrink-0 px-1.5">
            <SettingsTabs />
          </div>
          <div className="min-w-0 flex-1">
            <Tabs.Content value="updates" className="outline-none">
              <UpdatesTab />
            </Tabs.Content>
            <Tabs.Content value="usage" className="outline-none">
              <UsageTab />
            </Tabs.Content>
          </div>
        </Tabs.Root>
      </div>
    </div>
  );
}
