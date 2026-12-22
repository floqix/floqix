import { useState } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { UpdateRow } from '@/components/settings-page/components/updates-tab/components/UpdateRow';
import { DemoBar } from '@/pages/experiments-tab-review/components/DemoBar';
import { ExperimentList } from '@/pages/experiments-tab-review/components/ExperimentList';
import { MiniWindow } from '@/pages/experiments-tab-review/components/MiniWindow';
import { ReportProblemLine } from '@/pages/experiments-tab-review/components/ReportProblemLine';
import { SettingsFrame, type SettingsTab } from '@/pages/experiments-tab-review/components/SettingsFrame';
import { TabHeading } from '@/pages/experiments-tab-review/components/TabHeading';
import { UpdatesTabCopy } from '@/pages/experiments-tab-review/components/UpdatesTabCopy';
import { ExperimentPicks } from '@/pages/experiments-tab-review/lib/experimentPicks';
import { SampleExperiments } from '@/pages/experiments-tab-review/lib/sampleExperiments';
import { VersionClicks } from './lib/versionClicks';

// Option D: Settings has no Experiments tab until you click the version in the Updates
// tab seven times (VersionClicks), as Android's Developer options show only after seven
// taps on the build number. From the third click, the line under the version counts down
// the clicks left. The seventh brings the tab in under Updates and opens it: the card of
// switches from option A, and at its foot Hide experiments, which turns them all off and
// takes the tab away again.
export function HiddenTabDemo() {
  const [clicks, setClicks] = useState(() => new VersionClicks());
  const [picks, setPicks] = useState(() => new ExperimentPicks());
  const [tab, setTab] = useState<SettingsTab>('updates');

  function countClick() {
    const next = clicks.clicked();
    setClicks(next);
    if (next.showsExperiments() && !clicks.showsExperiments()) setTab('experiments');
  }

  function switchExperiment(id: string, on: boolean) {
    setPicks((current) => current.withSwitched(id, on));
  }

  function openTab(next: SettingsTab) {
    setTab(next);
  }

  function hideExperiments() {
    setClicks(new VersionClicks());
    setPicks(new ExperimentPicks());
    setTab('updates');
  }

  function handleHide() {
    hideExperiments();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Floqix 1.4.0 seven times: the Experiments tab comes in under Updates. Hide experiments, at its foot, takes it away again."
        onStartOver={hideExperiments}
      />
      <MiniWindow board={picks.isOn(SampleExperiments.BOARD) ? 'plain' : undefined}>
        <SettingsFrame experiments={clicks.showsExperiments()} open={tab} onOpen={openTab}>
          {tab === 'updates' ? (
            <UpdatesTabCopy countdown={clicks.countdown()} onVersionClick={countClick} />
          ) : (
            <section aria-label="Experiments" className="flex flex-col gap-3">
              <TabHeading title="Experiments">
                Features that aren't finished yet, to try before they're ready. Each is off until you turn it on,
                and may change, break or be taken out in a later version.
              </TabHeading>
              <ExperimentList picks={picks} onSwitch={switchExperiment} />
              <ReportProblemLine />
              <div className="mt-5 flex flex-col overflow-hidden rounded-md bg-card py-1">
                <UpdateRow
                  label="Hide experiments"
                  detail="Turns every experiment off and takes this tab out of Settings, until you click the version seven times again."
                  action={
                    <button type="button" onClick={handleHide} className={DIALOG_BUTTONS_SMALL.secondary}>
                      Hide
                    </button>
                  }
                />
              </div>
            </section>
          )}
        </SettingsFrame>
      </MiniWindow>
    </div>
  );
}
