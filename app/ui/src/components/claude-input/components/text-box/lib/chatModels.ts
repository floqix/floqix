// Its imports come by their path rather than through @/, and with their extension, so
// the tests beside this file, which Node runs, can load it.
import type { ClaudeSettings, ModelChoice, ModelPick, SettingsInUse } from '../../../../../lib/bridge.ts';
import { EffortLevels } from './effortLevels.ts';
import type { ChatModelsOptions } from './interfaces/ChatModelsOptions.ts';

// What the pickers under a chat's text box show (see ModelPicker and EffortPicker), for the
// model and effort level picked in the box (pick): the models claude offers where the chat's
// claude works (choices), and the model and effort level the chat works with. As the user
// asked, they're true to what runs: while what claude said the chat works with (inUse) is for
// the pick, they're what it said. Otherwise, as before the chat's first message or once
// you've picked another, they're what the chat's next message goes with: the model and effort
// level picked, and for what's left unpicked, what Claude Code's settings give where the
// chat's claude works (defaults, and unpickedEffort for the model picked), which claude says
// (see ClaudeModels).
export class ChatModels {
  // claude's own name for its default model, which the model menu's Default stands for in
  // place of it (see current).
  private static readonly CLAUDE_DEFAULT = 'default';

  private readonly pick: ModelPick;
  private readonly choices: ModelChoice[];
  private readonly defaults?: ClaudeSettings;
  private readonly unpickedEffort?: string;
  private readonly isEffortLocked: boolean;
  private readonly inUse?: SettingsInUse;

  // For the pick, with what claude has said (see ChatModelsOptions).
  constructor(pick: ModelPick, { choices = [], defaults, unpickedEffort, effortLocked = false, inUse }: ChatModelsOptions = {}) {
    this.pick = pick;
    this.choices = choices;
    this.defaults = defaults;
    this.unpickedEffort = unpickedEffort;
    this.isEffortLocked = effortLocked;
    this.inUse = inUse;
  }

  // Whether what a chat's claude said it works with (inUse) is for the model and effort level
  // picked now (pick).
  static isFor(pick: ModelPick, inUse?: SettingsInUse) {
    return inUse !== undefined && inUse.pick.model === pick.model && inUse.pick.effort === pick.effort;
  }

  // Whether claude has said anything to show yet, which it never does where it isn't
  // installed, and then the pickers show nothing.
  known() {
    return this.defaults !== undefined || this.inUse !== undefined;
  }

  // The model picked, by the name claude's --model takes, or undefined for Default.
  picked() {
    return this.pick.model;
  }

  // The name of the model the chat works with, such as "Opus 5.5": the one its claude said;
  // or else the one picked, by the name of the model claude runs for it, or by the name it
  // was picked by when claude doesn't offer it, such as a model picked before claude stopped
  // offering it; or for Default, the one Claude Code's settings give.
  model() {
    const said = this.said();
    if (said) return said.model;
    if (this.pick.model === undefined) return this.defaultModel() ?? 'Default';
    return this.choiceOf(this.pick.model)?.runs ?? this.pick.model;
  }

  // The name of the model that writes Claude's answer now, while that's another than the one
  // the chat works with, as once claude has fallen back to another for the answer because the
  // one it works with failed; or else undefined.
  writer() {
    return this.said() ? this.inUse?.writer : undefined;
  }

  // The name of the model that Claude Code's settings give where the chat's claude works, for
  // Default: as claude said there, or else as the chat's claude says while it has none picked;
  // undefined until either has.
  defaultModel() {
    if (this.defaults) return this.defaults.model;
    return this.inUse?.pick.model === undefined ? this.inUse?.settings.model : undefined;
  }

  // The current models claude offers, its aliases for them, such as opus and sonnet, but
  // for its own default, which the model menu's Default stands for (see the top of
  // ModelPicker).
  current() {
    return this.choices.filter((choice) => !choice.older && choice.value !== ChatModels.CLAUDE_DEFAULT);
  }

  // The older models claude offers, which the model menu folds away.
  older() {
    return this.choices.filter((choice) => choice.older);
  }

  // Whether model, as picked, is one of the older models.
  isOlder(model?: string) {
    return this.choiceOf(model)?.older === true;
  }

  // The effort levels of the model the chat works with, low to high, by the names claude's
  // --effort takes: none for a model without them, as the chat's claude says while it works
  // with one, and claude describes; and for a model claude doesn't describe, as before it has
  // said what it offers, every level while one is set, as claude falls back from any the
  // model hasn't (see EffortLevels.fallback).
  levels(): string[] {
    const said = this.said();
    if (said && said.effort === undefined) return [];
    const described = this.describedLevels();
    if (described) return described;
    const known = said ?? this.inUse?.settings ?? this.defaults;
    return known?.effort === undefined ? [] : EffortLevels.ALL.map((level) => level.value);
  }

  // The effort level the chat works at, or undefined when none is known: the one its claude
  // said; or else the one picked, unless the level is locked, or the one Claude Code's settings
  // give, or for a model that hasn't it, the highest below it the model has, as Claude Code
  // falls back.
  effort() {
    const said = this.said();
    if (said) return said.effort === undefined ? undefined : EffortLevels.named(said.effort);
    const picked = this.isEffortLocked ? undefined : this.pick.effort;
    const wanted = picked ?? this.unpickedEffort ?? this.defaults?.effort;
    return wanted === undefined ? undefined : EffortLevels.fallback(this.levels(), wanted);
  }

  // The effort level that Claude Code's settings give for the model picked, which a new session
  // with it starts at while no other default is set in the app (see DefaultEffortPicker): the
  // one the chat's claude said, while the chat has picked none, or else the one that claude said
  // where it works; undefined until either has.
  claudeCodeEffort() {
    const said = this.pick.effort === undefined ? this.said() : undefined;
    const level = said?.effort ?? this.unpickedEffort;
    return level === undefined ? undefined : EffortLevels.named(level);
  }

  // Whether the effort level stays the same where the chat's claude works, whichever is picked,
  // as an organization's managed settings can have it.
  effortLocked() {
    return this.isEffortLocked;
  }

  // What the chat's claude last said it works with, while that's for the model and effort
  // level picked now, or undefined.
  private said() {
    return ChatModels.isFor(this.pick, this.inUse) ? this.inUse?.settings : undefined;
  }

  // The effort levels of the model the chat works with, as claude describes it, by the model's
  // name, or else as the one picked, or its default. Undefined for a model claude doesn't
  // describe.
  private describedLevels() {
    const model = this.model();
    const choice = this.choices.find((each) => each.runs === model) ?? this.choiceOf(this.pick.model ?? ChatModels.CLAUDE_DEFAULT);
    return choice?.levels;
  }

  private choiceOf(model?: string) {
    return this.choices.find((choice) => choice.value === model);
  }
}
