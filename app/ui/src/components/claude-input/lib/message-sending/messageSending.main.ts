// Runs in the main process (see the top of main.ts): sending Claude the messages of a chat,
// one that starts a run, and one steered into the run under way. It checks each and copies its
// files, and then publishes it on the app's event bus (see AppEventBus), for MessageDispatcher
// to hand to the claude the chat works with (see "The app's event bus" in CLAUDE.md, in
// src/lib/).
import fs from 'node:fs';
import { AppEventBus } from '../../../../lib/appEventBus.main.ts';
import type { AskRequest, PermissionMode, SendResult, SteerRequest } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import { HostClients } from '../../../../lib/host-clients/hostClients.main.ts';
import { Attachments } from '../attachments/attachments.main.ts';
import { MessageSentEvent } from './bus-events/messageSentEvent.main.ts';
import { MessageSteeredEvent } from './bus-events/messageSteeredEvent.main.ts';
import { ChatRuns } from '../chat-runs/chatRuns.main.ts';
import type { ClaudeRun } from '../chat-runs/claudeRun.main.ts';
import type { ChatPage } from '../chat-page/chatPage.main.ts';
import { ModelPicks } from '../modelPicks.main.ts';
import { PageInput } from '../pageInput.main.ts';
import { SessionFolder } from '../sessionFolder.main.ts';
import { TabClaudeManager } from '../tab-claude-manager/tabClaudeManager.main.ts';
import { AskRequestCheck } from './askRequestCheck.main.ts';
import { ForkNote } from './forkNote.main.ts';

// Hands each message published here to the claude of its chat.
import './messageDispatcher.main.ts';

export class MessageSending {
  // The permission modes the page can ask for, as claude's --permission-mode flag names
  // them. Any other value is refused rather than left out, because claude would then run
  // in whatever mode its own settings pick.
  private static readonly PERMISSION_MODES: PermissionMode[] = ['auto', 'manual', 'acceptEdits', 'dontAsk', 'bypassPermissions'];

  // What the page is told of a message that came too late to steer.
  private static readonly TOO_LATE: SendResult = { error: "Claude finished before the message could join its turn, so it's sent next instead." };

  // Has the claude of the chat in page answer a message (request; see AskRequest), in a run with
  // the page's ID for it (see ChatRuns), which is there from the start, for you to stop, and
  // returns {} with the message on its way, or { error } when the page asked for it in a way
  // that can't be one (see AskRequestCheck). What comes of it goes to the page, as TabClaude
  // says.
  static ask(page: ChatPage, request: AskRequest): SendResult {
    const problem = AskRequestCheck.problemWith(request);
    if (problem) return { error: problem };
    void MessageSending.send(ChatRuns.start(page, request.runId), request);
    return {};
  }

  // Sends the message that request asks for, in the run it starts (run), which ends with what
  // went wrong when it can't go, such as a file attached to it that has gone.
  //
  // The message goes on in the session of the chat's last answer (sessionId), in the chat's
  // folder (cwd), or starts one, a fork's own from where it forks (forkFrom; see
  // TabClaudeManager.ask). A fork's first message also tells its Claude about the folders its
  // conversation worked in before (formerFolders; see ForkNote). The prompt goes in on stdin,
  // so no shell or quoting is involved.
  //
  // A chat whose session is on a host has its claude run there, through the app's
  // client of the host (host; see TabClaude), in its project's folder there, which the
  // host server checks as it starts claude. claude there can't read files on the local
  // machine, so only images go with its messages (see Attachments.hostMessageContent).
  private static async send(run: ClaudeRun, request: AskRequest) {
    const { runId, prompt, permissionMode, files = [] } = request;
    // What a page may leave out (see AskRequestCheck): a session that isn't in a project has no
    // folder, and its claude starts where the app did.
    const cwd = request.cwd ?? undefined;
    const sessionId = request.sessionId ?? undefined;
    const forkFrom = request.forkFrom ?? undefined;
    const pick = request.pick ?? ModelPicks.NONE;
    const host = request.hostId == null ? undefined : HostClients.of(request.hostId);
    const fail = (error: string) => run.end({ error });
    if (!MessageSending.PERMISSION_MODES.includes(permissionMode)) return fail(`The app doesn't know the permission mode "${permissionMode}".`);
    if (!Attachments.filesAreValid(files)) return fail("The app couldn't tell which files were attached.");
    if (host && cwd === undefined) return fail(`The app couldn't tell which folder on ${host.host.name} the session is in.`);
    // Checked first, as claude given a folder that's gone fails as if it weren't installed.
    const problem = cwd === undefined || host ? undefined : await SessionFolder.problemWith(cwd);
    if (problem) return fail(problem);
    let content: MessageContent;
    try {
      content = await MessageSending.messageContent(prompt, files, host !== undefined);
      // A fork's first message tells its Claude where it works now (see
      // ForkNote).
      if (forkFrom && !sessionId) content = ForkNote.withNote(content, prompt, ForkNote.of(request.formerFolders ?? [], cwd));
      // Made now, so files on a message steered in later can be read in this run too.
      await fs.promises.mkdir(Attachments.FOLDER, { recursive: true });
    } catch (error) {
      // What messageContent and mkdir reject with is always an Error.
      return fail((error as Error).message);
    }
    AppEventBus.bus.publish(new MessageSentEvent({ runId, content, permissionMode, pick, sessionId, forkFrom, cwd, host }));
  }

  // Steers a message, with any files attached to it, into a run while claude works on it (see
  // SteerRequest), and resolves with {} once it's on its way, or { error } when it couldn't go:
  // the run has ended, or a file couldn't be attached.
  static async steer({ runId, messageId, prompt, files = [] }: SteerRequest): Promise<SendResult> {
    const run = ChatRuns.get(runId);
    if (!run?.canSteer()) return MessageSending.TOO_LATE;
    if (!PageInput.isId(messageId)) return { error: "The app couldn't tell which message to steer." };
    if (!Attachments.filesAreValid(files)) return { error: "The app couldn't tell which files were attached." };
    let content: MessageContent;
    try {
      content = await MessageSending.messageContent(prompt, files, TabClaudeManager.of(run.page.tabId)?.onHost() ?? false);
    } catch (error) {
      // What messageContent rejects with is always an Error.
      return { error: (error as Error).message };
    }
    const steered = new MessageSteeredEvent(runId, messageId, content);
    AppEventBus.bus.publish(steered);
    return (await steered.joined.promise) ? {} : MessageSending.TOO_LATE;
  }

  // What a message (prompt) with the files attached to it (their paths on disk) says to
  // claude, once the files are copied for it (see Attachments.stage): to the claude on the
  // local machine, as Attachments.messageContent puts it, and to one on a host (onHost), as
  // Attachments.hostMessageContent does. Rejects with what went wrong, such as a file that
  // has gone.
  private static async messageContent(prompt: string, files: string[], onHost: boolean) {
    const copies = await Attachments.stage(files);
    return onHost ? Attachments.hostMessageContent(prompt, copies) : Attachments.messageContent(prompt, copies);
  }
}
