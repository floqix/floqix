// Starts the claude that a tab's chat works with (see TabClaude): which one it is, the one
// that's installed, run by the host server there, one on the session's host, or the mock,
// and what it's started with.
import { app } from 'electron';
import { AppFlags } from '../../../../../lib/app-flags/appFlags.main.ts';
import { AppPlugin } from '../../../../../lib/appPlugin.main.ts';
import type { ClaudeCli } from '../../../../../lib/claude-cli/claudeCli.main.ts';
import { ChildProcessClaudeCli } from '../../../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../../../lib/claude-client/claudeClient.main.ts';
import type { HostClient } from '../../../../../lib/host-clients/host-client/hostClient.main.ts';
import { HostClients } from '../../../../../lib/host-clients/hostClients.main.ts';
import { MockHosts } from '../../../../../lib/mock-hosts/mockHosts.main.ts';
import { ClaudeSession } from './claudeSession.main.ts';
import { FileLinks } from '../../../../../lib/fileLinks.main.ts';
import type { SessionCustomizations } from '../../../../../lib/customizations/floqix-folders/session-customizations/sessionCustomizations.main.ts';
import { Attachments } from '../../attachments/attachments.main.ts';
import { ModelPicks } from '../../modelPicks.main.ts';
import { PickedEffort } from '../../pickedEffort.main.ts';
import type { ClaudeWorkplace } from '../ClaudeWorkplace.main.ts';
import type { SessionAdditions } from '../SessionAdditions.main.ts';
import { SessionPermissions } from '../session-permissions/sessionPermissions.main.ts';
import { SessionSettings } from '../sessionSettings.main.ts';
import { SessionSkills } from '../session-skills/sessionSkills.main.ts';
import type { ClaudeStartOptions } from './ClaudeStartOptions.main.ts';
import { SettingsFlag } from './settingsFlag.main.ts';
import { MockClaudeCli } from '../../../../../lib/claude-cli/mock-claude-cli/mockClaudeCli.main.ts';

export class ClaudeStarter {
  // --mock-claude has each chat work with a mock claude that calls no model
  // (MockClaudeCli, in mockClaudeCli.main.ts) in place of the claude that's installed, so
  // the chat can be tried and checked at no cost: it answers every message with the same
  // fixed messages, at the pace claude printed them. Only the chat's claude is mocked:
  // the models the text box offers to pick from, unless the mock is given some to offer, and
  // a rollback, still ask the claude that's installed (see startForModels and
  // fileCheckpoints.main.ts).
  private static readonly MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');

  // --mock-claude=<file> has the mock answer with the turns in file instead, a turn for
  // each message, give what the commands in them printed, and offer the models it names (see
  // MockClaudeCli.scriptIn), as the e2e tests give it, to have Claude ask before an edit,
  // start subagents or run a command in the background. A file it can't read leaves it
  // answering as without one, and says why.
  private static readonly MOCK_SCRIPT = ClaudeStarter.mockScript();

  // What a claude that only says which models it offers and what Claude Code's settings give
  // starts with (see startForModels): neither your MCP servers nor your hooks, such as those
  // for a session's start, which it needs for neither, and which would otherwise start and
  // run each time you open a chat that hasn't started yet (see ClaudeModels).
  private static readonly MODELS_ARGS = [...ClaudeClient.ARGS, '--strict-mcp-config', ...SettingsFlag.args({ disableAllHooks: true })];

  private readonly options: ClaudeStartOptions;

  private constructor(options: ClaudeStartOptions) {
    this.options = options;
  }

  // Starts the claude that a chat works with, as options says.
  static start(options: ClaudeStartOptions) {
    const starter = new ClaudeStarter(options);
    return ClaudeStarter.startCli(`tab${options.tabId}`, starter.args(), options, options.customizations);
  }

  // Starts a claude only to say what it has, such as which slash commands (see
  // OneOffClaude), for purpose, such as commands3 for the chat of the tab with the ID 3,
  // before the chat's own claude has started, or task-skills for a task's page: working at
  // workplace, with what the chat's claude has of what you've added to Claude (additions; see
  // skillArgs and SessionSettings), as it then has the same. It calls no model, as it's sent
  // no message.
  static startForLookup(purpose: string, additions: SessionAdditions, workplace: ClaudeWorkplace) {
    const { host } = workplace;
    const settings = SessionSettings.atStart(additions, host !== undefined);
    const args = [...ClaudeClient.ARGS, ...ClaudeStarter.skillArgs(additions.skillsFolder, host), ...SettingsFlag.args(settings)];
    return ClaudeStarter.startCli(purpose, args, workplace, additions.customizations);
  }

