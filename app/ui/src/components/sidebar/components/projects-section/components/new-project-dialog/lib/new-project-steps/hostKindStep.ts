import { NewProjectStep } from './newProjectStep.ts';

// The New project dialog's step that asks which kind of host to add for the project's
// sessions: a container or an SSH host.
export class HostKindStep extends NewProjectStep {
  readonly key = 'kind';

  title() {
    return 'Add a container or host';
  }

  description() {
    return 'How the app runs Claude there. You pick once, for each one you add.';
  }
}
