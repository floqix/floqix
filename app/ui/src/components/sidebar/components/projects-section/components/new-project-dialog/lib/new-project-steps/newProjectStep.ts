import type { Host } from '../../../../../../../../lib/bridge.ts';

// A step of the New project dialog (see NewProjectDialog), which has one of each, made once
// (see NewProjectSteps): the dialog's title and description on it, which can name the host
// the project is on (host), and a name for it that's its own (key), which React tells the
// steps apart by.
export abstract class NewProjectStep {
  abstract readonly key: string;

  abstract title(host?: Host): string;

  abstract description(host?: Host): string;
}