  // Starts a claude only to say which models it offers and what Claude Code's settings give
  // (see ModelSettings.options), where a chat's claude would work: in the folder cwd, on
  // host when the session is on one, or else on the local machine, where the app runs the
  // claude that's installed itself; with the model picked for the chat (model), when it's to
  // say what it works with then. With --mock-claude, it's the mock only when the mock is given
  // models to offer (see MockScript), and otherwise the one that's installed all the same, so
  // on a mock host, which has no other, it says nothing. It calls no model, as it's sent no
  // message.
  static startForModels(cwd?: string, host?: HostClient, model?: string): ClaudeCli {
    const args = [...ClaudeStarter.MODELS_ARGS, ...ModelPicks.args({ model })];
    if (ClaudeStarter.MOCK_SCRIPT?.models) return ClaudeStarter.startCli('models', args, { cwd, host });
    return host ? host.startClaude('models', args, { cwd }) : new ChildProcessClaudeCli(args, cwd);
  }

  // The arguments that give claude its skills and plugins, beyond those Claude Code finds
  // itself: on the local machine, the chat's skills folder, which it loads the skills
  // installed in the chat's session from (see SessionSkills in sessionSkills.main.ts), and the
  // app's own plugin, so every session has the skills that come with the app (see AppPlugin in
  // src/lib/appPlugin.main.ts). On a host, none: claude there finds the project's own skills
  // and those on the host itself, and gets the app's own plugin from the files startCli sends,
  // but can't reach the local machine's skills. Everywhere, what's on in the session's project
  // comes from the copies there (see startCli), and what's off is taken away by the settings
  // it starts with (see SessionSettings).
  private static skillArgs(skillsFolder: string, host?: HostClient) {
    if (host) return [];
    return ['--add-dir', SessionSkills.prepare(skillsFolder), ...AppPlugin.args(AppPlugin.folder(app.getAppPath()))];
  }

  // The arguments claude starts with: those that have it talk to the app (see
  // ClaudeClient.ARGS), and say which messages it has taken in (--replay-user-messages; see
  // the top of tabClaude.main.ts). Claude is asked to write each file or folder it names as
  // a link the chat opens (see FileLinks.PROMPT). claude keeps the system prompt a conversation
  // started with and sends it again on --resume, until the conversation is compacted, so
  // one started before it was asked goes without it till then. --permission-prompt-tool
  // stdio has claude ask the app what it would ask you, rather than deny it (see "Asking
  // you" at the top of tabClaude.main.ts), and claude starts with the rules and folders
  // you've allowed for the tab's session. --allow-dangerously-skip-permissions lets the
  // chat switch it to Bypass Permissions for a later message (see SettingsSwitcher.switchMode),
  // which claude allows only when it was started so; it doesn't start in that mode unless
  // the message's is that. As root, claude refuses to start with it, so it's left out on
  // a host where it runs as root. It starts with the model and effort level picked for
  // the message, when either is (see ModelPicks.args), which holds for a session it
  // resumes too, and a level picked overrides the one that CLAUDE_CODE_EFFORT_LEVEL sets
  // where claude runs (see PickedEffort). With no model picked, claude resumes a session on the
  // model it was saved on, so the chat then switches it to the one it works with (see
  // SettingsSwitcher.switchPick).
  // Every claude starts with the app's own MCP server, whose tools Claude reports what it
  // made with, such as a commit, for the chat's side panel, lists and reads your sessions
  // with, and reads the tasks on the Tasks page, sets their statuses and creates new ones
  // with, allowed without asking you, but for those that need your permission each time (see
  // AppMcpServer in appMcpServer.main.ts). The app answers it through claude's own input and
  // output, so a claude on a host has it too. claude on the local machine also starts with
  // the folders it may read without asking and the rest that depends on the local machine's
  // files (see localArgs), and one on a host without it (see hostArgs). What the app sets
  // for either goes in one --settings: what goes with the skills installed in the session and
  // what turns off what's off in its project (see SessionSettings), and what a level picked
  // needs (see PickedEffort).
  private args() {
    const { host, permissionMode, pick, appServer } = this.options;
    return [
      ...ClaudeClient.ARGS,
      '--replay-user-messages',
      '--permission-mode', permissionMode,
      ...ModelPicks.args(pick),
      ...(host?.runsAsRoot() ? [] : ['--allow-dangerously-skip-permissions']),
      '--permission-prompt-tool', 'stdio',
      ...appServer.args(),
      ...(host ? this.hostArgs() : this.localArgs()),
      ...SettingsFlag.args(SessionSettings.atStart(this.options, host !== undefined), PickedEffort.startSettings(pick.effort)),
      ...ClaudeSession.args(this.options),
    ];
  }

