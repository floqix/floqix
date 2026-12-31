// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the permission mode, model and effort level that the claude a chat works with
// (see TabClaude in tabClaude.main.ts) works with now; switching it, as it runs, to those
// each message goes with; and what it says it works with, which one of its own commands,
// such as /effort max, may have switched (see inUse).
import crypto from 'node:crypto';
import type { ModelPick, PickSwitch } from '../../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../../lib/claude-client/claudeClient.main.ts';
import type { LocalCommandRun } from '../../../../../lib/claude-client/interfaces/LocalCommandRun.main.ts';
import type { SettingsSwitcherOptions } from './interfaces/SettingsSwitcherOptions.main.ts';
import type { SwitchableClaude } from './interfaces/SwitchableClaude.main.ts';
import type { RootReportingHost } from './interfaces/RootReportingHost.main.ts';
import { ModelReplies } from '../../model-settings/modelReplies.main.ts';
import { ModelPicks } from '../../modelPicks.main.ts';
import { PermissionModes } from '../../permission-mode/permissionModes.ts';
import { PickedEffort } from '../../pickedEffort.main.ts';
import { SwitchedPick } from '../../switchedPick.ts';

export class SettingsSwitcher {
  // What the chat is told of a message that goes in Bypass Permissions, which claude
  // doesn't allow as root, on a host where it runs as root.
  private static readonly NO_BYPASS_AS_ROOT = "Claude Code doesn't allow Bypass Permissions as root, which it runs as on this host. Pick another permission mode, then send the message again.";

  // claude's own commands that switch the model it works with and its effort level, by the
  // names claude gives them, and what follows /model to have none picked again, which goes to
  // claude's own default.
  private static readonly MODEL_COMMAND = 'model';
  private static readonly EFFORT_COMMAND = 'effort';
  private static readonly DEFAULT_MODEL = 'default';

  // A message that runs /effort with something after it, such as /effort low.
  private static readonly EFFORT_MESSAGE = /^\s*\/effort\s+\S/;

  private readonly claude: SwitchableClaude;
  private readonly host?: RootReportingHost;
  // Says what a claude that starts there now works with (see SettingsSwitcherOptions).
  private readonly starting?: (model?: string) => Promise<ModelPick>;
  // Whether claude goes on in a session that was there already, with no model picked, until
  // the model it has taken that up on has been looked at, and switched if it has to be (see
  // leaveSavedModel).
  private resumesUnpicked: boolean;
  // The permission mode as claude names it (see claudeMode), as it last said.
  private currentMode: string;
  // The model and effort level, as picked for the chat's messages, each left out while it's
  // left to Claude Code's settings (see switchPick), or as one of claude's own commands
  // switched them (see inUse).
  private currentPick: ModelPick;
  // The model and effort level claude applied as it last said (see inUse), by the names it
  // gives them (see ModelReplies.appliedOf), to tell what a command of its own switched.
  private applied?: ModelPick;
  // The last of claude's own commands that it has run since it was last asked (see inUse),
  // and the switches that they have made, in order.
  private command?: LocalCommandRun;
  private readonly switches: PickSwitch[] = [];
  // claude saying what it works with once it had run one of its own commands (see inUse),
  // which a switch for a message waits for (see switchPick).
  private reading?: Promise<unknown>;

