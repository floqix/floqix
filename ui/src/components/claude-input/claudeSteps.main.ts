// Runs in the main process (see the top of main.ts): turns what claude prints while it
// works on an answer, one stream-json message per line (see TabClaude in
// lib/tab-claude/tabClaude.main.ts), into the steps the chat shows. Each step is one of:
// - { id, type: 'text', text }: what Claude wrote between its tool calls.
// - { id, type: 'thinking', text }: the summary of Claude's thinking, when claude sends
//   one. It sends most thinking with no text at all, and those are left out.
// - { id, type: 'tool', tool, kind, status, input, ... }: a tool call, by the tool's name
//   (tool), with what came of it once it's done. kind says how the chat shows it:
//   'write' for a tool that changes a file (WRITE_TOOLS), 'command' for one that runs a
//   shell command (COMMAND_TOOLS), 'agent' for one that starts a subagent (AGENT_TOOLS),
//   'question' for the one that asks you questions (see AskedQuestions), and 'tool' for
//   the rest. status is 'running' until its result comes, then 'done', or 'failed' when
//   claude says the call failed, or 'stopped' when you stopped Claude while it ran (see
//   stop). input is what Claude called it with, truncated (see inputOf). Once it's done:
//   - a command has output, what it printed, and exitCode when it exited non-zero
//     (see commandResult);
//   - a write has file: { path, added, additions, deletions, patch, patchCut }, the
//     change it made (see writeResult), or error when it failed;
//   - a question has answers, yours to each question, or reply, what you wrote in place
//     of answering them (see AskedQuestions.answered);
//   - an agent, and any other tool, has result, its answer (see payload).
// Their types are Step and the rest in src/lib/bridge.ts.
//
// A subagent's own steps come too, as the Claude Code extension for VS Code shows them,
// as the user asked: each with parent, the ID of the call that started the subagent (the
// Agent tool). As there, a subagent keeps its steps to itself once it runs in the
// background, and so does one that a subagent started: only the steps of a subagent the
// conversation itself started come, while its call runs (see showsSteps). The prompt the
// subagent was given is its call's input, and what it answered is its call's result.
import type { AgentDetails, BackgroundCommand, CutPayload, FileChange, Step, ToolStep } from '../../lib/bridge.ts';
import type { ContentBlock } from './ClaudeInput.main.ts';
import type { CallTimes } from './lib/interfaces/CallTimes.main.ts';
import type { StreamMessage } from './lib/interfaces/StreamMessage.main.ts';
import type { ToolUseResult } from './lib/interfaces/ToolUseResult.main.ts';
import { AskedQuestions } from './lib/askedQuestions.main.ts';
import { CommandOutput } from './lib/commandOutput.main.ts';
import { ModelName } from './modelName.main.ts';

// A tool's result, in a message claude sends back to Claude.
type ToolResultBlock = Extract<ContentBlock, { type: 'tool_result' }>;

// One ClaudeSteps follows one claude run's steps. read(message) takes each message
// claude prints and returns the steps it added or changed, each a copy of the step as it
// is now, for the chat to show as they come. take(reply) hands over the steps since the
// last answer, for the answer to keep, and starts afresh. reply is the answer's text,
// which the chat shows as the reply: the text steps at the end that make it up are left
// out, so the reply doesn't show twice.
//
// stop() says you've stopped what Claude is answering (see interrupt in
// lib/tab-claude/tabClaude.main.ts). claude then fails each call it was running,
// with a note for Claude that the call was stopped, and such a call is 'stopped' rather
// than 'failed', without the note, which says nothing of what the call did. A call that
// has no result when the steps are taken, such as one of a subagent's, is 'stopped' too.
// Taking them ends the stop, as the answer it stopped has come.
//
// A subagent in the background works on after the answer that started it, until claude
// says it has ended. Once its answer's steps are taken, what claude says of it goes to
// onBackground rather than with the steps of the turn under way: its call as it is then,
// each time that changes, the last time as it ended, for the chat to show in that
// answer. inBackground() gives those still at work, each as it is now, and end() says
// claude has ended, which ends them too: each is stopped, and said so.
//
// A command that runs in the background goes the same way. Its call returns at once, or
// as it moves there, such as when it runs past its timeout, and claude goes on saying
// how it runs (see readCommand): its step gets background, its task's ID and its state,
// until claude says it has ended, and how, with its exit code. What it prints doesn't
// come by itself: commandsToRead() names those running, to read the end of their output,
// and output(taskId, text) keeps the last line of what was read (see readOutputs in
// lib/tab-claude/tabClaude.main.ts).
export class ClaudeSteps {
  // The tools that change a file. The chat shows each with its diff.
  private static readonly WRITE_TOOLS = new Set(['Edit', 'MultiEdit', 'Write', 'NotebookEdit']);

