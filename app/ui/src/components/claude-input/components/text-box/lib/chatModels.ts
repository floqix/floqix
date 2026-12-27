// Its imports come by their path rather than through @/, and with their extension, so
// the tests beside this file, which Node runs, can load it.
import type { ClaudeSettings, ModelChoice, ModelPick, SettingsInUse } from '../../../../../lib/bridge.ts';
import type { EffortLevel } from './interfaces/EffortLevel.ts';
import { EffortLevels } from './effortLevels.ts';

// What the pickers under a chat's text box show (see ModelPicker and EffortPicker), for the
// model and effort level picked in the box (pick): the models claude offers where the chat's
// claude works (choices), and the model and effort level the chat works with. As the user
// asked, they're true to what runs: while what the chat's claude last said it works with
// (inUse) is for the pick, they're what it said. Otherwise, as before its first message or
// once you've picked another, they're what the chat's next message goes with: the model and
// effort level picked, and for what's left unpicked, what Claude Code's settings give where
// the chat's claude works (defaults), which claude says (see ClaudeModels).
export class ChatModels {
  // claude's own name for its default model, which the model menu's Default stands for in
  // place of it (see current).
  private static readonly CLAUDE_DEFAULT = 'default';

  private readonly pick: ModelPick;
  private readonly choices: ModelChoice[];
  private readonly defaults?: ClaudeSettings;
  private readonly inUse?: SettingsInUse;

  // For the pick, with the models claude offers (choices), what Claude Code's settings give
  // (defaults), and what the chat's claude last said it works with (inUse), each left out
  // until claude has said.
  constructor(pick: ModelPick, choices: ModelChoice[], defaults?: ClaudeSettings, inUse?: SettingsInUse) {
    this.pick = pick;
    this.choices = choices;
    this.defaults = defaults;
    this.inUse = inUse;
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

  // The name of the model that Claude Code's settings give where the chat's claude works, for
  // Default: as the chat's claude said while it had none picked, or else as claude said
  // there; undefined until either has.
  defaultModel() {
    if (this.inUse && this.inUse.pick.model === undefined) return this.inUse.settings.model;
    return this.defaults?.model;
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
    const described = this.levelsOf(this.pick.model);
    if (described) return described;
    const known = said ?? this.inUse?.settings ?? this.defaults;
    return known?.effort === undefined ? [] : EffortLevels.ALL.map((level) => level.value);
  }

  // The effort level the chat works at, or undefined when none is known: the one its claude
  // said; or else the one CLAUDE_CODE_EFFORT_LEVEL sets, which outranks any picked; or else
  // the one picked, or the one Claude Code's settings give, or for a model that hasn't it,
  // the highest below it the model has, as Claude Code falls back.
  effort(): EffortLevel | undefined {
    const said = this.said();
    if (said) return said.effort === undefined ? undefined : EffortLevels.named(said.effort);
    const pinned = this.effortPinned() ? (this.inUse?.settings.effort ?? this.defaults?.effort) : undefined;
    if (pinned !== undefined) return EffortLevels.named(pinned);
    const wanted = this.pick.effort ?? this.defaults?.effort;
    return wanted === undefined ? undefined : EffortLevels.fallback(this.levels(), wanted);
  }

  // Whether the CLAUDE_CODE_EFFORT_LEVEL environment variable sets the effort level where the
  // chat's claude works, which outranks any level picked: as the chat's claude last said, or
  // else as claude said there.
  effortPinned() {
    return (this.inUse?.settings ?? this.defaults)?.effortPinned === true;
  }

  // What the chat's claude last said it works with, while that's for the model and effort
  // level picked now, or undefined.
  private said() {
    const { inUse, pick } = this;
    if (!inUse || inUse.pick.model !== pick.model || inUse.pick.effort !== pick.effort) return undefined;
    return inUse.settings;
  }

  // The effort levels of the model picked (model), as claude describes it: for Default, the
  // one Claude Code's settings give, which claude offers under its name, or else as its
  // default. Undefined for a model claude doesn't describe.
  private levelsOf(model?: string) {
    const choice = model === undefined ? (this.choices.find((each) => each.runs === this.defaultModel()) ?? this.choiceOf(ChatModels.CLAUDE_DEFAULT)) : this.choiceOf(model);
    return choice?.levels;
  }

  private choiceOf(model?: string) {
    return this.choices.find((choice) => choice.value === model);
  }
}
