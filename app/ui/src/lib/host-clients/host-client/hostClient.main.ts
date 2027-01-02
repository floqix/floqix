// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's client of one host, the local machine too, with a method for each thing
// the app asks of it: the page of a preview Claude made there, what a file that Claude asks to
// write holds, a worktree for a fork, a copy of a skill or a plugin of yours, a project's .floqix
// folder, what its event bus has received, claude itself, for a chat to work with, and the update of
// its host server. HostClients has the client of each host the app knows.
//
// How any of this gets there and back is behind it, in this folder, so what asks knows
// nothing of it: the connection to the host server there, which the app keeps, and makes
// again whenever it drops (HostConnection); the requests, as lines of JSON, and their answers
// (HostServerConnection); and the processes that run there (HostClaudeCli).
//
// What doesn't stay behind it is that a host is another machine. The app may not be able to
// reach it now (status), so each answer takes a while, or is why there's none. And its host
// server may be from before it could do what's asked, which each method here says what comes
// of.
import type { CopyVersion } from '../../../../../host/src/protocol/interfaces/CopyVersion.ts';
import type { CustomizationCopies } from '../../../../../host/src/protocol/interfaces/CustomizationCopies.ts';
import type { FolderCopy } from '../../../../../host/src/protocol/interfaces/FolderCopy.ts';
import type { FoundCopies } from '../../../../../host/src/protocol/interfaces/FoundCopies.ts';
import type { TextFile } from '../../../../../host/src/protocol/interfaces/TextFile.ts';
import type { HostUpdateResult, MadeWorktree, PreviewPage } from '../../bridge.ts';
import { ClaudeCommand } from '../../claude-command/claudeCommand.main.ts';
import { HostServerConnection } from '../../hostServerConnection.main.ts';
import { HostUpdateWords } from '../../hostUpdateWords.ts';
import { ClaudeInstaller } from './claudeInstaller.main.ts';
import { HostClaudeCli } from './host-claude-cli/hostClaudeCli.main.ts';
import type { HostClaudeOptions } from './host-claude-cli/interfaces/HostClaudeOptions.main.ts';
import type { HostClaudeProgress } from './host-claude-cli/interfaces/HostClaudeProgress.main.ts';
import type { HostConnection } from './host-connection/hostConnection.main.ts';
import type { HostConnectionStatus } from '../../interfaces/HostConnectionStatus.main.ts';

export class HostClient implements HostConnectionStatus {
  // A folder that every container has, kept in a volume of its own.
  private static readonly WORKSPACE = '/workspace';
  // How long checkFolder waits for a connection to the host, in milliseconds, before it takes
  // the host as offline.
  private static readonly FOLDER_CHECK_WAIT_MS = 10_000;

  private readonly connection: HostConnection;

  // The client of the host that connection reaches, which whoever made the connection keeps.
  constructor(connection: HostConnection) {
    this.connection = connection;
  }

  // The host, as the page keeps it (see Host).
  get host() {
    return this.connection.host;
  }

  // Whether it's the local machine.
  isLocal() {
    return this.connection.isLocal();
  }

  // Whether claude runs as root there, as on an SSH host that was set up as root.
  runsAsRoot() {
    return this.host.linux?.user === 'root';
  }

  // Whether the app can reach the host now, or is trying to because you asked.
  status(): string {
    return this.connection.status();
  }

  // Since when the app can't reach the host, as a Date.now() time, or undefined while it can,
  // and until it first has.
  offlineSince() {
    return this.connection.offlineSince();
  }

  // Why the app couldn't reach the host the last time it tried, in the words of what kept it
  // from doing so, such as ssh's. It's undefined while the app can, and until an attempt has
  // failed.
  whyOffline() {
    return this.connection.whyOffline();
  }

  // Calls listener with the status each time it changes.
  onStatus(listener: (status: string) => void) {
    this.connection.onStatus(listener);
  }

  // Calls listener each time an attempt to reach the host has failed (see whyOffline).
  onUnreached(listener: () => void) {
    this.connection.onUnreached(listener);
  }

  // Tries to reach the host now, rather than when the app next would by itself, unless it
  // can already. When you asked for it (asked), its status says so until it's done.
  connect(asked = false) {
    this.connection.connect(asked);
  }

  // Tries to reach the host now, as you asked for it, unless the app can already, and resolves
  // once the attempt has ended, whether or not it got there (see status).
  tryNow() {
    return this.connection.tryNow();
  }

  // How long nothing has come from the host, in ms, though the app is connected to it, or 0
  // while it isn't.
  silentFor() {
    return this.connection.silentFor();
  }

  // Lets go of the connection to the host, as once nothing comes through it any more, and has
  // the app make another. What runs there runs on.
  reconnect() {
    this.connection.reconnect();
  }

