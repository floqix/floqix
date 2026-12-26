// Runs in the main process (see the top of main.ts): taking the messages you send in a
// chat, one that starts a run, and one steered into the run under way. It checks each and
// copies its files, and then publishes it on the app's event bus (see AppEventBus), for
// MessageDispatcher to hand to the claude the chat works with.
import fs from 'node:fs';
import type { WebContents } from 'electron';
import { AppEventBus } from '../../../../lib/appEventBus.main.ts';
import type { ForkPoint, ModelPick, PermissionMode, SendResult } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { Attachments } from '../attachments/attachments.main.ts';
import { MessageSentEvent } from '../bus-events/messageSentEvent.main.ts';
import { MessageSteeredEvent } from '../bus-events/messageSteeredEvent.main.ts';
import { ChatRuns } from '../chatRuns.main.ts';
import { ClaudeRuns } from '../claudeRuns.main.ts';
import { PageInput } from '../pageInput.main.ts';
import { SessionFolder } from '../sessionFolder.main.ts';
import { TabClaude } from '../tab-claude/tabClaude.main.ts';
import { ForkNote } from './forkNote.main.ts';

export class MessageSending {
  // The permission modes the page can ask for, as claude's --permission-mode flag names
  // them. Any other value is refused rather than left out, because claude would then run
  // in whatever mode its own settings pick.
  private static readonly PERMISSION_MODES: PermissionMode[] = ['auto', 'manual', 'acceptEdits', 'dontAsk', 'bypassPermissions'];

  // What the page is told of a message that came too late to steer.
  private static readonly TOO_LATE: SendResult = { error: "Claude finished before the message could join its turn, so it's sent next instead." };

  // Has the claude of the tab with the ID tabId answer a message (prompt) in its chat, with
  // any files attached to it (their paths on disk; images go inside the message, see
  // Attachments.messageContent in attachments.main.ts), in the given permission mode, with
  // the model and effort level picked (pick), in a run with the page's ID runId (see
  // ChatRuns), which is there from the start, for you to stop. What comes of it goes to the
  // page (sender), as TabClaude says.
  //
  // The message goes on in the session of the chat's last answer (sessionId), in the chat's
  // folder (cwd), or starts one, a fork's own from where it forks (forkFrom; see
  // MessageDispatcher). A fork's first message also tells its Claude about the folders
  // its conversation worked in before (formerFolders; see ForkNote). The prompt goes in on stdin, so no shell or quoting is
  // involved.
  //
  // A chat whose session is on a host has its claude run there, through the app's
  // client of the host (host; see TabClaude), in its project's folder there, which the
  // host server checks as it starts claude. claude there can't read files on the local
  // machine, so only images go with its messages (see Attachments.hostMessageContent).
  static async ask(
    sender: WebContents,
    runId: string,
    tabId: number,
    prompt: string,
    sessionId: string | null,
    forkFrom: ForkPoint | null,
    permissionMode: PermissionMode,
    pick: ModelPick,
    files: string[] = [],
    cwd: string | undefined = undefined,
    formerFolders: string[] = [],
    host: HostClient | undefined = undefined,
  ): Promise<void> {
    const run = ClaudeRuns.newRun(runId, tabId);
    ChatRuns.keep(runId, run);
    const fail = (error: string) => ClaudeRuns.deliver(sender, runId, run, { error }, true);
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
      if (forkFrom && !sessionId) content = ForkNote.withNote(content, prompt, ForkNote.of(cwd, formerFolders));
      // Made now, so files on a message steered in later can be read in this run too.
      await fs.promises.mkdir(Attachments.FOLDER, { recursive: true });
    } catch (error) {
      // What messageContent and mkdir reject with is always an Error.
      return fail((error as Error).message);
    }
    AppEventBus.bus.publish(new MessageSentEvent({ page: sender, runId, tabId, content, permissionMode, pick, sessionId, forkFrom, cwd, host }));
  }

  // Steers a message, with any files attached to it, into the run with the ID runId while
  // claude works on it (see ask), and resolves with {} once it's on its way, or
  // { error } when it couldn't go: the run has ended, or a file couldn't be attached.
  // messageId is the page's ID for the message.
  static async steer(runId: string, messageId: string, prompt: string, files: string[] = []): Promise<SendResult> {
    const run = ChatRuns.get(runId);
    if (!run?.steer) return MessageSending.TOO_LATE;
    if (!PageInput.isId(messageId)) return { error: "The app couldn't tell which message to steer." };
    if (!Attachments.filesAreValid(files)) return { error: "The app couldn't tell which files were attached." };
    let content: MessageContent;
    try {
      content = await MessageSending.messageContent(prompt, files, TabClaude.of(run.tabId)?.onHost() ?? false);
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
