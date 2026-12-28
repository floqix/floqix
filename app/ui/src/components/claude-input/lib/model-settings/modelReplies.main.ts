// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what claude's answers say of the model it works with and the models it offers,
// to its get_settings and initialize requests (see ModelSettings in
// modelSettings.main.ts, and TabClaude in tabClaude.main.ts).
import type { ClaudeSettings, ModelChoice, ModelPick } from '../../../../lib/bridge.ts';
import { ModelName } from '../modelName.main.ts';
import type { InitializeReply } from '../../../../lib/claude-client/interfaces/InitializeReply.main.ts';
import type { SettingsReply } from '../../../../lib/claude-client/interfaces/SettingsReply.main.ts';
import type { JsonObject } from '../../../../lib/interfaces/JsonObject.ts';

export class ModelReplies {
  // The environment variable that sets the effort level, which outranks a level picked in a
  // session, as Claude Code says of it.
  private static readonly EFFORT_VARIABLE = 'CLAUDE_CODE_EFFORT_LEVEL';

  // The environment variable that names the model, which outranks the one that Claude Code's
  // settings files name, but not one picked in a session.
  private static readonly MODEL_VARIABLE = 'ANTHROPIC_MODEL';

  // claude's own name for its default model.
  private static readonly DEFAULT_MODEL = 'default';

  // The model and effort level from claude's answer to get_settings (reply): { model,
  // effort, effortPinned }, the model by its name (see ModelName.of), the effort as claude
  // names it ('low', 'medium', 'high', 'xhigh' or 'max'), or left out when the model has
  // no effort levels, and whether CLAUDE_CODE_EFFORT_LEVEL sets the effort, either in Claude
  // Code's settings or in the environment claude starts in, as far as the app can tell (env;
  // see ModelSettings.environmentOf), which outranks any level picked. Undefined when the
  // answer doesn't name a model.
  static settingsOf(reply?: SettingsReply, env: NodeJS.ProcessEnv = process.env) {
    const applied = reply?.applied;
    if (typeof applied?.model !== 'string') return undefined;
    const effortPinned = Boolean(env[ModelReplies.EFFORT_VARIABLE]) || ModelReplies.variableOf(ModelReplies.EFFORT_VARIABLE, reply) !== undefined;
    const settings: ClaudeSettings = { model: ModelName.of(applied.model), ...(applied.effort ? { effort: applied.effort } : {}), effortPinned };
    return settings;
  }

  // The model and effort level claude applies, from its answer to get_settings (reply), by
  // the names claude gives them, such as 'claude-opus-5-5' and 'max', each left out when it
  // names none, for telling whether one of its own commands switched them (see
  // SettingsSwitcher.inUse).
  static appliedOf(reply?: SettingsReply): ModelPick {
    const model = reply?.applied?.model;
    const effort = reply?.applied?.effort;
    return { ...(typeof model === 'string' ? { model } : {}), ...(typeof effort === 'string' ? { effort } : {}) };
  }

  // The model that Claude Code's settings give a chat that has picked none, by the name
  // claude's setModel takes, such as 'opus[1m]', from claude's answer to get_settings (reply):
  // the one that ANTHROPIC_MODEL names there, or else the one they name themselves, or else
  // claude's own default. Of an ANTHROPIC_MODEL that only the environment claude runs in sets,
  // which outranks the one they name themselves, the answer says nothing (see
  // SettingsSwitcher.leaveSavedModel).
  static settingsModelOf(reply?: SettingsReply) {
    const model = reply?.effective?.model;
    return ModelReplies.variableOf(ModelReplies.MODEL_VARIABLE, reply) ?? (typeof model === 'string' ? model : ModelReplies.DEFAULT_MODEL);
  }

  // The ID of the model that claude runs for name, as its --model takes one, such as
  // 'claude-opus-5-5' for opus, as its answer to initialize (reply) says, or name itself when
  // claude doesn't offer it by that name, such as an ID.
  static idOf(name: string, reply?: InitializeReply) {
    return ModelReplies.choicesOf(reply).find((choice) => choice.value === name)?.resolvedModel ?? name;
  }

  // What Claude Code's settings set the environment variable name to, from claude's answer to
  // get_settings (reply), or undefined when they don't set it, or set it to nothing.
  private static variableOf(name: string, reply?: SettingsReply) {
    const value = reply?.effective?.env?.[name];
    return typeof value === 'string' && value !== '' ? value : undefined;
  }

  // The models claude offers, from its answer to initialize (reply), each as a ModelChoice,
  // in claude's order, leaving out any it doesn't describe as a model. The older ones are
  // those claude marks to fold away (overflow), or, from a claude that marks none, those it
  // names by their full IDs rather than an alias, such as claude-opus-4-8 rather than opus,
  // as it lists the aliases first.
  static choicesOf(reply?: InitializeReply): ModelChoice[] {
    const models = Array.isArray(reply?.models) ? reply.models : [];
    const marksOlder = models.some((model) => typeof model === 'object' && model !== null && 'overflow' in model);
    return models.flatMap((model) => {
      const choice = ModelReplies.choiceOf(model, marksOlder);
      return choice ? [choice] : [];
    });
  }

  // A model claude offers, as its answer to initialize describes it (model): its value and
  // name for people (displayName), which it must have, what it's for, the model it runs
  // (resolvedModel), its effort levels (supportedEffortLevels), and whether it's an older
  // one, which claude marks with overflow when it marks any (marksOlder).
  private static choiceOf(model: unknown, marksOlder: boolean) {
    if (typeof model !== 'object' || model === null) return undefined;
    // What claude says comes in as JSON: each field is checked below before it's used.
    const { value, displayName, description, resolvedModel, supportedEffortLevels, overflow } = model as JsonObject;
    if (typeof value !== 'string' || value === '' || typeof displayName !== 'string') return undefined;
    const choice: ModelChoice = {
      value,
      name: displayName,
      runs: typeof resolvedModel === 'string' ? ModelName.of(resolvedModel) : displayName,
      resolvedModel: typeof resolvedModel === 'string' ? resolvedModel : value,
      description: typeof description === 'string' ? description : '',
      levels: Array.isArray(supportedEffortLevels) ? supportedEffortLevels.filter((level) => typeof level === 'string') : [],
      older: marksOlder ? overflow === true : value.startsWith('claude-'),
    };
    return choice;
  }
}
