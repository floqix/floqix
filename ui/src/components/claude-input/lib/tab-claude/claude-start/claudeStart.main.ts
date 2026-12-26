// Starts the claude that a tab's chat works with (see TabClaude): which one it is, the one
// that's installed, run by the host server there, one on the session's host, or the mock,
// and what it's started with.
import path from 'node:path';
import { app } from 'electron';
import { AppPlugin } from '../../../../../lib/appPlugin.main.ts';
import { ClaudeCommand } from '../../../../../lib/claudeCommand.main.ts';
import type { ClaudeCli } from '../../../../../lib/claude-cli/claudeCli.main.ts';
import { HostClaudeCli } from '../../../../../lib/host-claude-cli/hostClaudeCli.main.ts';
import { HostConnections } from '../../../../../lib/host-connections/hostConnections.main.ts';
import { MockHosts } from '../../../../../lib/mockHosts.main.ts';
import { SyncTargets } from '../../../../../lib/syncTargets.ts';
import { ClaudeSession } from './claudeSession.main.ts';
import { FileLinks } from '../../fileLinks.main.ts';
import { Attachments } from '../../attachments/attachments.main.ts';
import { ModelPicks } from '../../modelPicks.main.ts';
import { SessionSkills } from '../../session-skills/sessionSkills.main.ts';
import type { ClaudeStartOptions } from './ClaudeStartOptions.main.ts';
import type { HostConnection } from '../../../../../lib/host-connection/hostConnection.main.ts';
import { MockClaudeCli } from '../../../../../lib/claude-cli/mock-claude-cli/mockClaudeCli.main.ts';
import { MockScriptFile } from './mockScriptFile.main.ts';

export class ClaudeStart {
  // --mock-claude has each chat work with a mock claude that calls no model
  // (MockClaudeCli, in mockClaudeCli.main.ts) in place of the claude that's installed, so
  // the chat can be tried and checked at no cost: it answers every message with the same
  // fixed messages, at the pace claude printed them. Only the chat's claude is mocked:
  // the models the text box offers to pick from, and a rollback, still ask the claude
  // that's installed (see modelSettings.main.ts and rewindFiles.main.ts).
  private static readonly MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');

  // --mock-claude=<file> has the mock answer with the turns in file instead, a turn for
  // each message, and give what the commands in them printed (see
  // MockScriptFile.read), as the e2e tests give it, to have Claude ask before an
  // edit, start subagents or run a command in the background. A file it can't read leaves
  // it answering as without one, and says why.
  private static readonly MOCK_SCRIPT = ClaudeStart.mockScript();

  private readonly options: ClaudeStartOptions;

  private constructor(options: ClaudeStartOptions) {
    this.options = options;
  }

  // Starts the claude that a chat works with, as options says.
  static start(options: ClaudeStartOptions) {
    const start = new ClaudeStart(options);
    const { tabId, cwd, host } = options;
    return ClaudeStart.startCli(`tab${tabId}`, cwd, host, start.args());
  }

  // Starts a claude only to say which slash commands the chat of the tab with the ID tabId
  // has (see SlashCommandLookup), before the chat's own claude has started: in the folder
  // cwd, on the host the connection host reaches when the session is on one, with what the
  // chat's claude loads its skills and plugins from (see skillArgs), whose skills are
  // linked into skillsFolder on the local machine, as it then lists the same commands. It
  // calls no model, as it's sent no message.
  static startForCommands(tabId: number, cwd: string | undefined, host: HostConnection | undefined, skillsFolder: string) {
    const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', ...ClaudeStart.skillArgs(cwd, host, skillsFolder)];
    return ClaudeStart.startCli(`commands${tabId}`, cwd, host, args);
  }

  // The arguments that give claude its skills and plugins, beyond those Claude Code finds
  // itself: on the local machine, the chat's skills folder, which it loads the skills
  // installed in the chat's session from, with those skills' own folders to read (see
  // SessionSkills in sessionSkills.main.ts), and the app's own plugin, so every session has
  // the skills that come with the app (see AppPlugin in src/lib/appPlugin.main.ts); on a
  // host, the project's sync folder, whose skills it loads (see SkillSyncs), whether or not
  // it's there yet, as claude finds the skills that come later too. The host server there
  // adds the app's own plugin, whose files startCli sends it.
  private static skillArgs(cwd: string | undefined, host: HostConnection | undefined, skillsFolder: string) {
    if (host) return cwd === undefined ? [] : ['--add-dir', path.posix.join(SyncTargets.projectFolder(cwd), SyncTargets.SYNC_FOLDER)];
    const skills = SessionSkills.prepare(skillsFolder);
    return ['--add-dir', skills, ...SessionSkills.settingsArgs(SessionSkills.linked(skills)), ...AppPlugin.args(AppPlugin.folder(app.getAppPath()))];
  }