  // The tools that run a shell command. claude names its shell tool after the shell it
  // runs, so either may come.
  private static readonly COMMAND_TOOLS = new Set(['Bash', 'PowerShell']);

  // The tool that starts a subagent: Agent, which Claude Code called Task before.
  private static readonly AGENT_TOOLS = new Set(['Agent', 'Task']);

  // How much of a step is kept, in characters: a tool's input or answer up to 8K, the
  // last 64K of what a command printed, which is where a build or test run says how it
  // went, and the first 16K of a file's diff. Past them a step would cost more to send and
  // save than a reader gets from it. A permission request keeps as much (see
  // claudePermissions.main.ts).
  static readonly MAX_PAYLOAD = 8 * 1024;
  private static readonly MAX_OUTPUT = 64 * 1024;
  static readonly MAX_PATCH = 16 * 1024;

  private readonly onBackground: (call: ToolStep) => void;
  private steps: Step[] = [];
  private calls = new Map<string, ToolStep>();
  private stopping = false;
  // What each write was called with, by its ID, until its result comes, for a result
  // that comes without the change (see writeResult).
  private writes = new Map<string, Record<string, unknown>>();
  // The IDs of the agent calls whose subagent runs in the background: Claude asked for
  // it (run_in_background), or claude says so as the subagent starts (task_started).
  private background = new Set<string>();
  // The call of each subagent's or command's task, by the task's ID, as claude names the
  // task alone in some of what it says of it.
  private tasks = new Map<string, string>();
  // The calls of answers already taken whose subagent or command works on in the
  // background, by their IDs, each as it is now (see onBackground above).
  private readonly later = new Map<string, ToolStep>();

  constructor(onBackground: (call: ToolStep) => void = () => {}) {
    this.onBackground = onBackground;
  }

  // How the chat shows a call to the tool named tool (see kind above). A permission
  // request for one is shown the same way (see claudePermissions.main.ts).
  static kindOf(tool: string): ToolStep['kind'] {
    if (ClaudeSteps.WRITE_TOOLS.has(tool)) return 'write';
    if (ClaudeSteps.COMMAND_TOOLS.has(tool)) return 'command';
    if (tool === AskedQuestions.TOOL) return 'question';
    return ClaudeSteps.AGENT_TOOLS.has(tool) ? 'agent' : 'tool';
  }

  // The change a write's input asks for (call: what Claude called it with), as a diff's
  // lines: each edit's old text as removed lines and its new text as added ones, and a
  // whole file's content, or a notebook cell's, as added lines. Unlike the result's
  // hunks, these have no line numbers and no unchanged lines around them. A permission
  // request for a write shows the change it asks for this way (see
  // claudePermissions.main.ts).
  static callPatchLines(call: Record<string, unknown> = {}) {
    const edit = (each: unknown) => {
      const fields = each && typeof each === 'object' ? (each as Record<string, unknown>) : {};
      return [...ClaudeSteps.diffLines(fields.old_string, '-'), ...ClaudeSteps.diffLines(fields.new_string, '+')];
    };
    if (Array.isArray(call.edits)) return call.edits.flatMap(edit);
    if (typeof call.content === 'string') return ClaudeSteps.diffLines(call.content, '+');
    if (typeof call.new_source === 'string') return ClaudeSteps.diffLines(call.new_source, '+');
    return edit(call);
  }

