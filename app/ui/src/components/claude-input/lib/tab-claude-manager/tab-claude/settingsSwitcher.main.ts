// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the permission mode, model and effort level that the claude a chat works with
// (see TabClaude in tabClaude.main.ts) works with now; switching it, as it runs, to those
// each message goes with; and what it says it works with, which one of its own commands,
// such as /effort max, may have switched (see inUse).
import crypto from 'node:crypto';
import type { ModelPick, SettingsInUse } from '../../../../../lib/bridge.ts';
import type { LocalCommandRun } from '../../../../../lib/claude-client/interfaces/LocalCommandRun.main.ts';
import type { SwitchableClaude } from './interfaces/SwitchableClaude.main.ts';
import type { RootReportingHost } from './interfaces/RootReportingHost.main.ts';
import { ModelReplies } from '../../model-settings/modelReplies.main.ts';
import { ModelSettings } from '../../model-settings/modelSettings.main.ts';
import { ModelPicks } from '../../modelPicks.main.ts';
import { PermissionModes } from '../../permission-mode/permissionModes.ts';

export class SettingsSwitcher {
  // What the chat is told of a message that goes in Bypass Permissions, which claude
  // doesn't allow as root, on a host where it runs as root.
  private static readonly NO_BYPASS_AS_ROOT = "Claude Code doesn't allow Bypass Permissions as root, which it runs as on this host. Pick another permission mode, then send the message again.";

  // claude's own commands that switch the model it works with and its effort level, by the
  // names claude gives them, and what follows each to leave it to Claude Code's settings
  // again: /model default and /effort auto.
  private static readonly MODEL_COMMAND = 'model';
  private static readonly EFFORT_COMMAND = 'effort';
  private static readonly SETTINGS_MODEL = 'default';
  private static readonly SETTINGS_EFFORT = 'auto';

  private readonly claude: SwitchableClaude;
  private readonly host: RootReportingHost | undefined;
  // The permission mode as claude names it (see claudeMode), as it last said.
  private currentMode: string;
  // The model and effort level, as picked for the chat's messages, each left out while it's
  // left to Claude Code's settings (see switchPick), or as one of claude's own commands
  // switched them (see inUse).
  private currentPick: ModelPick;
  // The model and effort level claude applied as it last said (see inUse), by the names it
  // gives them (see ModelReplies.appliedOf), to tell what a command of its own switched.
  private applied?: ModelPick;
  // The last of claude's own commands that it has run since it was last asked (see inUse).
  private command?: LocalCommandRun;
  // claude saying what it works with once it had run one of its own commands (see inUse),
  // which a switch for a message waits for (see switchPick).
  private reading?: Promise<unknown>;

  // For claude, on host or on the local machine, which starts in the permission mode mode, as
  // claude names it, with the model and effort level picked (pick).
  constructor(claude: SwitchableClaude, mode: string, pick: ModelPick, host?: RootReportingHost) {
    this.claude = claude;
    this.host = host;
    this.currentMode = mode;
    this.currentPick = pick;
  }

  // A permission mode as claude names it once it runs, which calls Manual 'default'.
  static claudeMode(mode: string) {
    return PermissionModes.of(mode).claudeName;
  }

  // The permission mode claude works in, as it names it.
  mode() {
    return this.currentMode;
  }

  // The model and effort level claude works with, as picked.
  pick() {
    return this.currentPick;
  }

  // claude has said which permission mode it works in now (mode).
  modeChanged(mode: string) {
    this.currentMode = mode;
  }

  // claude has run one of its own commands (command), such as /effort max, which may have
  // switched the model or effort level it works with (see inUse).
  commandRan(command: LocalCommandRun) {
    this.command = command;
  }

  // What claude works with now, as it says when asked, with the pick it works with (see
  // SettingsInUse), or undefined when it couldn't say or names no model. When one of its own
  // commands that it has run since it was last asked switched the model or effort level, such
  // as /effort max, what it switched to is the pick from then on, which the chat's later
  // messages go with, and the switch has an ID of its own, for the chat's text box to take
  // it once. Ask once claude has done with a message, as its result comes after what the
  // message's command printed: claude answers in the order it's asked, so it says what it
  // worked with before the command when asked before it had the message.
  inUse(): Promise<SettingsInUse | undefined> {
    const command = this.command;
    this.command = undefined;
    const reading = this.read(command);
    if (command) this.reading = reading;
    return reading;
  }