  // For claude, which starts in the permission mode mode, as claude names it, with the model
  // and effort level picked (pick). SettingsSwitcherOptions says what else it takes.
  constructor(claude: SwitchableClaude, mode: string, pick: ModelPick, { host, resumes = false, starting }: SettingsSwitcherOptions = {}) {
    this.claude = claude;
    this.host = host;
    this.starting = starting;
    this.resumesUnpicked = resumes && pick.model === undefined;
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

  // Readies claude for the message it gets next (content), and resolves once it's ready. Only
  // one that runs /effort with a level needs that, as claude refuses it while
  // CLAUDE_CODE_EFFORT_LEVEL sets the level: claude first goes on at the level it works at as at
  // one that's picked, which overrides the variable (see PickedEffort), for the command to switch
  // it from there. A level picked in the chat has overridden it already. Once claude has said
  // which level it works at (see inUse), it's told so at once, ahead of a message that's written
  // without waiting for this.
  async readyFor(content: MessageContent) {
    if (this.currentPick.effort !== undefined || typeof content !== 'string' || !SettingsSwitcher.EFFORT_MESSAGE.test(content)) return;
    const { effort } = this.applied ?? ModelReplies.appliedOf(await this.claude.settings());
    await this.claude.applyFlagSettings(PickedEffort.switchSettings(effort));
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
  // messages go with, and it comes with the switch, for the chat's text box to take it. Ask
  // once claude has done with a message, as its result comes after what the message's
  // command printed: asked before it had the message, claude says what it worked with before
  // the command.
  inUse() {
    const command = this.command;
    this.command = undefined;
    const reading = this.read(command);
    if (command) this.reading = reading;
    return reading;
  }

  // What claude works with now (see inUse), once it has run command, when it has run one of
  // its own since it was last asked.
  private async read(command?: LocalCommandRun) {
    const reply = await this.claude.settings();
    if (!reply) return undefined;
    const applied = ModelReplies.appliedOf(reply);
    const switched = command && this.switchBy(command, applied);
    this.applied = applied;
    if (switched) {
      this.switches.push(switched);
      this.currentPick = switched.to;
    }
    const settings = ModelReplies.settingsOf(reply);
    return settings && { settings, pick: this.currentPick, ...(switched ? { switched } : {}) };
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
  // claude doesn't offer. claude first tries a model given by its full ID, such as
  // claude-opus-4-8, with a request of a single token, so switching to one fails while the
  // API can't be reached. An alias, such as opus, and an effort level take no request. Once
  // one of claude's own commands has run, it first waits to know what the command switched
  // claude to, so a message queued behind the command goes with that, however soon it goes
  // (see SwitchedPick).
  async switchPick(picked: ModelPick) {
    await this.reading;
    const pick = SwitchedPick.afterAll(picked, this.switches);
    const problem = pick.model === this.currentPick.model ? await this.leaveSavedModel() : await this.switchModel(pick.model);
    if (problem) return problem;
    this.resumesUnpicked = false;
    return pick.effort === this.currentPick.effort ? undefined : this.switchEffort(pick.effort);
  }

  // Switches claude, which was started with no model picked, from the model it has taken up
  // the session it goes on in on, when that's another than a chat that has picked none works
  // with: claude goes back to the one the conversation was saved on, such as Claude Code's
  // default before a newer model took its place, whatever its settings give now, which is
  // what the chat's pickers show. That's done for claude's first message, and tried again for
  // the next one when claude couldn't switch. On the one that Claude Code's settings name, it
  // stays. On any other, it stays unless a claude that starts there now works with another, as
  // the environment there may name the model that this one works with.
  private async leaveSavedModel() {
    if (!this.resumesUnpicked) return undefined;
    const [start, reply] = await Promise.all([this.claude.initializationResult(), this.claude.settings()]);
    const { model } = ModelReplies.appliedOf(reply);
    if (model === ModelReplies.idOf(ModelReplies.settingsModelOf(reply), start)) return undefined;
    const starting = await this.startingModel();
    return starting === undefined || starting === model ? undefined : this.setModel(await this.unpickedName(starting));
  }

  // Switches claude to the model picked (model), or, when it's left out, to the one that a
  // chat which has picked none works with.
  private async switchModel(model?: string) {
    return this.setModel(model ?? (await this.unpickedName(await this.startingModel())), model);
  }

  // The model, by its ID, that a claude which starts there now works with, with none picked, or
  // undefined when it doesn't say.
  private async startingModel() {
    const starting = await this.starting?.();
    return starting?.model;
  }

  // The name that claude's setModel takes for the model that a chat which has picked none
  // works with, when a claude that starts there now works with the one with the ID starting:
  // the one Claude Code's settings give it, when they name it, or when that claude didn't say,
  // or else its ID.
  private async unpickedName(starting?: string) {
    const [start, reply] = await Promise.all([this.claude.initializationResult(), this.claude.settings()]);
    const name = ModelReplies.settingsModelOf(reply);
    return starting === undefined || starting === ModelReplies.idOf(name, start) ? name : starting;
  }

  // Has claude switch to the model with the name name, which was picked as model, or left out
  // when none is.
  private async setModel(name: string, model?: string) {
    const problem = await this.claude.setModel(name);
    if (problem) return `Claude couldn't switch to ${model ?? 'the default model'}: ${problem}`;
    this.currentPick = { ...this.currentPick, model };
    return undefined;
  }

  // Switches claude to the effort level picked (effort), or, when it's left out, to the one
  // that a chat which has picked none works at: that of a claude which starts there now, or when
  // that doesn't say, the model's own default. claude keeps it apart from its settings files, and
  // works at it whatever CLAUDE_CODE_EFFORT_LEVEL says (see PickedEffort).
  private async switchEffort(effort?: string) {
    const level = effort ?? (await this.starting?.(this.currentPick.model))?.effort;
    const problem = await this.claude.applyFlagSettings(PickedEffort.switchSettings(level));
    if (problem) return `Claude couldn't switch effort levels: ${problem}`;
    this.currentPick = { ...this.currentPick, effort };
    return undefined;
  }

  // The switch that one of claude's own commands (command) made, now that claude applies what
  // applied says, or undefined when it made none (see pickOf).
  private switchBy(command: LocalCommandRun, applied: ModelPick) {
    const to = this.pickOf(command, applied);
    return to && { id: crypto.randomUUID(), from: this.currentPick, to };
  }

  // The pick that one of claude's own commands (command) switched it to, now that it applies
  // what applied says, or undefined when the command switched neither the model nor the
  // effort level, which only what claude applied before can tell, as a command that fails,
  // such as /model with a model claude doesn't know, says so only in words. /model keeps the
  // name it was given, as the model picker would, such as sonnet, but for its default, which
  // picks none. /effort keeps the level claude applies now, that of /effort auto too, which goes
  // to the model's own default: the one a chat starts at may be another.
  private pickOf(command: LocalCommandRun, applied: ModelPick) {
    if (!this.applied) return undefined;
    const args = command.args?.trim() ?? '';
    if (command.command === SettingsSwitcher.MODEL_COMMAND && applied.model !== this.applied.model) {
      return { ...this.currentPick, model: SettingsSwitcher.modelNamed(args, applied.model) };
    }
    if (command.command === SettingsSwitcher.EFFORT_COMMAND && applied.effort !== this.applied.effort) {
      return { ...this.currentPick, effort: applied.effort };
    }
    return undefined;
  }

  // The model that /model with args switched claude to, as a pick names it: none for
  // /model default; the name it was given, such as sonnet, when claude's --model takes it; or
  // else the one claude applies now (applied).
  private static modelNamed(args: string, applied?: string) {
    if (args === SettingsSwitcher.DEFAULT_MODEL) return undefined;
    return args !== '' && !ModelPicks.problemWith({ model: args }) ? args : applied;
  }
}
