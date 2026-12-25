// Runs in the main process (see the top of main.ts): turns what claude prints while it
// works on an answer, one stream-json message per line (see TabClaude in
// lib/tab-claude/tabClaude.main.ts), into the steps the chat shows. Each step is one of:
// - { id, type: 'text', text }: what Claude wrote between its tool calls.
// - { id, type: 'thinking', text }: the summary of Claude's thinking, when claude sends
//   one. It sends most thinking with no text at all, and those are left out.
// - { id, type: 'tool', tool, kind, status, input, ... }: a tool call, by the tool's name
//   (tool), with what came of it once it's done. kind says how the chat shows it:
//   'write' for a tool that changes a file (see ToolKinds), 'command' for one that runs a
//   shell command, 'agent' for one that starts a subagent,
//   'question' for the one that asks you questions (see AskedQuestions), and 'tool' for
//   the rest. status is 'running' until its result comes, then 'done', or 'failed' when
//   claude says the call failed, or 'stopped' when you stopped Claude while it ran (see
//   stop). input is what Claude called it with, truncated (see StepPayloads.inputOf). Once it's done:
//   - a command has output, what it printed, and exitCode when it exited non-zero
//     (see StepPayloads.commandResult);
//   - a write has file: { path, added, additions, deletions, patch, patchCut }, the
//     change it made (see WriteDiff.of), or error when it failed;
//   - a question has answers, yours to each question, or reply, what you wrote in place
//     of answering them (see AskedQuestions.answered);
//   - an agent, and any other tool, has result, its answer (see StepPayloads.of).
// Their types are Step and the rest in src/lib/bridge.ts.
//
// A subagent's own steps come too, as the Claude Code extension for VS Code shows them,
// as the user asked: each with parent, the ID of the call that started the subagent (the
// Agent tool). As there, a subagent keeps its steps to itself once it runs in the
// background, and so does one that a subagent started: only the steps of a subagent the
// conversation itself started come, while its call runs (see showsSteps). The prompt the
// subagent was given is its call's input, and what it answered is its call's result.
import type { BackgroundCommand, Step, ToolStep } from '../../lib/bridge.ts';
import type { CallTimes } from './lib/interfaces/CallTimes.main.ts';
import type { ContentBlock, StreamMessage } from './lib/interfaces/StreamMessage.main.ts';
import type { ToolUseResult } from './lib/interfaces/ToolUseResult.main.ts';
import { AskedQuestions } from './lib/askedQuestions.main.ts';
import { CommandOutput } from './lib/commandOutput.main.ts';
import { StepPayloads } from './lib/stepPayloads.main.ts';
import { SubagentDetails } from './lib/subagentDetails.main.ts';
import { TaskStates } from './lib/taskStates.main.ts';
import { ToolKinds } from './lib/toolKinds.main.ts';
import { WriteDiff } from './lib/writeDiff.main.ts';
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
  private readonly onBackground: (call: ToolStep) => void;
  private steps: Step[] = [];
  private calls = new Map<string, ToolStep>();
  private stopping = false;
  // What each write was called with, by its ID, until its result comes, for a result
  // that comes without the change (see WriteDiff.of).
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
      if (ToolKinds.of(block.name) === 'write') this.writes.set(block.id, block.input ?? {});
      if (ToolKinds.of(block.name) === 'agent' && block.input?.run_in_background === true) this.background.add(block.id);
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
    const text = StepPayloads.resultText(block.content);
    step.status = block.is_error === true ? 'failed' : 'done';
    if (step.kind === 'command') {
      Object.assign(step, StepPayloads.commandResult(text));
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
          ? { error: text.slice(0, StepPayloads.MAX_PAYLOAD) }
          : WriteDiff.of(details, step.input, this.writes.get(step.id)),
      );
      this.writes.delete(step.id);
    } else if (step.kind === 'question') {
      if (step.status === 'done') Object.assign(step, AskedQuestions.answered(details));
    } else step.result = StepPayloads.of(text);
    if (step.agent) step.agent = SubagentDetails.atEnd(step, details, this.background.has(step.id));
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
      agent.state = TaskStates.ofSubagent(message.patch?.status) ?? agent.state;
      if (typeof message.patch?.end_time === 'number') agent.endedAt = message.patch.end_time;
      if (message.patch?.is_backgrounded === true) {
        this.background.add(call.id);
        agent.background = true;
      }
    } else if (message.subtype === 'task_notification') {
      agent.state = TaskStates.ofSubagent(message.status) ?? agent.state;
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
      background.state = TaskStates.ofCommand(message.patch?.status, background.exitCode) ?? background.state;
      if (typeof message.patch?.end_time === 'number') background.endedAt = message.patch.end_time;
    } else if (message.subtype === 'task_notification') {
      const exit = /exit code (-?\d+)/.exec(message.summary ?? '');
      if (exit) background.exitCode = Number(exit[1]);
      background.state = TaskStates.ofCommand(message.status, background.exitCode) ?? background.state;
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

  // A stopped agent call's subagent is stopped too, unless it works on in the
  // background, as only a stop of its own (see 'claude:stop-agent') ends that.
  private stopAgent(call: ToolStep) {
    if (!call.agent || this.background.has(call.id)) return;
    call.agent = { ...call.agent, state: 'stopped', endedAt: call.agent.endedAt ?? Date.now() };
    delete call.agent.activity;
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
      const kind = ToolKinds.of(block.name);
      const step: ToolStep = { id: block.id, type: 'tool', tool: block.name, kind, status: 'running', input: StepPayloads.inputOf(kind, block.input), ...from };
      if (kind === 'agent') step.agent = SubagentDetails.atStart(block.input);
      return [step];
    });
  }
}
