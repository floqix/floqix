import { InstallStage } from './installStage.ts';

// Setting up the claude command, with claude install (see InstallStage).
export class SetUpStage extends InstallStage {
  readonly text = 'set-up';
  readonly pending = 'Set up the claude command';
  readonly running = 'Setting up the claude command';
  readonly done = 'Set up the claude command';
  override readonly command = 'claude install';
}
