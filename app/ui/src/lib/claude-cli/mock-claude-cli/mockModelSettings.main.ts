// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the model and effort level the mock claude applies (see MockClaudeCli), as
// claude says them when asked (see GetSettingsControlRequestHandler): those it was started
// with, by --model and --effort, or else those that its project's settings gave as it
// started, or else claude's own default and the level it was given, as claude said them in
// the run its turns come from; then those that the app switched it to, or one of claude's
// own commands that a turn of the mock's prints, such as /effort low, as claude switches
// when it runs one. A level that its project's settings set with CLAUDE_CODE_EFFORT_LEVEL
// outranks those until the variable is emptied, by the settings it was started with, in
// --settings, or those the app gives it as it runs. One that they lock outranks them all.
import type { LocalCommandRun } from '../../claude-client/interfaces/LocalCommandRun.main.ts';
import type { ProjectModelSettings } from './interfaces/ProjectModelSettings.main.ts';
import { RecordedTurns } from './recordedTurns.main.ts';

export class MockModelSettings {
  // The models that claude's aliases ran in December 2026, which claude says it applies by
  // their IDs. It says any other name as it's given, such as a model's ID.
  private static readonly ALIASES = new Map([
    ['default', RecordedTurns.MODEL],
    ['opus', 'claude-opus-5-5'],
    ['sonnet', 'claude-sonnet-5-5'],
    ['haiku', 'claude-haiku-5-5'],
    ['fable', 'claude-fable-5-2'],
  ]);

  // The commands of claude's own that switch the model and the effort level, and what
  // follows /effort to go to the model's default level.
  private static readonly MODEL_COMMAND = 'model';
  private static readonly EFFORT_COMMAND = 'effort';
  private static readonly DEFAULT_EFFORT = 'auto';

  // The level it works at when none is set, as the default of the model it runs; the one that
  // its project's settings lock; and the one that CLAUDE_CODE_EFFORT_LEVEL sets.
  private readonly defaultEffort: string;
  private readonly lockedEffort?: string;
  private effortVariable?: string;
  private model: string;
  private effort: string;

  // For a mock claude started with args in a project whose settings say project, which works
  // at effort when neither sets a level.
  constructor(args: string[], project: ProjectModelSettings, effort: string) {
    this.defaultEffort = effort;
    this.lockedEffort = project.lockedEffortLevel;
    this.setEffortVariable(MockModelSettings.effortVariableIn(args) ?? project.effortVariable ?? '');
    this.model = MockModelSettings.idOf(MockModelSettings.valueOf(args, '--model') ?? project.model ?? 'default');
    this.effort = MockModelSettings.valueOf(args, '--effort') ?? project.effortLevel ?? effort;
  }

  // What it applies, as claude's answer to get_settings says it: the model by its ID, and
  // the effort level.
  applied() {
    return { model: this.model, effort: this.lockedEffort ?? this.effortVariable ?? this.effort };
  }

  // The models it offers, each as claude describes it (models), but that while its project's
  // settings lock an effort level, those with levels have that one alone, as claude says it.
  offered(models: object[]) {
    if (this.lockedEffort === undefined) return models;
    return models.map((model) => ('supportedEffortLevels' in model ? { ...model, supportedEffortLevels: [this.lockedEffort] } : model));
  }

  // Switches to the model named name, as set_model does, and resolves with its ID, as
  // claude answers it.
  setModel(name: string) {
    this.model = MockModelSettings.idOf(name);
    return this.model;
  }

  // Switches to the effort level effort, as apply_flag_settings does, or with none, to the
  // model's default, whatever Claude Code's settings give.
  setEffort(effort?: string) {
    this.effort = effort ?? this.defaultEffort;
  }

  // Sets CLAUDE_CODE_EFFORT_LEVEL to the effort level effort, as an env setting does, or
  // empties it, for which claude does as if it weren't set.
  setEffortVariable(effort: string) {
    this.effortVariable = effort === '' ? undefined : effort;
  }

  // A turn has printed what one of claude's own commands (command) printed, such as
  // /effort low, which switches as claude does once it has run it: /effort switches nothing
  // while CLAUDE_CODE_EFFORT_LEVEL or a lock sets the level, as claude refuses it then.
  commandRan({ command, args = '' }: LocalCommandRun) {
    const value = args.trim();
    if (value === '') return;
    if (command === MockModelSettings.MODEL_COMMAND) this.setModel(value);
    const isRefused = (this.lockedEffort ?? this.effortVariable) !== undefined;
    if (command === MockModelSettings.EFFORT_COMMAND && !isRefused) this.setEffort(value === MockModelSettings.DEFAULT_EFFORT ? undefined : value);
  }

  // What the settings that args start it with, in --settings, set CLAUDE_CODE_EFFORT_LEVEL to,
  // or undefined when they don't set it.
  private static effortVariableIn(args: string[]) {
    // The app writes them (see SettingsFlag), as JSON, with an env setting when it sets any.
    const settings = JSON.parse(MockModelSettings.valueOf(args, '--settings') ?? '{}') as { env?: { CLAUDE_CODE_EFFORT_LEVEL?: string } };
    return settings.env?.CLAUDE_CODE_EFFORT_LEVEL;
  }

  // The value that follows option in args, such as --effort's, the last time it's there, as
  // claude takes only that one, or undefined when it isn't there.
  private static valueOf(args: string[], option: string) {
    const index = args.lastIndexOf(option);
    return index < 0 ? undefined : args[index + 1];
  }

  // The ID of the model named name, as claude applies it.
  private static idOf(name: string) {
    return MockModelSettings.ALIASES.get(name) ?? name;
  }
}
