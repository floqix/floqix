import { useState } from 'react';
import { DemoBar } from '@/pages/experiments-tab-review/components/DemoBar';
import { MiniWindow } from '@/pages/experiments-tab-review/components/MiniWindow';
import { SettingsFrame, type SettingsTab } from '@/pages/experiments-tab-review/components/SettingsFrame';
import { TabHeading } from '@/pages/experiments-tab-review/components/TabHeading';
import { UpdatesTabCopy } from '@/pages/experiments-tab-review/components/UpdatesTabCopy';
import { ExperimentPicks } from '@/pages/experiments-tab-review/lib/experimentPicks';
import { SampleExperiments } from '@/pages/experiments-tab-review/lib/sampleExperiments';
import { ExperimentCard } from './components/experiment-card/ExperimentCard';

// Option B: an Experiments tab under Updates with a card for each experiment
// (ExperimentCard), which shows what it adds and how far along it is, and an Experiment
// tag on what a switch brings into the app, such as the sidebar's Board row.
export function CardsDemo() {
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
        hint="Turn on Board: a Board row comes into the sidebar with an Experiment tag. Send feedback opens a new issue about that experiment on GitHub."
        onStartOver={startOver}
      />
      <MiniWindow board={picks.isOn(SampleExperiments.BOARD) ? 'tagged' : undefined}>
        <SettingsFrame experiments open={tab} onOpen={openTab}>
          {tab === 'updates' ? (
            <UpdatesTabCopy />
          ) : (
            <section aria-label="Experiments" className="flex flex-col gap-3">
              <TabHeading title="Experiments">
                Features that aren't finished yet, to try before they're ready. Each says how far along it is and
                what's still missing, and may change, break or be taken out in a later version.
              </TabHeading>
              <div className="flex flex-col gap-2">
                {SampleExperiments.ALL.map((experiment) => (
                  <ExperimentCard
                    key={experiment.id}
                    experiment={experiment}
                    on={picks.isOn(experiment.id)}
                    onSwitch={switchExperiment}
                  />
                ))}
              </div>
            </section>
          )}
        </SettingsFrame>
      </MiniWindow>
    </div>
  );
}
