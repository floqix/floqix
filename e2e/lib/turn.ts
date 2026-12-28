import type { TurnLine } from './interfaces/TurnLine.ts';
import type { PermissionRequestsById } from './interfaces/PermissionRequestsById.ts';
import type { UsageWindows } from './interfaces/UsageWindows.ts';

// A turn for the mock claude to answer a message with (see AppOptions.claude): what
// claude prints, in stream-json, as Claude works and answers, written a step at a time,
// such as new Turn().call('read-1', 'Read', { file_path: 'notes.txt' }).result('read-1',
// '…').reply('…'). Each step comes STEP after the one before, from START, unless wait()
// moves the time on. The turn ends (see end) three tenths of a second past a whole second
// (LEEWAY), so the chat says "Worked for 2s" of a turn of a few steps even when the app
// takes up to seven tenths of a second more than the mock to see it through.
export class Turn {
  // When a turn's first step comes, in milliseconds after the mock takes in the
  // message: once it has opened the turn, with its start and its echo of the message, at
  // 1683 ms (see MockClaudeCli.ECHO_AT).
  private static readonly START = 1800;
  private static readonly STEP = 50;
  private static readonly LEEWAY = 300;

  // The model the mock works with unless the test has it work with another, as it names it
  // (see RecordedTurns.MODEL), which a turn's usage is reported under.
  private static readonly MODEL = 'claude-opus-5-5';

  readonly lines: TurnLine[] = [];
  private at = Turn.START;
  // The model that writes what Claude says from here on, once claude has fallen back to
  // another than the one it works with (see fallBack).
  private fallback?: string;

  // Moves the time on by ms before the next step.
  wait(ms: number) {
    this.at += ms;
    return this;
  }

  // Claude thinking, with summary as the summary claude gives of it, or none.
  thinking(summary = '') {
    return this.assistant([{ type: 'thinking', thinking: summary, signature: 'e2e' }]);
  }

  // Claude saying text on the way, before it answers.
  text(text: string, parent?: string) {
    return this.assistant([{ type: 'text', text }], parent);
  }

  // Claude calling the tool name with input, as the call with the ID id, from the
  // subagent started by the call parent when there is one.
  call(id: string, name: string, input: object, parent?: string) {
    return this.assistant([{ type: 'tool_use', id, name, input }], parent);
  }

  // What came of the call with the ID id: text, what Claude is told, and details, claude's
  // own account of it (tool_use_result), such as an edit's hunks, from the subagent started
  // by the call parent when there is one.
  result(id: string, text: string, options: { isError?: boolean; details?: object; parent?: string } = {}) {
    return this.toolResult(id, text, options);
  }

  // The same, with what Claude is told as content blocks, as a subagent's answer is.
  resultBlocks(id: string, blocks: object[], options: { isError?: boolean; details?: object; parent?: string } = {}) {
    return this.toolResult(id, blocks, options);
  }

  // A subagent's prompt, as claude prints it as the subagent's first message, under the
  // call parent that started it.
  prompt(text: string, parent: string) {
    return this.add({ type: 'user', message: { role: 'user', content: [{ type: 'text', text }] }, parent_tool_use_id: parent });
  }

  // claude falling back, for the rest of the turn, from the model it works with (from) to
  // another (to), each by its ID, as when a request to the first failed. It goes on saying
  // that it works with the first, and what Claude says names the second as the model that
  // wrote it.
  fallBack(from: string, to: string) {
    this.fallback = to;
    return this.system('model_fallback', { trigger: 'last_resort', original_model: from, fallback_model: to });
  }

  // One of claude's system messages, of the subtype given, with fields, such as what it
  // says of a task in the background.
  system(subtype: string, fields: object) {
    return this.add({ type: 'system', subtype, ...fields });
  }

  // claude asking the app, as it asks you in Claude Code, before Claude uses a tool, in a
  // request with the ID id (see ToolPermissionAsk in app/ui/src/lib/claude-client/interfaces/).
  // The turn waits there until the app answers.
  ask(id: string, request: object) {
    return this.askTogether({ [id]: request });
  }