  read(message: StreamMessage): Step[] {
    if (message.type === 'system' && message.subtype?.startsWith('task_')) return this.readTask(message);
    const parent = message.parent_tool_use_id || undefined;
    if (parent && !this.showsSteps(parent)) return [];
    if (message.type === 'assistant') return this.readAssistant(message, parent);
    // A subagent's prompt comes as a message of its own, with no results in it: its
    // call's input has it already.
    if (message.type !== 'user' || message.isReplay || !Array.isArray(message.message?.content)) return [];
    return this.readResults(message.message.content, message.tool_use_result);
  }

  take(reply?: string) {
    // Up to the last step that isn't text of the reply's (see above).
    const last = this.steps.findLastIndex((step) => step.type !== 'text' || step.parent || !reply?.includes(step.text.trim()));
    const taken = this.steps.slice(0, last + 1);
    if (this.stopping) {
      for (const step of taken) {
        if (step.type !== 'tool' || step.status !== 'running') continue;
        step.status = 'stopped';
        this.stopAgent(step);
      }
    }
    // A subagent at work in the background goes on after its answer (see onBackground),
    // and so does a command running there.
    for (const id of this.background) {
      const call = this.calls.get(id);
      if (call?.agent?.state === 'working') this.later.set(id, { ...call });
    }
    for (const call of this.calls.values()) {
      if (call.background?.state === 'running') this.later.set(call.id, { ...call });
    }
    this.steps = [];
    this.calls = new Map();
    this.writes = new Map();
    this.background = new Set();
    this.tasks = new Map([...this.tasks].filter(([, id]) => this.later.has(id)));
    this.stopping = false;
    return taken;
  }

  // The steps of the answer under way so far, each as it is now.
  underWay(): Step[] {
    return this.steps.map((step) => ({ ...step }));
  }

  // When each subagent and command in the background that it still follows started, and
  // when it ended, by its call's ID, for an app that opens again to give back (see
  // setTimes): claude's messages, read again then, don't say.
  times(): Record<string, CallTimes> {
    const times: Record<string, CallTimes> = {};
    for (const [id, call] of [...this.later, ...this.calls]) {
      const timed = call.agent ?? call.background;
      if (timed) times[id] = { startedAt: timed.startedAt, ...(timed.endedAt === undefined ? {} : { endedAt: timed.endedAt }) };
    }
    return times;
  }

  // Gives the subagents and commands it follows the times they had (times), once claude's
  // messages have been read again.
  setTimes(times: Record<string, CallTimes>) {
    for (const [id, call] of [...this.later, ...this.calls]) {
      if (!times[id]) continue;
      if (call.agent) call.agent = { ...call.agent, ...times[id] };
      if (call.background) call.background = { ...call.background, ...times[id] };
    }
  }

  // The subagents and commands of answers already taken still at work in the background,
  // each as its call is now.
  inBackground() {
    return [...this.later.values()]
      .filter((call) => call.agent?.state === 'working' || call.background?.state === 'running')
      .map((call) => ({ ...call }));
  }

  // Whether claude still has a subagent or command of an answer already taken in the
  // background: one at work, or one it has said is done (task_updated) but not yet that
  // it has ended (task_notification), after which it tells Claude what came of it.
  anyInBackground() {
    return this.later.size > 0;
  }

  // The task IDs of the commands running in the background, of the answer under way and
  // of those already taken, to read the end of their output by (see output).
  commandsToRead() {
    const ids: string[] = [];
    for (const call of [...this.calls.values(), ...this.later.values()]) {
      if (call.background?.state === 'running' && call.background.taskId) ids.push(call.background.taskId);
    }
    return ids;
  }

