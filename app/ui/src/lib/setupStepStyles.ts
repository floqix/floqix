import type { TitleStyleBySetupStepState } from './interfaces/TitleStyleBySetupStepState.ts';

// Where something the app does by itself in setting a host up has got to (see StepLine): not
// started; under way; done, or found already there, which needed nothing done; waiting on the
// user; or stopped on a problem.
export type SetupStepState = 'pending' | 'running' | 'done' | 'found' | 'needs' | 'failed';

// How a step's line looks by where it has got to, beside its icon (StepStatusIcon): grey
// before it starts, medium-weight while it runs, and medium-weight in the amber or red of
// what it asks of you. Kept whole for Tailwind to find.
export class SetupStepStyles {
  static readonly TITLE: TitleStyleBySetupStepState = {
    pending: 'text-muted-foreground',
    running: 'font-medium text-foreground',
    done: 'text-foreground',
    found: 'text-foreground',
    needs: 'font-medium text-needs-input',
    failed: 'font-medium text-destructive-heading',
  };
}