  // The arguments claude starts with. stream-json needs --verbose in print mode. Messages
  // go in as stream-json too, so stdin stays open for the chat's next ones, and for
  // steered ones. Claude is asked to write each file or folder it names as a link the
  // chat opens (see FileLinks.PROMPT). claude keeps the system prompt a conversation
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
  // resumes too, as claude would otherwise resume it on the model it was saved on. Every
  // claude starts with the app's own MCP server, whose tools Claude reports what it made
  // with, such as a commit, for the chat's side panel, and reads the tasks on the Tasks
  // page and sets their statuses with, allowed without asking you (see AppMcpServer in
  // appMcpServer.main.ts). The app answers it through claude's own input and output, so a
  // claude on a host has it too. claude on the local machine also starts with the folders
  // it may read without asking and the rest that depends on the local machine's files (see
  // localArgs), and one on a host without it (see hostArgs).
  private args() {
    const { host, permissionMode, pick, sessionId, forkFrom, appServer } = this.options;
    return [
      '-p',
      '--input-format', 'stream-json',
      '--output-format', 'stream-json',
      '--verbose',
      '--replay-user-messages',
      '--permission-mode', permissionMode,
      ...ModelPicks.args(pick),
      ...(host?.runsAsRoot() ? [] : ['--allow-dangerously-skip-permissions']),
      '--permission-prompt-tool', 'stdio',
      ...appServer.args(),
      ...(host ? this.hostArgs() : this.localArgs()),
      ...ClaudeSession.args(sessionId, forkFrom),
    ];
  }

  // What claude on the local machine starts with, besides what every claude does (see
  // args): the folders it may read without asking, the folder of the files attached to
  // messages and the folders you've allowed for the session; the rules you've allowed; its
  // skills and plugins (see skillArgs); and the ask to write each file or folder it names
  // as a link the chat opens (see FileLinks.PROMPT).
  private localArgs() {
    const { cwd, host, skillsFolder, grants } = this.options;
    return [
      '--add-dir', Attachments.FOLDER, ...grants.grantedFolders(),
      ...grants.grantArgs(),
      ...ClaudeStart.skillArgs(cwd, host, skillsFolder),
      '--append-system-prompt', FileLinks.PROMPT,
    ];
  }

  // What claude on a host starts with, besides what every claude does (see args): its
  // skills (see skillArgs), and the folders and rules you've allowed for the session,
  // which claude there asked for. What the rest of localArgs gives is on the local
  // machine, where claude can't reach it.
  private hostArgs() {
    const { cwd, host, skillsFolder, grants } = this.options;
    const folders = grants.grantedFolders();
    return [...ClaudeStart.skillArgs(cwd, host, skillsFolder), ...(folders.length > 0 ? ['--add-dir', ...folders] : []), ...grants.grantArgs()];
  }

  // Starts a claude for the chat, with args (see args): the mock claude in an app started
  // with --mock-claude, which on a mock host answers only once Claude is signed in there;
  // or else claude on the session's host, or for a session on the local machine, the
  // claude installed here, which the host server there runs, as a process with a name of
  // the tab's (purpose, such as tab3). A session on a host is always in a project there,
  // whose folder claude starts in (cwd), and one here that's in none starts where the app
  // did. The files of the app's own plugin go with claude to a host, as claude there can't
  // reach the plugin's folder (see AppPlugin.files). On a mock host without Claude Code,
  // there's no claude to mock, so its host server is asked for one, and says so, as a real
  // one does.
  private static startCli(purpose: string, cwd: string | undefined, host: HostConnection | undefined, args: string[]): ClaudeCli {
    const reach = MockHosts.ON ? host?.host.reach : undefined;
    const isSignedIn = () => reach === undefined || MockHosts.isSignedIn(reach);
    const isInstalled = reach === undefined || MockHosts.hasClaudeCode(reach);
    if (ClaudeStart.MOCK_CLAUDE && isInstalled) return new MockClaudeCli(args, cwd, ClaudeStart.MOCK_SCRIPT, isSignedIn);
    if (host) return new HostClaudeCli(host, host.newProcessName(purpose), args, cwd ?? '', { plugin: AppPlugin.files(AppPlugin.folder(app.getAppPath())) });
    const local = HostConnections.local();
    return new HostClaudeCli(local, local.newProcessName(purpose), args, cwd ?? process.cwd(), { claude: ClaudeCommand.forHostServer() });
  }

  // The turns that the mock claude answers with, from the file --mock-claude names
  // (see MOCK_SCRIPT), or undefined when it names none or the file can't be read.
  private static mockScript() {
    const file = app.commandLine.getSwitchValue('mock-claude');
    if (!file) return undefined;
    try {
      return MockScriptFile.read(file);
    } catch (error) {
      console.error(`Not answering with the turns in ${file}: ${error instanceof Error ? error.message : error}`);
      return undefined;
    }
  }
}