  // claude asking the app for several things at once, each as ask has it, by its ID, as when
  // several subagents each want to use a tool. The turn waits there until the app has answered
  // them all.
  askTogether(requests: PermissionRequestsById) {
    return this.add(...Object.entries(requests).map(([id, request]) => ({ type: 'control_request', request_id: id, request: { subtype: 'can_use_tool', ...request } })));
  }

  // Claude reporting what it made (artifact), such as a commit, as the app's harness skill
  // tells it to, in the call with the ID id (see appTool).
  report(id: string, request: string, artifact: object) {
    return this.appTool(id, request, 'report_artifact', artifact, 'Done: it is listed in the side panel beside the chat.');
  }

  // A subagent in the background reporting what it made (artifact), as report has it, as soon as
  // the app has answered what the subagent asked in the step before, in the request with the ID
  // asked, whatever else the turn waits on then. claude prints no more of its call than the
  // request to the app, with the ID request.
  reportAfter(asked: string, request: string, artifact: object) {
    this.lines.push({ at: this.at - Turn.STEP, line: this.appToolRequest(request, 'report_artifact', artifact), after: asked });
    return this;
  }

  // Claude setting the status of the task its session works on (status, as the Tasks page
  // names it), in the call with the ID id (see appTool).
  setTaskStatus(id: string, request: string, status: string) {
    return this.appTool(id, request, 'set_task_status', { status }, `T-1 is at ${status} now. It was at In progress.`);
  }

  // Claude creating a task on the Tasks page (task), as its first there, in the call with the ID
  // id (see appTool).
  createTask(id: string, request: string, task: { name: string; description?: string; project?: string }) {
    return this.appTool(id, request, 'create_task', task, `Created T-1: ${task.name}, in the project Garden. Claude picks it up once the user starts it on the Tasks page.`);
  }

  // Claude changing T-1 on the Tasks page, which was called was, to have the name and the
  // description given, in the call with the ID id (see appTool).
  updateTask(id: string, request: string, was: string, { name, description }: { name: string; description: string }) {
    return this.appTool(id, request, 'update_task', { id: 'T-1', name, description }, `Changed T-1: ${name}. Before the change:\nName: ${was}\nDescription: none`);
  }

  // How close the account is to its usage limit, as claude reports it during a turn:
  // percent of the five-hour window used, which resets at resetsAt (a Date.now() time).
  // Claude Code warns of it, until it's reached at 100%.
  usage(percent: number, resetsAt: number) {
    const reading = { status: percent >= 100 ? 'rejected' : 'allowed_warning', utilization: percent / 100, resetsAt: Math.floor(resetsAt / 1000) };
    return this.add({ type: 'rate_limit_event', rate_limit_info: { ...reading, rateLimitType: 'five_hour' } });
  }

  // How much of each of the plan's limits is used, as claude reports them all during a
  // turn: each window by claude's name for it, such as 'five_hour' or 'seven_day' (windows),
  // with how much of it is used (percent) and when it resets (resetsAt, a Date.now() time),
  // and the status claude gives the one it's about (about): 'allowed', or
  // 'allowed_warning' as Claude Code warns of it, or 'rejected' once it's reached.
  limits(windows: UsageWindows, about: string, status: string) {
    const unifiedWindows = Object.fromEntries(
      Object.entries(windows).map(([window, { percent, resetsAt }]) => [window, { utilization: percent / 100, resetsAt: Math.floor(resetsAt / 1000) }]),
    );
    return this.add({ type: 'rate_limit_event', rate_limit_info: { status, rateLimitType: about, unifiedWindows } });
  }

  // Claude's answer, text, which ends the turn, with used tokens of the model's 200,000
  // token context window taken.
  reply(text: string, used = 84_000) {
    this.assistant([{ type: 'text', text }]);
    return this.end({ subtype: 'success', is_error: false, result: text }, used);
  }

  // The turn ending in an error, as when a request to the model fails: message is what
  // claude says of it.
  error(message: string, used = 84_000) {
    return this.end({ subtype: 'error_during_execution', is_error: true, result: message }, used);
  }