  // The page in file there, one that Claude made for you to look at, as the file holds it now,
  // or why it can't be shown. The host server says itself what's wrong with the file, so a
  // request that fails means that the server is outdated, or that the app can't reach it, as
  // when the connection drops before the page has come.
  async previewPage(file: string): Promise<PreviewPage> {
    try {
      // The host server says why a page can't be shown in the words that PreviewPage has.
      return (await this.connection.request('previewPage', { file })) as PreviewPage;
    } catch (error) {
      return { unavailable: HostServerConnection.lacksMethod(error) ? 'outdated' : 'offline' };
    }
  }

  // What file there holds now, as text, named as Claude names it in a session that works in
  // folder: by its absolute path, or by its path from there. Or why that can't be said, as
  // TextFiles gives it, or as with a page (see previewPage), when the request fails.
  async readTextFile(file: string, folder: string): Promise<TextFile> {
    try {
      return await this.connection.request('readTextFile', { file, folder });
    } catch (error) {
      return { unavailable: HostServerConnection.lacksMethod(error) ? 'outdated' : 'offline' };
    }
  }

  // What's at folder there, an absolute path, or 'unknown' when the host server is from before
  // it could say. A host just added may still be connecting, as the app connects to it anew
  // once it's set up, so it waits for that a while (FOLDER_CHECK_WAIT_MS). Rejects while the
  // app can't reach the host after that.
  async checkFolder(folder: string) {
    await this.connection.untilConnectedWithin(HostClient.FOLDER_CHECK_WAIT_MS);
    try {
      return (await this.connection.request('checkFolder', { folder })).found;
    } catch (error) {
      if (HostServerConnection.lacksMethod(error)) return 'unknown';
      throw error;
    }
  }

  // Makes the git worktree there for a fork of the session that works in folder, and resolves
  // with what came of it (see Worktrees.make in app/host/src/worktrees/worktrees.ts). Rejects
  // with why it couldn't, such as that the host is offline, or that its host server is too
  // old, with where to update it.
  async makeWorktree(folder: string): Promise<MadeWorktree> {
    try {
      // The host server makes a worktree, or none, as MadeWorktree has it.
      return (await this.connection.request('makeWorktree', { folder })) as MadeWorktree;
    } catch (error) {
      throw this.outdated(error, 'fork a session') ?? error;
    }
  }

  // Removes the worktree there of the fork that worked in folder (see Worktrees.remove), once
  // the app is connected to the host, however long that takes.
  async removeWorktree(folder: string) {
    await this.connection.untilConnected();
    await this.connection.request('removeWorktree', { folder });
  }

  // Whether the host keeps copies of your skills and plugins, for claude to start with there, as its
  // host server said as the app last connected to it, or undefined until the app has connected to it
  // since it started. One from before it could doesn't, until it's updated, and has none of the three
  // below either.
  keepsCopies() {
    return this.connection.keepsCopies();
  }

  // Those of copies, versions of skills and plugins of yours, that the host has no copy of, or not as
  // it was written (see CopiesFolder in app/host/src/host-server/copies-folder/). Rejects when the
  // host server can't say, and while the app can't reach the host.
  async missingCopies(copies: CopyVersion[]) {
    const { missing } = await this.connection.request('missingCopies', { copies });
    return missing;
  }

  // Writes copy there, for each claude that starts with that version from then on. Rejects when it
  // can't be written, as on a full disk.
  async writeCopy(copy: FolderCopy) {
    await this.connection.request('writeCopy', copy);
  }

  // Takes what version 1.11.0 or 1.12.0 of the app copied to the .floqix folder of the project in
  // folder there, an absolute path, out of it again, for the app whose ID is app (see
  // AppInstance.id, and FloqixFolder.clear in app/host/src/floqix-folder/). Rejects with why it couldn't,
  // such as that the folder came with the project.
  async clearFloqixFolder(folder: string, app: string) {
    await this.connection.request('clearFloqixFolder', { folder, app });
  }

  // What the .floqix folder of the project in folder there, an absolute path, has copies of (see
  // FloqixFolder in app/host/src/floqix-folder/), once it's made, unless it was there already. In
  // this and the three below, the copies are those of the app whose ID is app (see AppInstance.id).
  // It's undefined when the host server is from before copies (see isBeforeCopies). Rejects when the
  // folder can't be made, and while the app can't reach the host.
  async floqixFolder(folder: string, app: string) {
    if (this.isBeforeCopies()) return undefined;
    return this.connection.request('floqixFolder', { folder, app });
  }

  // Writes copies in that folder, each in place of the one there by its name. Rejects when they
  // can't be written.
  async copyToFloqixFolder(folder: string, app: string, copies: CustomizationCopies) {
    await this.connection.request('copyToFloqixFolder', { folder, app, ...copies });
  }

