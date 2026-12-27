import { AddingHostStep } from './addingHostStep.ts';
import { HostKindStep } from './hostKindStep.ts';
import { MachineStep } from './machineStep.ts';
import { ProjectStep } from './projectStep.ts';

// The New project dialog's steps (see NewProjectStep), each made once, so the dialog tells
// the step it's on, and those it came through, by which they are.
export class NewProjectSteps {
  static readonly MACHINE = new MachineStep();
  static readonly KIND = new HostKindStep();
  static readonly CONTAINER = new AddingHostStep('container', 'Add a container', 'For your local machine, enter localhost. On a remote host, you run one command.');
  static readonly SSH_HOST = new AddingHostStep('ssh-host', 'Add a host', 'A Linux host, where Claude runs directly, as you, with its tools and files.');
  static readonly PROJECT = new ProjectStep();

  // The steps that add a host, one for each kind.
  static readonly ADDING_HOST: readonly AddingHostStep[] = [NewProjectSteps.CONTAINER, NewProjectSteps.SSH_HOST];
}
