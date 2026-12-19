import { SettingsSimulation } from '../lib/settingsSimulation';
import { DemoBar } from './DemoBar';
import { MiniWindow } from './MiniWindow';
import { MockBanner } from './MockBanner';
import { SettingsPage } from './SettingsPage';
import { SettingsPopup } from './SettingsPopup';
import { SettingsRow } from './SettingsRow';
import { UpdatesTab } from './UpdatesTab';

// One option's demo, by how Settings opens from its row at the sidebar's foot (layout): as
// a page in the chat's place with its tabs down the left ('page-side'), as a popup over
// the window with its tabs down the left ('popup'), or as a page with its tabs across the
// top ('page-top'). Each starts with the update banner up, so you can close it and find
// the update again in Settings.
interface SettingsDemoProps {
  layout: 'page-side' | 'popup' | 'page-top';
}

export function SettingsDemo({ layout }: SettingsDemoProps) {
  const app = SettingsSimulation.useSettingsSimulation();
  const asPage = layout !== 'popup';

  const updates = (
    <UpdatesTab
      upToDate={app.upToDate}
      checking={app.checking}
      checkedJustNow={app.checkedJustNow}
      updateClicked={app.updateClicked}
      onCheck={app.check}
      onUpdate={app.update}
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint={
          asPage
            ? "Close the banner with its ✕, then click Settings at the sidebar's foot: the update is still there, under Updates. A session's row takes you back to the chat."
            : "Close the banner with its ✕, then click Settings at the sidebar's foot: the update is still there, under Updates. The popup's ✕ closes it."
        }
        upToDate={app.upToDate}
        onUpToDateChange={app.pretendUpToDate}
        onStartOver={app.startOver}
      />
      <MiniWindow
        banner={app.bannerUp ? <MockBanner onClose={app.closeBanner} /> : undefined}
        settingsRow={<SettingsRow open={asPage && app.settingsOpen} onOpen={app.openSettings} />}
        page={
          asPage && app.settingsOpen ? (
            <SettingsPage tabs={layout === 'page-side' ? 'side' : 'top'}>{updates}</SettingsPage>
          ) : undefined
        }
        popup={!asPage && app.settingsOpen ? <SettingsPopup onClose={app.closeSettings}>{updates}</SettingsPopup> : undefined}
        onOpenChat={app.closeSettings}
      />
    </div>
  );
}
