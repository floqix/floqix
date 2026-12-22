import { useState } from 'react';
import { UpdateRow } from '@/components/settings-page/components/updates-tab/components/UpdateRow';
import { DemoBar } from '@/pages/experiments-tab-review/components/DemoBar';
import { ExperimentList } from '@/pages/experiments-tab-review/components/ExperimentList';
import { MiniWindow } from '@/pages/experiments-tab-review/components/MiniWindow';
import { ReportProblemLine } from '@/pages/experiments-tab-review/components/ReportProblemLine';
import { SettingsFrame, type SettingsTab } from '@/pages/experiments-tab-review/components/SettingsFrame';
import { TabHeading } from '@/pages/experiments-tab-review/components/TabHeading';
import { ToggleSwitch } from '@/pages/experiments-tab-review/components/ToggleSwitch';
import { UpdatesTabCopy } from '@/pages/experiments-tab-review/components/UpdatesTabCopy';
import { ExperimentPicks } from '@/pages/experiments-tab-review/lib/experimentPicks';
import { SampleExperiments } from '@/pages/experiments-tab-review/lib/sampleExperiments';

// Option C: an Experiments tab under Updates whose card starts with one switch, Try
// experiments. Until it's on, the experiments' switches under it take no clicks and
// every experiment is off. Turning it off again turns them all off at once, and keeps
// which you had on, for when it's back on.
export function MainSwitchDemo() {
  const [trying, setTrying] = useState(false);
  const [picks, setPicks] = useState(() => new ExperimentPicks());
  const [tab, setTab] = useState<SettingsTab>('experiments');

  function switchTrying(on: boolean) {
    setTrying(on);
  }

  function switchExperiment(id: string, on: boolean) {
    setPicks((current) => current.withSwitched(id, on));
  }

  function openTab(next: SettingsTab) {
    setTab(next);
  }

  function startOver() {
    setTrying(false);
    setPicks(new ExperimentPicks());
    setTab('experiments');
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Turn on Try experiments, then Board. Turn Try experiments off: the Board row goes, and comes back when you turn it on again."
        onStartOver={startOver}
      />
      <MiniWindow board={trying && picks.isOn(SampleExperiments.BOARD) ? 'plain' : undefined}>
        <SettingsFrame experiments open={tab} onOpen={openTab}>
          {tab === 'updates' ? (
            <UpdatesTabCopy />
          ) : (
            <section aria-label="Experiments" className="flex flex-col gap-3">
              <TabHeading title="Experiments">Features that aren't finished yet, to try before they're ready.</TabHeading>
              <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
                <UpdateRow
                  label="Try experiments"
                  detail="They may change, break or be taken out in a later version. Turning this off turns them all off, and remembers which you had on."
                  action={<ToggleSwitch on={trying} label="Try experiments" onSwitch={switchTrying} />}
                />
              </div>
              <ExperimentList picks={picks} locked={!trying} onSwitch={switchExperiment} />
              <ReportProblemLine />
            </section>
          )}
        </SettingsFrame>
      </MiniWindow>
    </div>
  );
}
