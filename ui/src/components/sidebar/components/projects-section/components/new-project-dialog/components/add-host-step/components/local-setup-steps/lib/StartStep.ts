import type { SetupStepState } from '../../../../../lib/setupStepStyles.ts';

// One of the steps of getting the app's container running on the local machine, as Add a
// container shows it (see StartSteps): where it has got to, its line, and in a few words
// after it, what came of it (detail).
export interface StartStep {
  id: 'docker' | 'download' | 'start';
  state: SetupStepState;
  title: string;
  detail?: string;
  // How much of what it downloads has come, from 0 to 1, while it does.
  progress?: number;
  // What to do about what keeps it from going on.
  fix?: string;
}
