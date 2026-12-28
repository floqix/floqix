// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the model and effort level the mock claude applies (see MockClaudeCli), as
// claude says them when asked (see GetSettingsControlRequestHandler): those it was started
// with, by --model and --effort, or else those that its project's settings gave as it
// started, or else claude's own default and the level it was given, as claude said them in
// the run its turns come from; then those that the app switched it to, or one of claude's
// own commands that a turn of the mock's prints, such as /effort low, as claude switches
// when it runs one.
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
  // follows /effort to go back to the level Claude Code's settings give.
  private static readonly MODEL_COMMAND = 'model';
  private static readonly EFFORT_COMMAND = 'effort';
  private static readonly SETTINGS_EFFORT = 'auto';

  // The level it works at when none is set, as Claude Code's settings would give one.
  private readonly settingsEffort: string;
  private model: string;
  private effort: string;

  // For a mock claude started with args in a project whose settings say project, which works
  // at effort when neither sets a level.
  constructor(args: string[], project: ProjectModelSettings, effort: string) {
    this.settingsEffort = project.effortLevel ?? effort;
    this.model = MockModelSettings.idOf(MockModelSettings.valueOf(args, '--model') ?? project.model ?? 'default');
    this.effort = MockModelSettings.valueOf(args, '--effort') ?? this.settingsEffort;
  }

  // What it applies, as claude's answer to get_settings says it: the model by its ID, and
  // the effort level.
  applied() {
    return { model: this.model, effort: this.effort };
  }

  // Switches to the model named name, as set_model does, and resolves with its ID, as
  // claude answers it.
  setModel(name: string) {
    this.model = MockModelSettings.idOf(name);
    return this.model;
  }

  // Switches to the effort level effort, as apply_flag_settings does, or with none, back to
  // the one Claude Code's settings give.
  setEffort(effort?: string) {
    this.effort = effort ?? this.settingsEffort;
  }

  // A turn has printed what one of claude's own commands (command) printed, such as
  // /effort low, which switches as claude does once it has run it.
  commandRan({ command, args = '' }: LocalCommandRun) {
    const value = args.trim();
    if (value === '') return;
    if (command === MockModelSettings.MODEL_COMMAND) this.setModel(value);
    if (command === MockModelSettings.EFFORT_COMMAND) this.setEffort(value === MockModelSettings.SETTINGS_EFFORT ? undefined : value);
  }

  // The value that follows option in args, such as --effort's, or undefined when it isn't
  // there.
  private static valueOf(args: string[], option: string) {
    const index = args.indexOf(option);
    return index < 0 ? undefined : args[index + 1];
  }

  // The ID of the model named name, as claude applies it.
  private static idOf(name: string) {
    return MockModelSettings.ALIASES.get(name) ?? name;
  }
}
