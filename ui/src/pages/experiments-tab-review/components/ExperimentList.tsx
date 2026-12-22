import { UpdateRow } from '@/components/settings-page/components/updates-tab/components/UpdateRow';
import { ToggleSwitch } from '@/pages/experiments-tab-review/components/ToggleSwitch';
import type { ExperimentPicks } from '@/pages/experiments-tab-review/lib/experimentPicks';
import type { SampleExperiment } from '@/pages/experiments-tab-review/lib/SampleExperiment';
import { SampleExperiments } from '@/pages/experiments-tab-review/lib/sampleExperiments';

// The card of the sample experiments, drawn as the Updates tab's card is: a row for each
// (ExperimentRow), on for those picks has on. Flipping one's switch reports which and
// where it went through onSwitch. While locked, the switches keep their places but take
// no clicks, as option C has them until its main switch is on.
interface ExperimentListProps {
  picks: ExperimentPicks;
  locked?: boolean;
  onSwitch: (id: string, on: boolean) => void;
}

export function ExperimentList({ picks, locked = false, onSwitch }: ExperimentListProps) {
  return (
    <div className="flex flex-col overflow-hidden rounded-md bg-card py-1">
      {SampleExperiments.ALL.map((experiment, index) => (
        <ExperimentRow
          key={experiment.id}
          experiment={experiment}
          on={picks.isOn(experiment.id)}
          divided={index > 0}
          locked={locked}
          onSwitch={onSwitch}
        />
      ))}
    </div>
  );
}

// An experiment's row (experiment), as a row of the Updates tab's card (UpdateRow): its
// name over what it does in grey, and its switch on the right (ToggleSwitch), on while
// the experiment is (on), with the hairline over it when it follows another row
// (divided).
interface ExperimentRowProps {
  experiment: SampleExperiment;
  on: boolean;
  divided: boolean;
  locked: boolean;
  onSwitch: (id: string, on: boolean) => void;
}

function ExperimentRow({ experiment, on, divided, locked, onSwitch }: ExperimentRowProps) {
  function handleSwitch(next: boolean) {
    onSwitch(experiment.id, next);
  }

  return (
    <UpdateRow
      divided={divided}
      label={experiment.name}
      detail={experiment.what}
      action={<ToggleSwitch on={on} label={experiment.name} disabled={locked} onSwitch={handleSwitch} />}
    />
  );
}