  // What the command with the task ID taskId has printed lately (text, the end of its
  // output), whose last line that isn't blank its step keeps (see CommandOutput.lastLine).
  // Returns its call as it is now, when that's new and the call is of this answer; one of
  // an answer already taken goes to onBackground.
  output(taskId: string, text: string): Step[] {
    const id = this.tasks.get(taskId);
    const earlier = id === undefined ? undefined : this.later.get(id);
    const call = id === undefined ? undefined : (this.calls.get(id) ?? earlier);
    const lastLine = CommandOutput.lastLine(text);
    if (!call?.background || call.background.lastLine === lastLine) return [];
    call.background = { ...call.background, lastLine };
    if (!earlier) return [{ ...call }];
    this.onBackground({ ...call });
    return [];
  }

  // claude has ended, and the subagents and commands it ran in the background with it:
  // each still at work is stopped, and said so (see onBackground).
  end() {
    for (const call of this.later.values()) {
      if (call.agent?.state === 'working') {
        call.agent = { ...call.agent, state: 'stopped', endedAt: Date.now() };
        delete call.agent.activity;
        this.onBackground({ ...call });
      } else if (call.background?.state === 'running') {
        call.background = { ...call.background, state: 'stopped', endedAt: Date.now() };
        this.onBackground({ ...call });
      }
    }
    this.later.clear();
  }

  stop() {
    this.stopping = true;
  }

  // Whether the steps of the subagent that the call with this ID started come: only
  // while the call runs, and in the foreground, and only for a call of the
  // conversation's own, not one a subagent made. claude ends the call as its subagent
  // moves to the background, so a subagent's steps stop then.
  private showsSteps(id: string) {
    const call = this.calls.get(id);
    return call?.kind === 'agent' && !call.parent && call.status === 'running' && !this.background.has(id);
  }

  // The steps one of Claude's messages (message) adds, each a copy as it is now (see
  // assistantSteps), with parent, the ID of the call that started the subagent that wrote
  // it, when one did; and that call before them when the message names a model the
  // subagent wasn't known to work with (see agentModel).
  private readAssistant(message: StreamMessage, parent: string | undefined): Step[] {
    this.noteCalls(message);
    const added = ClaudeSteps.assistantSteps(message, parent);
    for (const step of added) {
      this.steps.push(step);
      if (step.type === 'tool') this.calls.set(step.id, step);
    }
    const changed = added.map((step) => ({ ...step }));
    const agent = this.agentModel(parent, message.message?.model);
    return agent ? [agent, ...changed] : changed;
  }

  // Keeps what the calls in one of Claude's messages (message) need once their results
  // come: what each write was called with (see writes), and which agent calls Claude asked
  // to run their subagent in the background (see background).
  private noteCalls(message: StreamMessage) {
    const content = message.message?.content;
    for (const block of Array.isArray(content) ? content : []) {
      if (block.type !== 'tool_use') continue;
      if (ClaudeSteps.WRITE_TOOLS.has(block.name)) this.writes.set(block.id, block.input ?? {});
      if (ClaudeSteps.AGENT_TOOLS.has(block.name) && block.input?.run_in_background === true) this.background.add(block.id);
    }
  }

  // The call that started a subagent (the one with the ID parent), as it is now, when the
  // model that wrote the subagent's message (model) is new to it, or else undefined. The
  // model a subagent works with is the one that writes its messages, rather than a
  // placeholder such as <synthetic> for a message no model wrote.
  private agentModel(parent: string | undefined, model: string | undefined): ToolStep | undefined {
    const agent = parent === undefined ? undefined : this.calls.get(parent);
    if (!agent?.agent || typeof model !== 'string' || model.startsWith('<') || agent.agent.model === ModelName.of(model)) return undefined;
    agent.agent = { ...agent.agent, model: ModelName.of(model) };
    return { ...agent };
  }

