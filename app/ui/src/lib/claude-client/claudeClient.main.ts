// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's client of a claude that runs, which has a method for each thing the app
// has claude do, such as sendMessage and setModel, and tells its listener what claude does (see
// ClaudeListener). It's all that knows how the two talk: claude, started with ARGS, takes one
// JSON message to a line on its stdin and prints one to a line on its stdout (stream-json),
// messages to and from Claude, and the requests that the app and claude make of each other, with
// their answers (control requests). The Claude Agent SDK talks to claude the same way, so a
// method has the name of the SDK's (see Query in its TypeScript reference), where that has one.
//
// claude does what it's asked in the order it's asked, without calling the model, but for a
// message, which Claude answers. Once claude has ended, nothing more is answered, which each
// method says in its own way. How claude runs, on the local machine or on a host, and how it
// ends is its ClaudeCli's (see claudeCli.main.ts).
import type { TaskOutput } from '../bridge.ts';
import type { ToolInput } from '../interfaces/ToolInput.ts';
import type { ClaudeCli } from '../claude-cli/claudeCli.main.ts';
import type { ClaudeMcpServer } from './interfaces/ClaudeMcpServer.main.ts';
import { JsonLines } from '../jsonLines.main.ts';
import { ControlAnswers } from './controlAnswers.main.ts';
import { type ControlRequest, ControlRequests } from './controlRequests.main.ts';
import type { ClaudeListener } from './interfaces/ClaudeListener.main.ts';
import type { PermissionAnsweringClaude } from './interfaces/PermissionAnsweringClaude.main.ts';
import type { SkillReloadingClaude } from './interfaces/SkillReloadingClaude.main.ts';
import type { SwitchableClaude } from './interfaces/SwitchableClaude.main.ts';
import type { ImageBlock } from './interfaces/ImageBlock.main.ts';
import type { InitializeReply } from './interfaces/InitializeReply.main.ts';
import type { PermissionUpdate } from './interfaces/PermissionUpdate.main.ts';
import type { StreamMessage } from './interfaces/StreamMessage.main.ts';
import { ReplyReader } from './replyReader.main.ts';
import { StreamMessageHandlers } from './stream-message-handlers/streamMessageHandlers.main.ts';

// What a message to Claude says: its text, or its images and text.
export type MessageContent = string | (ImageBlock | { type: 'text'; text: string })[];

// The answer to claude's request to use a tool: the call goes ahead, called with updatedInput,
// and what updatedPermissions change, if anything, holds from then on; or it doesn't, which
// claude tells Claude with message, and with interrupt, claude ends its turn there.
export type PermissionResult =
  | { behavior: 'allow'; updatedInput: ToolInput; updatedPermissions?: PermissionUpdate[] }
  | { behavior: 'deny'; message: string; interrupt: boolean };

// What came of having claude restore the files Claude changed: those it changes, or would, by
// their absolute paths (files), or why it can't (error).
export type Rewind = { files: string[]; error?: undefined } | { error: string; files?: undefined };

export class ClaudeClient implements PermissionAnsweringClaude, SkillReloadingClaude, SwitchableClaude {
  // claude's arguments that have it talk to the app so. stream-json needs --verbose in print
  // mode (-p).
  static readonly ARGS = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'];

  private readonly cli: ClaudeCli;
  private readonly listener: Partial<ClaudeListener>;
  private readonly requests = new ControlRequests((message) => this.write(message));
  private readonly answers = new ControlAnswers((message) => this.write(message));
  // What takes in each kind of message claude prints.
  private readonly handlers: StreamMessageHandlers;
  private readonly printed = new JsonLines<StreamMessage>();
  // Whether what claude prints now is what it had printed before the app last quit.
  private readingEarlier: boolean;
  // claude's answer to initialize, once it has been asked.
  private initialized: Promise<InitializeReply | undefined> | undefined;

  // The client of the claude that cli runs, which was started with ARGS, for listener to hear of
  // what it does. takenUp is for a claude that the app left running when it last quit, which
  // prints all it has printed again, until it has caught up with the app.
  constructor(cli: ClaudeCli, listener: Partial<ClaudeListener> = {}, { takenUp = false } = {}) {
    this.cli = cli;
    this.listener = listener;
    this.readingEarlier = takenUp;
    this.handlers = new StreamMessageHandlers(listener, this.requests, this.answers);
    cli.on('stdout', (text) => {
      for (const message of this.printed.read(text)) this.read(message);
      if (!this.readingEarlier) listener.allRead?.();
    });
    cli.on('caughtUp', () => {
      this.readingEarlier = false;
      listener.caughtUp?.();
    });
    cli.on('error', () => this.requests.end());
    cli.on('close', () => {
      for (const message of this.printed.end()) this.read(message);
      this.requests.end();
    });
  }

  // Sends Claude a message (content) with the ID id, a UUID, which claude keeps as the message's
  // in the session. claude says when it has taken the message in (see messageTaken in
  // ClaudeListener), if it was started with --replay-user-messages.
  sendMessage(id: string, content: MessageContent) {
    this.cli.sendMessage(ClaudeClient.line({ type: 'user', uuid: id, session_id: '', parent_tool_use_id: null, message: { role: 'user', content } }));
  }

