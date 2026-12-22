import { useState } from 'react';
import { DemoBar } from '@/pages/experiments-tab-review/components/DemoBar';
import { ExperimentList } from '@/pages/experiments-tab-review/components/ExperimentList';
import { MiniWindow } from '@/pages/experiments-tab-review/components/MiniWindow';
import { ReportProblemLine } from '@/pages/experiments-tab-review/components/ReportProblemLine';
import { SettingsFrame, type SettingsTab } from '@/pages/experiments-tab-review/components/SettingsFrame';
import { TabHeading } from '@/pages/experiments-tab-review/components/TabHeading';
import { UpdatesTabCopy } from '@/pages/experiments-tab-review/components/UpdatesTabCopy';
import { ExperimentPicks } from '@/pages/experiments-tab-review/lib/experimentPicks';
import { SampleExperiments } from '@/pages/experiments-tab-review/lib/sampleExperiments';

// Option A: an Experiments tab under Updates, with a card of switches drawn as the
// Updates tab's card is, a row for each experiment, each on as soon as you turn it on.
export function ListDemo() {
  const [picks, setPicks] = useState(() => new ExperimentPicks());
  const [tab, setTab] = useState<SettingsTab>('experiments');

  function switchExperiment(id: string, on: boolean) {
    setPicks((current) => current.withSwitched(id, on));
  }

  function openTab(next: SettingsTab) {
    setTab(next);
  }

  function startOver() {
    setPicks(new ExperimentPicks());
    setTab('experiments');
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Turn on Board: a Board row comes into the sidebar, over Skills. Turn it off, and the row goes."
        onStartOver={startOver}
      />
      <MiniWindow board={picks.isOn(SampleExperiments.BOARD) ? 'plain' : undefined}>
        <SettingsFrame experiments open={tab} onOpen={openTab}>
          {tab === 'updates' ? (
            <UpdatesTabCopy />
          ) : (
            <section aria-label="Experiments" className="flex flex-col gap-3">
              <TabHeading title="Experiments">
                Features that aren't finished yet, to try before they're ready. Each is off until you turn it on,
                and may change, break or be taken out in a later version.
              </TabHeading>
              <ExperimentList picks={picks} onSwitch={switchExperiment} />
              <ReportProblemLine />
            </section>
          )}
        </SettingsFrame>
      </MiniWindow>
    </div>
  );
}