  // The calls that the results in a message claude sends back to Claude (content) end,
  // each a copy as its result leaves it (see withResult). claude reports the details of a
  // result beside it (reported, its tool_use_result), which is only clear when the message
  // holds one result. A subagent's results come without them.
  private readResults(content: ContentBlock[], reported: ToolUseResult | undefined): Step[] {
    const results = content.filter((block) => block.type === 'tool_result');
    const details = results.length === 1 ? reported : undefined;
    return results.flatMap((block) => {
      const step = this.calls.get(block.tool_use_id);
      return step ? [this.withResult(step, block, details)] : [];
    });
  }

  // A call (step) as its result (block, with the details claude reports beside it) leaves
  // it, as a copy: stopped, when you've stopped Claude and claude failed the call for it
  // (see stop); or else done or failed, with what came of it (see the top of this file).
  private withResult(step: ToolStep, block: ToolResultBlock, details: ToolUseResult | undefined): Step {
    if (this.stopping && block.is_error === true) {
      step.status = 'stopped';
      this.stopAgent(step);
      this.writes.delete(step.id);
      return { ...step };
    }
    const text = ClaudeSteps.resultText(block.content);
    step.status = block.is_error === true ? 'failed' : 'done';
    if (step.kind === 'command') {
      Object.assign(step, ClaudeSteps.commandResult(text));
      // A command that went on in the background, from the start or as it moved there.
      const taskId = details?.backgroundTaskId;
      if (typeof taskId === 'string' && taskId) {
        this.tasks.set(taskId, step.id);
        step.background = { startedAt: Date.now(), state: 'running', ...step.background, taskId };
      }
    } else if (step.kind === 'write') {
      Object.assign(
        step,
        step.status === 'failed'
          ? { error: text.slice(0, ClaudeSteps.MAX_PAYLOAD) }
          : ClaudeSteps.writeResult(details, step.input, this.writes.get(step.id)),
      );
      this.writes.delete(step.id);
    } else if (step.kind === 'question') {
      if (step.status === 'done') Object.assign(step, AskedQuestions.answered(details));
    } else step.result = ClaudeSteps.payload(text);
    if (step.agent) step.agent = ClaudeSteps.agentEnd(step, details, this.background.has(step.id));
    return { ...step };
  }

  // What claude says of a subagent's task as it works (message, see StreamMessage), on
  // the details of the agent call that started it (see AgentDetails): the task's ID, its
  // type and whether it runs in the background as it starts; its tokens, tool calls and
  // what it's doing as it goes; and how it ended, and when. Returns the call as it is
  // now, or nothing when it isn't one of this answer's: one of an answer already taken,
  // whose subagent works on in the background, goes to onBackground instead, and is
  // forgotten once claude says it has ended (task_notification).
  private readTask(message: StreamMessage): Step[] {
    const id = message.tool_use_id ?? this.tasks.get(message.task_id ?? '');
    const earlier = id === undefined ? undefined : this.later.get(id);
    const call = id === undefined ? undefined : (this.calls.get(id) ?? earlier);
    if (call?.kind === 'command') return this.readCommand(message, call, earlier);
    if (!call?.agent) return [];
    const agent = { ...call.agent };
    const usage = message.usage;
    if (message.subtype === 'task_started') {
      if (message.task_id) {
        this.tasks.set(message.task_id, call.id);
        agent.taskId = message.task_id;
      }
      agent.type ??= message.subagent_type;
      if (message.is_backgrounded === true) {
        this.background.add(call.id);
        agent.background = true;
      }
      agent.state = 'working';
    } else if (message.subtype === 'task_progress') {
      if (message.description) agent.activity = message.description;
    } else if (message.subtype === 'task_updated') {
      agent.state = ClaudeSteps.agentState(message.patch?.status) ?? agent.state;
      if (typeof message.patch?.end_time === 'number') agent.endedAt = message.patch.end_time;
      if (message.patch?.is_backgrounded === true) {
        this.background.add(call.id);
        agent.background = true;
      }
    } else if (message.subtype === 'task_notification') {
      agent.state = ClaudeSteps.agentState(message.status) ?? agent.state;
      agent.endedAt ??= Date.now();
    } else return [];
    if (typeof usage?.total_tokens === 'number') agent.tokens = usage.total_tokens;
    if (typeof usage?.tool_uses === 'number') agent.toolUses = usage.tool_uses;
    if (agent.state !== 'working') delete agent.activity;
    call.agent = agent;
    if (!earlier) return [{ ...call }];
    if (message.subtype === 'task_notification') {
      this.later.delete(call.id);
      if (agent.taskId) this.tasks.delete(agent.taskId);
    }
    this.onBackground({ ...call });
    return [];
  }

