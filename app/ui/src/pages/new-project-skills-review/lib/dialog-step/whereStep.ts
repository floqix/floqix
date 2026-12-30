import { DialogStep } from './dialogStep';

// The step that asks where the project's sessions run.
export class WhereStep extends DialogStep {
  readonly key = 'where';

  title() {
    return 'New project';
  }

  description() {
    return 'Its sessions run in Floqix on your local machine, or in a container or on a host.';
  }
}
