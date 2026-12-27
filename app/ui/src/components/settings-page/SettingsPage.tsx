import { ColumnArea } from '@/lib/columnArea';
import type { SettingsTab } from '@/lib/settings-tabs/settingsTab';
import { SettingsPageTabs } from '@/lib/settings-tabs/settingsPageTabs';
import { InDevelopmentTab } from './components/in-development-tab/InDevelopmentTab';
import { ProjectAccessTab } from './components/project-access-tab/ProjectAccessTab';
import { SettingsTabs } from './components/SettingsTabs';
import { UpdatesTab } from './components/updates-tab/UpdatesTab';
import { UsageTab } from './components/usage-tab/UsageTab';

// The Settings page, which the sidebar's Settings row opens in the chat's place, as the
// Skills and Performance rows open theirs: "Settings", then its tabs, listed down its left
// (SettingsTabs), and beside them the one open (tab): Updates (UpdatesTab), Usage
// (UsageTab), Project access (ProjectAccessTab), what you've let the sessions in a project
// read in another, or In development (InDevelopmentTab), the features still being built. With
// under 448px for the two, as in a narrow window, the open tab is under the list instead,
// as what's left beside it would fit little more than a word to a line. Picking a tab
// opens it through onOpenTab.
//
// Its look: the page scrolls on its own, with a thin scrollbar, in the panel's column
// (centre-column), which stays put as the panels beside it change (see ColumnArea.ref),
// and whose whole width it takes, as a chat does: "Settings" in the 21px heading, then
// 32px under it the tabs, reaching 10px past the column, so their icons line up with the
// heading, as wide as the longest of their names needs, or as the page once the open tab
// is under them, and 24px from them the open tab.
interface SettingsPageProps {
  tab: SettingsTab;
  onOpenTab: (tab: SettingsTab) => void;
}

export function SettingsPage({ tab, onOpenTab }: SettingsPageProps) {
  return (
    <div
      ref={ColumnArea.ref}
      className="@container h-full overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
    >
      <div className="centre-column flex flex-col gap-8 pt-8 pb-12">
        <header>
          <h1 className="text-heading text-foreground">Settings</h1>
        </header>
        <div className="flex flex-col gap-6 @md:flex-row @md:items-start">
          <div className="-ml-2.5 shrink-0">
            <SettingsTabs open={tab} onOpen={onOpenTab} />
          </div>
          <div className="min-w-0 flex-1">
            {tab === SettingsPageTabs.UPDATES && <UpdatesTab />}
            {tab === SettingsPageTabs.USAGE && <UsageTab />}
            {tab === SettingsPageTabs.PROJECT_ACCESS && <ProjectAccessTab />}
            {tab === SettingsPageTabs.IN_DEVELOPMENT && <InDevelopmentTab />}
          </div>
        </div>
      </div>
    </div>
  );
}
