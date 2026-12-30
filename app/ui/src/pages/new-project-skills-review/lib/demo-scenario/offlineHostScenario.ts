import { CopyStates } from '../copy-state/copyStates';
import type { ProjectCopy } from '../interfaces/ProjectCopy';
import { SampleLibrary } from '../library/sampleLibrary';
import { SampleHosts } from '../sampleHosts';
import { SampleProjects } from '../sampleProjects';
import { DemoScenario } from './demoScenario';

// The settings of ml-training, on an SSH host that the app can't reach now.
export class OfflineHostScenario extends DemoScenario {
  readonly label = 'Host offline';
  readonly library = SampleLibrary.FEW;
  readonly project = SampleProjects.ML_TRAINING;
  override readonly isNew = false;
  override readonly hosts = SampleHosts.ONE_OFFLINE;
  override readonly copies = new Map<string, ProjectCopy>(
    this.project.picks.map((id): [string, ProjectCopy] => [id, { state: CopyStates.OFFLINE, syncedAt: DemoScenario.daysAgo(5) }]),
  );
}
