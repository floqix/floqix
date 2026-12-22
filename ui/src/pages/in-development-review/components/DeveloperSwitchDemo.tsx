import { useState } from 'react';
import { UpdateRow } from '@/components/settings-page/components/updates-tab/components/UpdateRow';
import { DemoBar } from '@/pages/in-development-review/components/DemoBar';
import { InDevelopmentTab } from '@/pages/in-development-review/components/InDevelopmentTab';
import { MiniWindow } from '@/pages/in-development-review/components/MiniWindow';
import { SettingsFrame, type SettingsTab } from '@/pages/in-development-review/components/SettingsFrame';
import { ToggleSwitch } from '@/pages/in-development-review/components/ToggleSwitch';
import { UpdatesTabCopy } from '@/pages/in-development-review/components/UpdatesTabCopy';
import { FeaturePicks } from '@/pages/in-development-review/lib/featurePicks';
import { SampleFeatures } from '@/pages/in-development-review/lib/sampleFeatures';

// Option B: every copy has a Features in development switch in the Updates tab, under
// Early development, off at first. Turning it on brings the In development tab in under
// Updates. Turning it off takes the tab away and turns every feature in it off, keeping
// which ones you had on for when it's back on.
export function DeveloperSwitchDemo() {
  const [developing, setDeveloping] = useState(false);
  const [picks, setPicks] = useState(() => new FeaturePicks());
  const [tab, setTab] = useState<SettingsTab>('updates');
  const open = developing ? tab : 'updates';

  function switchDeveloping(on: boolean) {
    setDeveloping(on);
  }

  function switchFeature(id: string, on: boolean) {
    setPicks((current) => current.withSwitched(id, on));
  }

  function openTab(next: SettingsTab) {
    setTab(next);
  }

  function startOver() {
    setDeveloping(false);
    setPicks(new FeaturePicks());
    setTab('updates');
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Turn on Features in development: the In development tab comes in under Updates. Turn on Board there, then turn Features in development off again."
        onStartOver={startOver}
      />
      <MiniWindow board={developing && picks.isOn(SampleFeatures.BOARD)}>
        <SettingsFrame inDevelopment={developing} open={open} onOpen={openTab}>
          {open === 'updates' ? (
            <UpdatesTabCopy
              developerRow={
                <UpdateRow
                  divided
                  label="Features in development"
                  detail="For working on Floqix: adds a tab of features still being built. Turning this off turns them all off."
                  action={<ToggleSwitch on={developing} label="Features in development" onSwitch={switchDeveloping} />}
                />
              }
            />
          ) : (
            <InDevelopmentTab picks={picks} onSwitch={switchFeature} />
          )}
        </SettingsFrame>
      </MiniWindow>
    </div>
  );
}