  // What claude on the local machine starts with, besides what every claude does (see
  // args): the folders it may read without asking, the folder of the files attached to
  // messages and the folders you've allowed for the session; the rules you've allowed; its
  // skills and plugins (see skillArgs); and the ask to write each file or folder it names
  // as a link the chat opens (see FileLinks.PROMPT).
  private localArgs() {
    const { tabId, skillsFolder } = this.options;
    return [
      '--add-dir', Attachments.FOLDER, ...SessionPermissions.allowedFolders(tabId),
      ...SessionPermissions.ruleArgs(tabId),
      ...ClaudeStarter.skillArgs(skillsFolder),
      '--append-system-prompt', FileLinks.PROMPT,
    ];
  }

  // What claude on a host starts with, besides what every claude does (see args): the
  // folders and rules you've allowed for the session, which claude there asked for. What
  // the rest of localArgs gives is on the local machine, where claude can't reach it.
  private hostArgs() {
    const { tabId } = this.options;
    const folders = SessionPermissions.allowedFolders(tabId);
    return [...(folders.length > 0 ? ['--add-dir', ...folders] : []), ...SessionPermissions.ruleArgs(tabId)];
  }

  // Starts a claude for the chat, with args (see args): the mock claude in an app started
  // with --mock-claude, which on a mock host answers only once Claude is signed in there;
  // or else claude on the session's host, or for a session on the local machine, the
  // claude installed here, which the host server there runs, as a process with a name of
  // the tab's (purpose, such as tab3). A session on a host is always in a project there,
  // whose folder claude starts in (cwd), and one here that's in none starts where the app
  // did. The files of the app's own plugin go with claude to a host, as claude there can't
  // reach the plugin's folder (see AppPlugin.files). Everywhere, it loads the copies in its
  // project's .floqix folder of what's on there (see SessionCustomizations.copies), once
  // they're there, but for the mock, which has skills of its own. On a mock host without
  // Claude Code, there's no claude to mock, so its host server is asked for one, and says so,
  // as a real one does.
  private static startCli(purpose: string, args: string[], { cwd, host }: ClaudeWorkplace, customizations?: SessionCustomizations): ClaudeCli {
    const reach = AppFlags.MOCK_HOSTS.isGiven() ? host?.host.reach : undefined;
    const account = reach === undefined ? undefined : MockHosts.accountOf(reach);
    const isInstalled = reach === undefined || MockHosts.hasClaudeCode(reach);
    if (ClaudeStarter.MOCK_CLAUDE && isInstalled) return new MockClaudeCli(args, cwd, ClaudeStarter.MOCK_SCRIPT, account);
    const plugin = host ? AppPlugin.files(AppPlugin.folder(app.getAppPath())) : undefined;
    const copies = customizations && (() => customizations.copies());
    return (host ?? HostClients.local()).startClaude(purpose, args, { cwd, plugin, copies });
  }

  // The turns that the mock claude answers with, from the file --mock-claude names
  // (see MOCK_SCRIPT), or undefined when it names none or the file can't be read.
  private static mockScript() {
    const file = app.commandLine.getSwitchValue('mock-claude');
    if (!file) return undefined;
    try {
      return MockClaudeCli.scriptIn(file);
    } catch (error) {
      console.error(`Not answering with the turns in ${file}: ${error instanceof Error ? error.message : error}`);
      return undefined;
    }
  }
}
