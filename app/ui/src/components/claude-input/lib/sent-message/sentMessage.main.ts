// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// a message you've sent that starts a run in a chat, as the chat's claude gets it (see
// TabClaudeManager.ask): the ID of its run, and what it says to claude, with the files attached
// to it, beside the options that claude answers it with (see ClaudeOptions).
//
// It goes on in the session of the chat's last answer (sessionId), in the chat's folder (cwd), or
// starts one, a fork's own from where it forks (forkFrom; see TabClaudeManager.ask). A fork's
// first message also tells its Claude about the folders its conversation worked in before (see
// ForkNote). The prompt goes in on stdin, so no shell or quoting is involved.
//
// A chat whose session is on a host has its claude run there, through the app's client of the
// host (host; see TabClaude), in its project's folder there, which the host server checks as it
// starts claude. claude there can't read files on the local machine, so only images go with its
// messages (see Attachments.contentOf).
import fs from 'node:fs';
import type { AskRequest, ForkPoint, ModelPick } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { Attachments } from '../attachments/attachments.main.ts';
import type { ClaudeOptions } from '../interfaces/ClaudeOptions.main.ts';
import { ModelPicks } from '../modelPicks.main.ts';
import { PermissionModes } from '../permission-mode/permissionModes.ts';
import { SessionFolder } from '../sessionFolder.main.ts';
import { ForkNote } from './forkNote.main.ts';

export class SentMessage implements ClaudeOptions {
  // The ID of its run (see ChatRuns).
  readonly runId: string;
  readonly content: MessageContent;
  readonly permissionMode: string;
  readonly pick: ModelPick;
  readonly sessionId?: string;
  readonly forkFrom?: ForkPoint;
  readonly cwd?: string;
  readonly host?: HostClient;

  private constructor(runId: string, content: MessageContent, { permissionMode, pick, sessionId, forkFrom, cwd, host }: ClaudeOptions) {
    this.runId = runId;
    this.content = content;
    this.permissionMode = permissionMode;
    this.pick = pick;
    this.sessionId = sessionId;
    this.forkFrom = forkFrom;
    this.cwd = cwd;
    this.host = host;
  }

  // The message that the page asks to send (request), to the claude on host, or on the local
  // machine when it's left out, with its files copied for claude to read. Rejects with what went
  // wrong when it can't go, such as a file attached to it that has gone.
  static async from(request: AskRequest, host?: HostClient) {
    const { runId, prompt, permissionMode, files = [] } = request;
    // What a page may leave out (see AskRequestCheck): a session that isn't in a project has no
    // folder, and its claude starts where the app did.
    const cwd = request.cwd ?? undefined;
    const sessionId = request.sessionId ?? undefined;
    const forkFrom = request.forkFrom ?? undefined;
    const pick = request.pick ?? ModelPicks.NONE;
    // A permission mode that isn't one of PermissionModes' is refused rather than left out, as
    // claude would then run in whatever mode its own settings pick.
    if (!PermissionModes.find(permissionMode)) throw new Error(`The app doesn't know the permission mode "${permissionMode}".`);
    if (!Attachments.filesAreValid(files)) throw new Error("The app couldn't tell which files were attached.");
    if (host && cwd === undefined) throw new Error(`The app couldn't tell which folder on ${host.host.name} the session is in.`);
    // Checked first, as claude given a folder that's gone fails as if it weren't installed.
    const problem = cwd === undefined || host ? undefined : await SessionFolder.problemWith(cwd);
    if (problem) throw new Error(problem);
    const written = await Attachments.contentOf(prompt, files, host !== undefined);
    // A fork's first message tells its Claude where it works now.
    const content = forkFrom && !sessionId ? ForkNote.withNote(written, prompt, ForkNote.of(request.formerFolders ?? [], cwd)) : written;
    // Made now, so files on a message steered in later can be read in this run too.
    await fs.promises.mkdir(Attachments.FOLDER, { recursive: true });
    return new SentMessage(runId, content, { permissionMode, pick, sessionId, forkFrom, cwd, host });
  }
}