  // What claude says of a command's task (message, see StreamMessage), on its call (call):
  // its task's ID, and whether it runs in the background, as it starts (task_started) or
  // moves there (task_updated, is_backgrounded); and how it ends, with task_updated's
  // status and end time, then task_notification's status, with the exit code its summary
  // gives, as in 'Background command "Run the tests" completed (exit code 0)' or
  // '… failed with exit code 1'. A command
  // in the foreground gets nothing: its call says how it went. Returns the call as it is
  // now, or nothing when it's of an answer already taken (earlier), which goes to
  // onBackground instead, and is forgotten once claude says it has ended.
  private readCommand(message: StreamMessage, call: ToolStep, earlier: ToolStep | undefined): Step[] {
    if (message.task_id) this.tasks.set(message.task_id, call.id);
    const moved =
      (message.subtype === 'task_started' && message.is_backgrounded === true) ||
      (message.subtype === 'task_updated' && message.patch?.is_backgrounded === true);
    if (!call.background && !moved) return [];
    const background: BackgroundCommand = { startedAt: Date.now(), state: 'running', ...call.background };
    if (message.task_id) background.taskId = message.task_id;
    if (message.subtype === 'task_updated') {
      background.state = ClaudeSteps.commandState(message.patch?.status, background.exitCode) ?? background.state;
      if (typeof message.patch?.end_time === 'number') background.endedAt = message.patch.end_time;
    } else if (message.subtype === 'task_notification') {
      const exit = /exit code (-?\d+)/.exec(message.summary ?? '');
      if (exit) background.exitCode = Number(exit[1]);
      background.state = ClaudeSteps.commandState(message.status, background.exitCode) ?? background.state;
      background.endedAt ??= Date.now();
    } else if (message.subtype !== 'task_started') return [];
    call.background = background;
    if (!earlier) return [{ ...call }];
    if (message.subtype === 'task_notification') {
      this.later.delete(call.id);
      if (background.taskId) this.tasks.delete(background.taskId);
    }
    this.onBackground({ ...call });
    return [];
  }

  // A command's state, from how claude says its task ended, or is (status: 'completed',
  // 'failed', 'killed' or 'stopped', and 'running' while it runs), and its exit code,
  // when claude has said it: one that completed with a code other than 0 failed.
  private static commandState(status: string | undefined, exitCode: number | undefined): BackgroundCommand['state'] | undefined {
    switch (status) {
      case 'running':
        return 'running';
      case 'completed':
        return exitCode ? 'failed' : 'finished';
      case 'failed':
        return 'failed';
      case 'killed':
      case 'stopped':
        return 'stopped';
      default:
        return undefined;
    }
  }

  // A stopped agent call's subagent is stopped too, unless it works on in the
  // background, as only a stop of its own (see 'claude:stop-agent') ends that.
  private stopAgent(call: ToolStep) {
    if (!call.agent || this.background.has(call.id)) return;
    call.agent = { ...call.agent, state: 'stopped', endedAt: call.agent.endedAt ?? Date.now() };
    delete call.agent.activity;
  }

