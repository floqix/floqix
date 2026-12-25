// A situation that a project's settings can be opened in, for the demos to show the limit on
// its concurrent sessions in (see SettingsDemo): the name you pick it by (label); whether the
// project is in a container (inContainer), where the limit works; the limit it had while local
// projects could have one (formerLimit), if any; and, for a project on the local machine, what
// to do to get a project that can have a limit (step), with the link that starts on it
// (action), and what the link would open (opens).
export class SettingsCase {
  // Why the setting is disabled, in every option's words.
  static readonly REASON = 'Only for projects in a container or on an SSH host. This project is on your local machine.';

  static readonly ALL = [
    new SettingsCase('Nothing set up', 'For a limit, turn on Containers and hosts in Settings, then create a project in one.', 'Open Settings', 'Settings, on its In development tab'),
    new SettingsCase('Adding turned on', 'For a limit, create a project in a container or on a host.', 'Add a container or host', 'New project, on Add a container or host'),
    new SettingsCase('Has a container', 'For a limit, create a project in your container.', 'New project', 'New project, where you pick the container'),
    new SettingsCase('Had a limit of 3', 'For a limit, create a project in your container.', 'New project', 'New project, where you pick the container', 3),
    new SettingsCase('In a container', '', '', '', undefined, true),
  ];

  readonly label: string;
  readonly step: string;
  readonly action: string;
  readonly opens: string;
  readonly formerLimit: number | undefined;
  readonly inContainer: boolean;

  private constructor(label: string, step: string, action: string, opens: string, formerLimit?: number, inContainer = false) {
    this.label = label;
    this.step = step;
    this.action = action;
    this.opens = opens;
    this.formerLimit = formerLimit;
    this.inContainer = inContainer;
  }

  // What became of the limit the project had, or undefined when it had none.
  formerLimitNote() {
    return this.formerLimit === undefined ? undefined : `Its limit of ${this.formerLimit} no longer applies.`;
  }
}
