import { useState } from 'react';
import { ColumnArea } from '@/lib/columnArea';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';
import { InDevelopmentTab } from './components/in-development-tab/InDevelopmentTab';
import { SettingsTabs, type SettingsTab } from './components/SettingsTabs';
import { UpdatesTab } from './components/updates-tab/UpdatesTab';

// The Settings page, which the sidebar's Settings row opens in the chat's place, as the
// Skills and Performance rows open theirs: "Settings", then its tabs, listed down its left
// (SettingsTabs), and the open tab beside them: Updates (UpdatesTab), which it opens on,
// or, in a developer's copy, In development (InDevelopmentTab), the features still being
// built (see FeaturesInDevelopment).
//
// Its look: the page scrolls on its own, with a thin scrollbar, in the panel's column
// (centre-column), which stays put as the panels beside it change (see ColumnArea.ref),
// 24px in at the sides: "Settings" in the 21px heading, 16px in, as the Performance
// page's title is, then 32px under it the tabs, 6px in, so their words line up with the
// heading's, 150px wide or as much wider as In development's name needs, and 24px from
// them the open tab.
export function SettingsPage() {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();
  const [chosen, setChosen] = useState<SettingsTab>('updates');
  const inDevelopment = features.isShown();
  const open = inDevelopment ? chosen : 'updates';

  function openTab(tab: SettingsTab) {
    setChosen(tab);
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
        <div className="flex items-start gap-6">
          <div className="min-w-[150px] shrink-0 px-1.5">
            <SettingsTabs inDevelopment={inDevelopment} open={open} onOpen={openTab} />
          </div>
          <div className="min-w-0 flex-1">{open === 'updates' ? <UpdatesTab /> : <InDevelopmentTab />}</div>
        </div>
      </div>
    </div>
  );
}