  // A subagent's state, from how claude says its task ended, or is: 'completed',
  // 'failed', 'killed' or 'stopped', and 'running' while it works.
  private static agentState(status: string | undefined): AgentDetails['state'] {
    switch (status) {
      case 'running':
        return 'working';
      case 'completed':
        return 'finished';
      case 'failed':
        return 'failed';
      case 'killed':
      case 'stopped':
        return 'stopped';
      default:
        return undefined;
    }
  }

  // A tool's input or answer as it's kept: itself while it's small enough, or else a
  // placeholder that says it wasn't kept and how big it was ({ cut: true, size }). An
  // input's placeholder keeps its short text fields, such as a file's path or a search's
  // pattern, so the chat can still name the step.
  private static payload<T>(value: T): T | CutPayload {
    const size = typeof value === 'string' ? value.length : (JSON.stringify(value) ?? '').length;
    if (size <= ClaudeSteps.MAX_PAYLOAD) return value;
    const kept: Record<string, string> = {};
    if (value && typeof value === 'object') {
      for (const [key, field] of Object.entries(value)) {
        if (typeof field === 'string' && field.length <= 300) kept[key] = field;
      }
    }
    return { ...kept, cut: true, size };
  }

  // A text field of what a tool was called with, when it is one.
  private static textField(value: unknown) {
    return typeof value === 'string' ? value : undefined;
  }

  // What a tool was called with, as the step keeps it: a command's command and the
  // description Claude gave it, a write's file (its diff comes with the result), an
  // agent's description and the first MAX_PAYLOAD characters of its prompt (promptCut
  // when that's not all), a question call's questions without their previews (see
  // AskedQuestions.stepInput), and any other tool's whole input (see payload).
  private static inputOf(kind: ToolStep['kind'], input: Record<string, unknown> = {}): Record<string, unknown> {
    if (kind === 'command') {
      return { command: String(input.command ?? '').slice(0, ClaudeSteps.MAX_PAYLOAD), description: input.description };
    }
    if (kind === 'write') return { file_path: input.file_path ?? input.notebook_path };
    if (kind === 'question') return AskedQuestions.stepInput(input);
    if (kind === 'agent') {
      const description = ClaudeSteps.textField(input.description);
      const prompt = ClaudeSteps.textField(input.prompt) ?? '';
      return {
        ...(description !== undefined && { description }),
        prompt: prompt.slice(0, ClaudeSteps.MAX_PAYLOAD),
        ...(prompt.length > ClaudeSteps.MAX_PAYLOAD && { promptCut: true }),
      };
    }
    return ClaudeSteps.payload(input);
  }

  // The text of a tool's result, which claude gives as a string or as blocks of text and
  // images.
  private static resultText(content: string | ContentBlock[] | undefined) {
    if (typeof content === 'string') return content;
    if (!Array.isArray(content)) return '';
    return content.map((block) => (block.type === 'text' ? block.text : block.type === 'image' ? '[image]' : '')).join('\n');
  }

  // What a command printed, its last MAX_OUTPUT characters (outputCut when that's not all),
  // and its exit code when it exited non-zero, which claude puts on a line of its own
  // before the output.
  private static commandResult(text: string) {
    const exit = /^Exit code (\d+)\r?\n?/.exec(text);
    const output = exit ? text.slice(exit[0].length) : text;
    const cut = output.length > ClaudeSteps.MAX_OUTPUT;
    return {
      output: cut ? output.slice(-ClaudeSteps.MAX_OUTPUT) : output,
      outputCut: cut,
      exitCode: exit ? Number(exit[1]) : undefined,
    };
  }

  // text's lines, each after indicator ('+' or '-'), as a diff has them. None for no
  // text.
  private static diffLines(text: unknown, indicator: string) {
    if (typeof text !== 'string' || text === '') return [];
    return text.replace(/\r?\n$/, '').split(/\r?\n/).map((line) => `${indicator}${line}`);
  }

