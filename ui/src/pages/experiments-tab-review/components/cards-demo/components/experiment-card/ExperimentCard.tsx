import { OutlineBadge } from '@/pages/experiments-tab-review/components/OutlineBadge';
import { ToggleSwitch } from '@/pages/experiments-tab-review/components/ToggleSwitch';
import { DemoStyles } from '@/pages/experiments-tab-review/lib/demoStyles';
import type { SampleExperiment } from '@/pages/experiments-tab-review/lib/SampleExperiment';
import { ExperimentPicture } from './components/ExperimentPicture';

// An experiment's card in option B (experiment): a picture of what it adds
// (ExperimentPicture), then its name with how near done it is in a badge (OutlineBadge),
// and its switch at the end (ToggleSwitch), on while the experiment is (on); what it
// does, what isn't done yet, and Send feedback, which opens a new issue about it on
// GitHub. Flipping its switch reports which and where it went through onSwitch.
//
// Its look: a white card with 6px corners, as the Updates tab's is, 12px in, the picture
// on the left and 16px from it the words, the name in 14px over 13px grey, the link in
// the link blue.
interface ExperimentCardProps {
  experiment: SampleExperiment;
  on: boolean;
  onSwitch: (id: string, on: boolean) => void;
}

export function ExperimentCard({ experiment, on, onSwitch }: ExperimentCardProps) {
  function handleSwitch(next: boolean) {
    onSwitch(experiment.id, next);
  }

  return (
    <article aria-label={experiment.name} className="flex gap-4 rounded-md bg-card p-3">
      <ExperimentPicture id={experiment.id} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <h3 className="text-label text-foreground">{experiment.name}</h3>
          <OutlineBadge label={experiment.stage} />
          <span className="ml-auto flex">
            <ToggleSwitch on={on} label={experiment.name} onSwitch={handleSwitch} />
          </span>
        </div>
        <p className="text-control text-pretty text-muted-foreground">{experiment.what}</p>
        <p className="text-control text-pretty text-muted-foreground">{experiment.missing}</p>
        <a href={DemoStyles.newIssueAbout(experiment.name)} className={`mt-auto self-start text-control ${DemoStyles.LINK}`}>
          Send feedback
        </a>
      </div>
    </article>
  );
}
