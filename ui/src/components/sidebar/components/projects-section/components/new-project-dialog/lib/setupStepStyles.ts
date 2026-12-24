// Where a step of a setup has got to, such as one of a Linux host's (see HostSetupSteps):
// not started; under way; done, or found already there, which needed nothing done; waiting
// on the user; done, with something the user should know; or stopped on a problem.
export type SetupStepState = 'pending' | 'running' | 'done' | 'found' | 'needs' | 'warning' | 'failed';

// How a step's line looks by where it has got to, beside its mark (StepStatusIcon), in
// every setup New project shows: grey before it starts, medium-weight while it runs, and
// medium-weight in the amber or red of what it asks of you. Kept whole for Tailwind to
// find.
export class SetupStepStyles {
  static readonly TITLE: Record<SetupStepState, string> = {
    pending: 'text-muted-foreground',
    running: 'font-medium text-foreground',
    done: 'text-foreground',
    found: 'text-foreground',
    needs: 'font-medium text-needs-input',
    warning: 'font-medium text-caution-heading',
    failed: 'font-medium text-destructive-heading',
  };
}
