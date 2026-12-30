import { CopyStates } from '../copy-state/copyStates';
import type { ProjectCopy } from '../interfaces/ProjectCopy';
import { SampleLibrary } from '../library/sampleLibrary';
import { SampleProjects } from '../sampleProjects';
import { DemoScenario } from './demoScenario';

// The settings of storefront, where one skill is out of sync, another couldn't be copied, and a
// third, which it doesn't have, has lost its folder.
export class SettingsScenario extends DemoScenario {
  readonly label = 'Project settings';
  readonly library = SampleLibrary.ONE_GONE;
  readonly project = SampleProjects.STOREFRONT;
  override readonly isNew = false;
  override readonly copies = new Map<string, ProjectCopy>([
    ...this.project.picks.map((id): [string, ProjectCopy] => [id, { state: CopyStates.SYNCED, syncedAt: DemoScenario.daysAgo(1) }]),
    ...SampleLibrary.ids('code-review').map((id): [string, ProjectCopy] => [id, { state: CopyStates.OUT_OF_SYNC, syncedAt: DemoScenario.daysAgo(6) }]),
    ...SampleLibrary.ids('release-notes').map((id): [string, ProjectCopy] => [id, { state: CopyStates.COULDNT_SYNC }]),
  ]);
}