  // The turn ending at once because Claude's sign-in doesn't work, as when Anthropic has
  // rejected it, without asking the model: message is what claude says of it. On a mock host,
  // Claude is signed out from then on (see MockClaudeCli.play).
  signInFailed(message: string) {
    const said = { model: '<synthetic>', role: 'assistant', content: [{ type: 'text', text: message }] };
    return this.add({ type: 'assistant', message: said, parent_tool_use_id: null, error: 'authentication_failed' }).add({
      type: 'result',
      subtype: 'success',
      is_error: true,
      api_error_status: null,
      result: message,
      num_turns: 1,
      usage: { input_tokens: 0, output_tokens: 0 },
      modelUsage: {},
      permission_denials: [],
    });
  }

  // One of claude's own commands, which it runs itself, without the model, as the message
  // /command args: what the command printed (output), which ends the turn. A turn of
  // /model or /effort switches the mock's model or effort level too, as claude switches (see
  // MockClaudeCli.play).
  command(command: string, args: string, output: string) {
    const said = { model: '<synthetic>', role: 'assistant', content: [{ type: 'text', text: output }] };
    this.add({ type: 'assistant', message: said, parent_tool_use_id: null, local_command_run: { command, args } });
    const usage = { input_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: 0 };
    return this.toEnd().add({ type: 'result', subtype: 'success', is_error: false, result: output, num_turns: 0, usage, modelUsage: {}, permission_denials: [], local_command: command });
  }

  // claude exiting with code, as when it fails, rather than printing the rest of the turn,
  // whether its answer has come or not: the mock's own line, which it prints nothing
  // for (see MockClaudeCli.play).
  exit(code: number) {
    return this.add({ type: 'exit', code });
  }

  // Claude calling one of the app's own tools (name) with input, as the call with the ID
  // id: claude hands the app the MCP message for it, in a request with the ID request, which
  // the turn waits on until the app answers (see AppMcpServer in
  // app/ui/src/lib/app-mcp-server/), and Claude is told answer.
  private appTool(id: string, request: string, name: string, input: object, answer: string) {
    return this.call(id, `mcp__floqix__${name}`, input).add(this.appToolRequest(request, name, input)).result(id, answer);
  }

  // The request, with the ID request, in which claude hands the app a call of one of its own
  // tools (name) with input.
  private appToolRequest(request: string, name: string, input: object) {
    const message = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: input } };
    return { type: 'control_request', request_id: request, request: { subtype: 'mcp_message', server_name: 'floqix', message } };
  }

  // A message of Claude's with content, from the subagent started by the call parent
  // when there is one. The mock names the model it works with in it, as the one that wrote it
  // (see MockClaudeCli.byItsModel), unless claude has fallen back to another.
  private assistant(content: object[], parent?: string) {
    const writer = this.fallback === undefined ? {} : { model: this.fallback };
    return this.add({ type: 'assistant', message: { ...writer, role: 'assistant', content }, parent_tool_use_id: parent ?? null });
  }

  // A result (see result), with content, text or blocks, as claude prints it.
  private toolResult(id: string, content: unknown, { isError = false, details, parent }: { isError?: boolean; details?: object; parent?: string }) {
    const line = {
      type: 'user',
      message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content, is_error: isError }] },
      parent_tool_use_id: parent ?? null,
      ...(details && { tool_use_result: details }),
    };
    return this.add(line);
  }

  // Moves the time on to when the turn ends: the next whole second and LEEWAY after the step
  // before (see above).
  private toEnd() {
    this.at = Math.ceil((this.at - Turn.LEEWAY) / 1000) * 1000 + Turn.LEEWAY;
    return this;
  }

  // The turn's result, with fields, and its usage: used tokens of the context window. It
  // comes when the turn ends (see toEnd).
  private end(fields: object, used: number) {
    this.toEnd();
    const usage = { input_tokens: 4, cache_creation_input_tokens: 2_000, cache_read_input_tokens: used - 2_004, output_tokens: 800 };
    return this.add({
      type: 'result',
      ...fields,
      num_turns: 1,
      usage: { ...usage, iterations: [{ ...usage, type: 'message' }] },
      modelUsage: { [Turn.MODEL]: { inputTokens: 4, outputTokens: 800, cacheReadInputTokens: used - 2_004, cacheCreationInputTokens: 2_000, contextWindow: 200_000 } },
      permission_denials: [],
    });
  }

  // Adds a step: a line, or several that come at the same time.
  private add(...lines: object[]) {
    this.lines.push(...lines.map((line) => ({ at: this.at, line })));
    this.at += Turn.STEP;
    return this;
  }
}
