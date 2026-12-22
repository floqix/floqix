import { useState } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { UpdateRow } from '@/components/settings-page/components/updates-tab/components/UpdateRow';
import { DemoBar } from '@/pages/in-development-review/components/DemoBar';
import { InDevelopmentTab } from '@/pages/in-development-review/components/InDevelopmentTab';
import { MiniWindow } from '@/pages/in-development-review/components/MiniWindow';
import { SettingsFrame, type SettingsTab } from '@/pages/in-development-review/components/SettingsFrame';
import { UpdatesTabCopy } from '@/pages/in-development-review/components/UpdatesTabCopy';
import { FeaturePicks } from '@/pages/in-development-review/lib/featurePicks';
import { SampleFeatures } from '@/pages/in-development-review/lib/sampleFeatures';
import { VersionClicks } from './lib/versionClicks';

// Option C: no copy has an In development tab until you click the version in the
// Updates tab seven times (VersionClicks), as Android's Developer options show only after
// seven taps on the build number. From the third click, the line under the version
// counts down the clicks left. The seventh brings the tab in under Updates and opens it,
// with Hide this tab at its foot, which turns every feature in it off and takes it away
// again.
export function HiddenTabDemo() {
  const [clicks, setClicks] = useState(() => new VersionClicks());
  const [picks, setPicks] = useState(() => new FeaturePicks());
  const [tab, setTab] = useState<SettingsTab>('updates');

  function countClick() {
    const next = clicks.clicked();
    setClicks(next);
    if (next.showsTab() && !clicks.showsTab()) setTab('in-development');
  }

  function switchFeature(id: string, on: boolean) {
    setPicks((current) => current.withSwitched(id, on));
  }

  function openTab(next: SettingsTab) {
    setTab(next);
  }

  function hideTab() {
    setClicks(new VersionClicks());
    setPicks(new FeaturePicks());
    setTab('updates');
  }

  function handleHide() {
    hideTab();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Floqix 1.4.0 seven times: the In development tab comes in under Updates. Hide this tab, at its foot, takes it away again."
        onStartOver={hideTab}
      />
      <MiniWindow board={picks.isOn(SampleFeatures.BOARD)}>
        <SettingsFrame inDevelopment={clicks.showsTab()} open={tab} onOpen={openTab}>
          {tab === 'updates' ? (
            <UpdatesTabCopy countdown={clicks.countdown()} onVersionClick={countClick} />
          ) : (
            <InDevelopmentTab picks={picks} onSwitch={switchFeature}>
              <div className="mt-5 flex flex-col overflow-hidden rounded-md bg-card py-1">
                <UpdateRow
                  label="Hide this tab"
                  detail="Turns every feature in it off and takes the tab out of Settings, until you click the version seven times again."
                  action={
                    <button type="button" onClick={handleHide} className={DIALOG_BUTTONS_SMALL.secondary}>
                      Hide
                    </button>
                  }
                />
              </div>
            </InDevelopmentTab>
          )}
        </SettingsFrame>
      </MiniWindow>
    </div>
  );
}