  // Deletes the copies in that folder whose IDs are in ids (see FloqixFolder.remove), but for a
  // plugin that a claude which still runs there was started with. Rejects when they can't be deleted.
  async removeFromFloqixFolder(folder: string, app: string, ids: string[]) {
    await this.connection.request('removeFromFloqixFolder', { folder, app, ids });
  }

  // How each copy in that folder whose ID is in ids is now, or why that can't be told, as
  // FloqixFolder gives it, or 'outdated' when the host server is from before copies (see
  // isBeforeCopies). Rejects when the copies can't be read, and while the app can't reach the host.
  async floqixFolderCopies(folder: string, app: string, ids: string[]): Promise<FoundCopies> {
    if (this.isBeforeCopies()) return { unavailable: 'outdated' };
    return this.connection.request('floqixFolderCopies', { folder, app, ids });
  }

  // Whether the host server that the app is connected to is from before claude there loaded the
  // copies in a project's .floqix folder. Version 1.11.0's keeps the copies all the same, but to go by
  // them would be to say that Claude has a skill there when it hasn't.
  private isBeforeCopies() {
    return this.status() === 'connected' && !this.connection.loadsCopies();
  }

  // What the health checks there found as they last ran, or undefined while they haven't yet;
  // or with now, once they've run again. On the local machine, they check the claude the app
  // runs there. Rejects when the host server is from before it had any, and when the
  // connection drops before it has answered.
  async healthReport({ now = false } = {}) {
    const { report } = await this.connection.request('health', { ...(now ? { now } : {}), ...(this.isLocal() ? { claude: ClaudeCommand.forHostServer() } : {}) });
    return report;
  }

  // The newest events that the event bus there has received, up to limit of them, or undefined
  // when there's no newer list than the one whose revision is seen, nor any at all where the host
  // server is from before it stored them. Rejects while the app can't reach the host, and when the
  // host server can't say.
  async busEvents(limit: number, seen?: string) {
    try {
      return (await this.connection.request('busEvents', { limit, seen })).list;
    } catch (error) {
      if (HostServerConnection.lacksMethod(error)) return undefined;
      throw error;
    }
  }

  // Starts claude there with args, as soon as the app can reach the host, in the folder cwd,
  // or without one, where a claude that's in no project works (see ownFolder). purpose says
  // what it's for in the name of its process, such as tab3 for the chat of tab 3, in letters
  // and digits. With links, the app is handed each page it opens in a browser, and with
  // plugin, it has the app's own plugin, whose files these are (see AppPlugin). With copies, it
  // has the copies in its project's .floqix folder that copies resolves with, which claude waits
  // for each time the app is about to start it. A host server from before it could load them
  // starts claude without. ClaudeCliProvider alone asks for one, for the rest of the app.
  startClaude(purpose: string, args: string[], { cwd = this.ownFolder(), links, plugin, copies }: HostClaudeOptions = {}) {
    const claude = this.isLocal() ? ClaudeCommand.forHostServer() : undefined;
    return new HostClaudeCli(this.connection, this.connection.newProcessName(purpose), args, cwd, { links, plugin, copies, claude });
  }

  // Takes up the claude that the app left running there when it last quit, which had got as
  // far as left says (see progress in ClaudeCli).
  takeUpClaude(left: HostClaudeProgress) {
    return HostClaudeCli.takeUp(this.connection, left);
  }

  // Starts Claude Code's installer there, as soon as the app can reach the host. onStage is
  // told each stage it goes on to.
  installClaudeCode(onStage?: (stage: string) => void) {
    return new ClaudeInstaller(this.connection, onStage);
  }

  // Has the host server there update itself to its latest version, and gives that version once
  // it's installed, or why it couldn't be. The server then restarts, so the app connects to it
  // again (see "Updating itself" in app/host/CLAUDE.md, at the repository's root).
  async update(): Promise<HostUpdateResult> {
    const wasConnected = this.status() === 'connected';
    try {
      const { version } = await this.connection.request('update', {});
      return { version };
    } catch (error) {
      if (wasConnected && this.status() !== 'connected') return { error: `The connection to ${this.host.name} dropped before it had updated.` };
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }

  // The folder that a claude there works in when it's in no project, such as one that signs
  // Claude in: where the app was started on the local machine, /workspace in a
  // container, or, as undefined, the home folder on an SSH host.
  private ownFolder() {
    if (this.isLocal()) return process.cwd();
    return this.host.linux ? undefined : HostClient.WORKSPACE;
  }

  // The error that says the host server is too old for action, with where to update it, when
  // error, which it rejected a request with, says that it has no such request.
  private outdated(error: unknown, action: string) {
    return HostServerConnection.lacksMethod(error) ? new Error(HostUpdateWords.tooOld(this.host, action), { cause: error }) : undefined;
  }
}