  // What claude works with now (see inUse), once it has run command, when it has run one of
  // its own since it was last asked.
  private async read(command?: LocalCommandRun): Promise<SettingsInUse | undefined> {
    const reply = await this.claude.settings();
    if (!reply) return undefined;
    const applied = ModelReplies.appliedOf(reply);
    const switched = command && this.switchedBy(command, applied);
    this.applied = applied;
    if (switched) this.currentPick = switched;
    const settings = ModelReplies.settingsOf(reply, ModelSettings.environmentOf(this.host !== undefined));
    if (!settings) return undefined;
    return { settings, pick: this.currentPick, ...(switched ? { switchId: crypto.randomUUID() } : {}) };
  }

  // Switches claude to the permission mode a message goes in (wanted), from whatever it
  // works in now, and resolves with why it couldn't, if it couldn't, such as when an
  // organization's settings rule out Bypass Permissions, or claude runs as root.
  async switchMode(wanted: string) {
    if (wanted === 'bypassPermissions' && this.host?.runsAsRoot()) return SettingsSwitcher.NO_BYPASS_AS_ROOT;
    const name = SettingsSwitcher.claudeMode(wanted);
    if (name === this.currentMode) return undefined;
    const problem = await this.claude.setPermissionMode(name);
    if (problem) return `Claude couldn't switch permission modes: ${problem}`;
    this.currentMode = name;
    return undefined;
  }

  // Switches claude to the model and effort level a message goes with (pick), from those it
  // works with now, and resolves with why it couldn't, if it couldn't, such as for a model
  // claude doesn't offer. Neither takes a call to the model. Once one of claude's own commands
  // has run, it first waits to know what the command switched claude to, so a message queued
  // before the command ran goes with the pick it was queued with, however soon it goes, as
  // one does when another is picked in the menu while it waits.
  async switchPick(pick: ModelPick) {
    await this.reading;
    const problem = pick.model === this.currentPick.model ? undefined : await this.switchModel(pick.model);
    if (problem || pick.effort === this.currentPick.effort) return problem;
    return this.switchEffort(pick.effort);
  }

  // Switches claude to the model picked (model), or, when it's left out, back to the one a
  // chat that has picked none works with.
  private async switchModel(model?: string) {
    const name = model ?? (await ModelSettings.unpickedModel(this.claude));
    const problem = await this.claude.setModel(name);
    if (problem) return `Claude couldn't switch to ${model ?? 'the default model'}: ${problem}`;
    this.currentPick = { ...this.currentPick, model };
    return undefined;
  }

  // Switches claude to the effort level picked (effort), or, when it's left out, back to the
  // one Claude Code's settings give, as a level picked in a session does, which claude
  // keeps apart from its settings files, and which claude takes as null.
  private async switchEffort(effort?: string) {
    const problem = await this.claude.applyFlagSettings({ effortLevel: effort ?? null });
    if (problem) return `Claude couldn't switch effort levels: ${problem}`;
    this.currentPick = { ...this.currentPick, effort };
    return undefined;
  }

  // The pick that one of claude's own commands (command) switched it to, now that it applies
  // what applied says, or undefined when the command switched neither the model nor the
  // effort level, which only what claude applied before can tell, as a command that fails,
  // such as /model with a model claude doesn't know, says so only in words. /model keeps the
  // name it was given, as the model picker would, such as sonnet, and /effort the level
  // claude applies now, unless either was told to leave it to Claude Code's settings again.
  private switchedBy(command: LocalCommandRun, applied: ModelPick): ModelPick | undefined {
    if (!this.applied) return undefined;
    const args = command.args?.trim() ?? '';
    if (command.command === SettingsSwitcher.MODEL_COMMAND && applied.model !== this.applied.model) {
      return { ...this.currentPick, model: SettingsSwitcher.modelNamed(args, applied.model) };
    }
    if (command.command === SettingsSwitcher.EFFORT_COMMAND && applied.effort !== this.applied.effort) {
      return { ...this.currentPick, effort: args === SettingsSwitcher.SETTINGS_EFFORT ? undefined : applied.effort };
    }
    return undefined;
  }

  // The model that /model with args switched claude to, as a pick names it: none for
  // /model default, which leaves it to Claude Code's settings again; the name it was given,
  // such as sonnet, when claude's --model takes it; or else the one claude applies now
  // (applied).
  private static modelNamed(args: string, applied?: string) {
    if (args === SettingsSwitcher.SETTINGS_MODEL) return undefined;
    return args !== '' && !ModelPicks.problemWith({ model: args }) ? args : applied;
  }
}
