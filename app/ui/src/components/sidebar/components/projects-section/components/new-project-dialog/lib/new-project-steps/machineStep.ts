import { NewProjectStep } from './newProjectStep.ts';

// The New project dialog's step that asks where the project's sessions run.
export class MachineStep extends NewProjectStep {
  readonly key = 'machine';

  title() {
    return 'New project';
  }

  description() {
    return 'Its sessions run in Floqix on your local machine, or in a container or on a host.';
  }
}
