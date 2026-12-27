import type { HostKind } from '../../../../../../../../lib/bridge.ts';
import { NewProjectStep } from './newProjectStep.ts';

// The New project dialog's step that adds a host of one kind (kind): Add a container, or Add
// a host for an SSH host (see AddHostStep), with its title and description given.
export class AddingHostStep extends NewProjectStep {
  readonly key: string;
  readonly kind: HostKind;
  private readonly titleWords: string;
  private readonly descriptionWords: string;

  constructor(kind: HostKind, title: string, description: string) {
    super();
    this.key = kind;
    this.kind = kind;
    this.titleWords = title;
    this.descriptionWords = description;
  }

  title() {
    return this.titleWords;
  }

  description() {
    return this.descriptionWords;
  }
}
