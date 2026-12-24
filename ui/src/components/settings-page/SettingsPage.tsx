import { ColumnArea } from '@/lib/columnArea';
import { InDevelopmentTab } from './components/in-development-tab/InDevelopmentTab';
import { SettingsTabs } from './components/SettingsTabs';
import { UpdatesTab } from './components/updates-tab/UpdatesTab';
import { UsageTab } from './components/usage-tab/UsageTab';

// The Settings page's tabs.
export type SettingsTab = 'updates' | 'usage' | 'in-development';

// The Settings page, which the sidebar's Settings row opens in the chat's place, as the
// Skills and Performance rows open theirs: "Settings", then its tabs, listed down its left
// (SettingsTabs), and beside them the one open (tab): Updates (UpdatesTab), Usage
// (UsageTab), or In development (InDevelopmentTab), the features still being built. On a
// page under 512px wide, as in a narrow window, the open tab is under the list instead,
// as what's left beside it would fit little more than a word to a line. Picking a tab
// opens it through onOpenTab.
//
// Its look: the page scrolls on its own, with a thin scrollbar, in the panel's column
// (centre-column), which stays put as the panels beside it change (see ColumnArea.ref),
// 24px in at the sides: "Settings" in the 21px heading, 16px in, as the Performance
// page's title is, then 32px under it the tabs, 6px in, so their words line up with the
// heading's, as wide as the longest of their names needs, or as the page once the open tab
// is under them, and 24px from them the open tab.
interface SettingsPageProps {
  tab: SettingsTab;
  onOpenTab: (tab: SettingsTab) => void;
}

export function SettingsPage({ tab, onOpenTab }: SettingsPageProps) {
  return (
    <div
      ref={ColumnArea.ref}
      className="@container h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
    >
      <div className="centre-column flex flex-col gap-8 px-6 pt-8 pb-12">
        <header className="px-4">
          <h1 className="text-heading text-foreground">Settings</h1>
        </header>
        <div className="flex flex-col gap-6 @lg:flex-row @lg:items-start">
          <div className="shrink-0 px-1.5">
            <SettingsTabs open={tab} onOpen={onOpenTab} />
          </div>
          <div className="min-w-0 flex-1">
            {tab === 'updates' ? <UpdatesTab /> : tab === 'usage' ? <UsageTab /> : <InDevelopmentTab />}
          </div>
        </div>
      </div>
    </div>
  );
}