  // Has claude end its turn, and stop any command it's running, as Esc does in Claude Code. It
  // then goes on to the messages it hasn't started on, unless cancelQueued has it drop them.
  interrupt({ cancelQueued = false } = {}) {
    void this.requests.ask(cancelQueued ? { subtype: 'interrupt', cancel_queued: true } : { subtype: 'interrupt' });
  }

  // Switches claude to the permission mode mode, as claude names it, and resolves with why it
  // couldn't, if it couldn't.
  setPermissionMode(mode: string) {
    return this.change({ subtype: 'set_permission_mode', mode });
  }

  // Switches claude to model, by its name or alias, or to its own default with 'default', and
  // resolves with why it couldn't, if it couldn't.
  setModel(model: string) {
    return this.change({ subtype: 'set_model', model });
  }

  // Changes settings while claude runs, as its --settings flag gives them, and resolves with why
  // it couldn't, if it couldn't.
  applyFlagSettings(settings: object) {
    return this.change({ subtype: 'apply_flag_settings', settings });
  }

  // The settings claude works with, or undefined when it couldn't say.
  settings() {
    return this.answerTo({ subtype: 'get_settings' });
  }

  // What claude says as an app starts to talk to it, such as the models it offers and the slash
  // commands it has, or undefined when it couldn't say. claude is asked once.
  initializationResult() {
    this.initialized ??= this.answerTo({ subtype: 'initialize' });
    return this.initialized;
  }

  // The MCP servers claude has, and how each is, or undefined when it couldn't say. claude names
  // each without waiting to connect to it.
  async mcpServerStatus(): Promise<ClaudeMcpServer[] | undefined> {
    const reply = await this.answerTo({ subtype: 'mcp_status' });
    return reply && ReplyReader.mcpServers(reply);
  }

  // Has claude load its plugins again, and resolves with those that loaded, or with undefined
  // when it couldn't.
  reloadPlugins() {
    return this.answerTo({ subtype: 'reload_plugins' });
  }

  // Has claude load its skills again, and resolves with those that loaded, or with undefined when
  // it couldn't.
  reloadSkills() {
    return this.answerTo({ subtype: 'reload_skills' });
  }

  // How much of the account's plan is used, as claude asks Anthropic with the sign-in it has,
  // without what it would work out of its sessions' history; or null or undefined when Anthropic
  // gave it nothing.
  async planLimits() {
    const usage = await this.answerTo({ subtype: 'get_usage', skip_behaviors: true });
    return usage?.rate_limits;
  }

  // The end of what the command with the task ID taskId has printed, or why claude couldn't say.
  async taskOutput(taskId: string): Promise<TaskOutput> {
    return ReplyReader.taskOutput(await this.requests.ask({ subtype: 'get_task_output', task_id: taskId }));
  }

  // Stops one of the subagents or commands claude runs, by its task's ID. What comes of it comes
  // as the task's own messages.
  stopTask(taskId: string) {
    void this.requests.ask({ subtype: 'stop_task', task_id: taskId });
  }

  // Restores the files Claude changed to how they were when claude took in the message with the
  // ID messageId, or with dryRun, only says which files that would change.
  async rewindFiles(messageId: string, { dryRun }: { dryRun: boolean }): Promise<Rewind> {
    return ReplyReader.rewind(await this.requests.ask({ subtype: 'rewind_files', user_message_id: messageId, dry_run: dryRun }));
  }

  // Gives claude the answer (result) to its request with the ID requestId to use a tool (see
  // permissionAsked in ClaudeListener).
  answerPermission(requestId: string, result: PermissionResult) {
    this.answers.give(requestId, result);
  }

  // Gives up on claude, as when it hasn't answered in time: what it was asked is answered as it
  // is once claude has ended, and so is whatever it's asked from now on, and it's ended as its
  // ClaudeCli ends one (see giveUp there).
  giveUp() {
    this.requests.end();
    this.cli.giveUp();
  }

  // Asks claude for a change (request), and resolves with why it couldn't make it, if it
  // couldn't.
  private async change(request: ControlRequest) {
    return ReplyReader.problem(await this.requests.ask(request));
  }

  // Asks claude request, and resolves with what it says back, or with undefined when it couldn't
  // say, as when it doesn't know the request.
  private async answerTo(request: ControlRequest) {
    const { subtype, response } = await this.requests.ask(request);
    return subtype === 'success' ? response : undefined;
  }

  // Takes in a message claude printed.
  private read(message: StreamMessage) {
    if (this.readingEarlier) {
      this.listener.messageReadEarlier?.(message);
      this.handlers.handleEarlier(message);
      return;
    }
    if (ClaudeClient.isOfTurn(message)) this.listener.turnUnderWay?.();
    this.listener.messageRead?.(message);
    this.handlers.handle(message);
  }

  // Whether message is one that claude only prints while it works on a turn: its start, one of
  // Claude's messages, or a call that waits on you.
  private static isOfTurn(message: StreamMessage) {
    return (
      (message.type === 'system' && message.subtype === 'init') ||
      message.type === 'assistant' ||
      (message.type === 'control_request' && message.request?.subtype === 'can_use_tool')
    );
  }

  // message as claude reads it: a line of JSON.
  private static line(message: object) {
    return `${JSON.stringify(message)}\n`;
  }

  private write(message: object) {
    this.cli.write(ClaudeClient.line(message));
  }
}