  // The diff a write made, as unified-diff hunks (@@ -1,3 +1,3 @@ and their lines), from
  // what claude reports with its result (result: its tool_use_result): the hunks of the
  // change, or for a file it created, every line as added. A result that comes without
  // them, as a subagent's does, has the change its call asked for (call, see
  // callPatchLines).
  private static writeResult(result: ToolUseResult | undefined, input: Record<string, unknown>, call?: Record<string, unknown>): { file: FileChange } {
    const hunks = Array.isArray(result?.structuredPatch) ? result.structuredPatch : [];
    let lines: string[];
    if (hunks.length > 0) {
      lines = hunks.flatMap((hunk) => [
        `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`,
        ...(hunk.lines ?? []),
      ]);
    } else if (typeof result?.content === 'string') {
      lines = ClaudeSteps.diffLines(result.content, '+');
    } else {
      lines = ClaudeSteps.callPatchLines(call);
    }
    const changes = lines.filter((line) => !line.startsWith('@@'));
    const patch = lines.join('\n');
    return {
      file: {
        path: result?.filePath ?? ClaudeSteps.textField(input.file_path),
        added: result?.type === 'create',
        additions: changes.filter((line) => line.startsWith('+')).length,
        deletions: changes.filter((line) => line.startsWith('-')).length,
        patch: patch.slice(0, ClaudeSteps.MAX_PATCH),
        patchCut: patch.length > ClaudeSteps.MAX_PATCH,
      },
    };
  }

  // The steps one of Claude's messages adds: its text, a thinking summary, and the tool
  // calls it makes, each with parent when a subagent took it (the ID of the call that
  // started the subagent). Each message line has an ID of its own (uuid), so a block's
  // place in it names the block.
  private static assistantSteps(message: StreamMessage, parent?: string): Step[] {
    const content = message.message?.content;
    if (!Array.isArray(content)) return [];
    const from = parent ? { parent } : {};
    return content.flatMap((block, index): Step[] => {
      const id = `${message.uuid}:${index}`;
      if (block.type === 'text' && block.text?.trim()) return [{ id, type: 'text', text: block.text, ...from }];
      if (block.type === 'thinking' && block.thinking?.trim()) return [{ id, type: 'thinking', text: block.thinking, ...from }];
      if (block.type !== 'tool_use') return [];
      const kind = ClaudeSteps.kindOf(block.name);
      const step: ToolStep = { id: block.id, type: 'tool', tool: block.name, kind, status: 'running', input: ClaudeSteps.inputOf(kind, block.input), ...from };
      if (kind === 'agent') step.agent = ClaudeSteps.agentDetails(block.input);
      return [step];
    });
  }

  // The details of an agent call's subagent (call.agent) once the call's result comes,
  // with what claude reports beside it (details): its tokens and tool calls in all, and,
  // for a subagent that worked in the foreground, its end, as the call's. A subagent in
  // the background works on after its call, which only started it.
  private static agentEnd(call: ToolStep, details: ToolUseResult | undefined, background: boolean): AgentDetails | undefined {
    if (!call.agent) return undefined;
    const agent = { ...call.agent };
    if (typeof details?.totalTokens === 'number') agent.tokens = details.totalTokens;
    if (typeof details?.totalToolUseCount === 'number') agent.toolUses = details.totalToolUseCount;
    if (!background && agent.state !== 'stopped') {
      agent.endedAt ??= Date.now();
      agent.state = call.status === 'done' ? 'finished' : 'failed';
      delete agent.activity;
    }
    return agent;
  }

  // What an agent call says of its subagent as it starts (input: what Claude called it
  // with): its type and model, when Claude names them, and whether it runs in the
  // background. claude says the rest as the subagent works (see readTask).
  private static agentDetails(input: Record<string, unknown> = {}): AgentDetails {
    const type = ClaudeSteps.textField(input.subagent_type);
    const model = ClaudeSteps.textField(input.model);
    return {
      startedAt: Date.now(),
      ...(type && { type }),
      ...(model && { model: ModelName.of(model) }),
      background: input.run_in_background === true,
    };
  }
}
