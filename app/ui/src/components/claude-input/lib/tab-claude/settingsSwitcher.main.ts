// Runs in the main process (see the top of main.ts): the permission mode, model and effort
// level that the claude a chat works with (see TabClaude in tabClaude.main.ts) works with
// now, and switching it, as it runs, to those each message goes with.
import type { ModelPick, PermissionMode } from '../../../../lib/bridge.ts';
import type { ClaudeClient } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { ModelReplies } from '../modelReplies.main.ts';

// What the switcher has claude do.
type SwitchableClaude = Pick<ClaudeClient, 'setPermissionMode' | 'setModel' | 'applyFlagSettings' | 'settings'>;

export class SettingsSwitcher {
  // What the chat is told of a message that goes in Bypass Permissions, which claude
  // doesn't allow as root, on a host where it runs as root.
  private static readonly NO_BYPASS_AS_ROOT = "Claude Code doesn't allow Bypass Permissions as root, which it runs as on this host. Pick another permission mode, then send the message again.";

  private readonly claude: SwitchableClaude;
  private readonly host: Pick<HostClient, 'runsAsRoot'> | undefined;
  // The permission mode as claude names it (see claudeMode), as it last said.
  private currentMode: string;
  // The model and effort level, as picked for the chat's messages, each null while it's left
  // to Claude Code's settings (see switchPick).
  private currentPick: ModelPick;

  // For claude, on host or on the local machine, which starts in the permission mode mode, as
  // claude names it, with the model and effort level picked (pick).
  constructor(claude: SwitchableClaude, host: Pick<HostClient, 'runsAsRoot'> | undefined, mode: string, pick: ModelPick) {
    this.claude = claude;
    this.host = host;
    this.currentMode = mode;
    this.currentPick = pick;
  }

  // A permission mode as claude names it once it runs, which calls Manual 'default'.
  static claudeMode(mode: PermissionMode) {
    return mode === 'manual' ? 'default' : mode;
  }

  // The permission mode claude works in, as it names it.
  mode() {
    return this.currentMode;
  }

  // The model and effort level claude works with, as picked.
  pick() {
    return this.currentPick;
  }

  // Whether the chat has picked neither a model nor an effort level, so Claude Code's
  // settings choose both.
  hasNoPick() {
    return this.currentPick.model === null && this.currentPick.effort === null;
  }

  // claude has said which permission mode it works in now (mode).
  modeChanged(mode: string) {
    this.currentMode = mode;
  }

  // Switches claude to the permission mode a message goes in (wanted), from whatever it
  // works in now, and resolves with why it couldn't, if it couldn't, such as when an
  // organization's settings rule out Bypass Permissions, or claude runs as root.
  async switchMode(wanted: PermissionMode) {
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
  // claude doesn't offer. Neither takes a call to the model.
  async switchPick(pick: ModelPick) {
    const problem = pick.model === this.currentPick.model ? undefined : await this.switchModel(pick.model);
    if (problem || pick.effort === this.currentPick.effort) return problem;
    return this.switchEffort(pick.effort);
  }

  // Switches claude to the model picked (model), or, when it's null, back to the one
  // Claude Code's settings name (see ModelReplies.settingsModelOf), which claude says when
  // asked, or else to its own default.
  private async switchModel(model: string | null) {
    const name = model ?? ModelReplies.settingsModelOf(await this.claude.settings()) ?? 'default';
    const problem = await this.claude.setModel(name);
    if (problem) return `Claude couldn't switch to ${model ?? 'the default model'}: ${problem}`;
    this.currentPick = { ...this.currentPick, model };
    return undefined;
  }

  // Switches claude to the effort level picked (effort), or, when it's null, back to the
  // one Claude Code's settings give, as a level picked in a session does, which claude
  // keeps apart from its settings files.
  private async switchEffort(effort: string | null) {
    const problem = await this.claude.applyFlagSettings({ effortLevel: effort });
    if (problem) return `Claude couldn't switch effort levels: ${problem}`;
    this.currentPick = { ...this.currentPick, effort };
    return undefined;
  }
}
