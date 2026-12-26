// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's own MCP server, one for each session's claude, which gives Claude a
// tool to report what it has made in the session, for the side panel to show (see
// ReportArtifactTool in reportArtifactTool.main.ts), tools to list your sessions, wherever
// they run, to read what was said in one, and to ask you for access to another project's (see
// ListSessionsTool, ReadSessionTool and RequestAccessTool, each in its own folder), and tools
// to list the tasks on the Tasks page, to read one, to set its status, to create one, to
// change one, and to delete some, for that page to show (see ListTasksTool, GetTaskTool,
// SetTaskStatusTool and CreateTaskTool, beside it, and UpdateTaskTool and DeleteTasksTool, each
// in its own folder). Its instructions, which claude tells Claude from the start, say how to
// reach you while something runs in the background (see ATTENTION_INSTRUCTIONS), how to see
// your other sessions (see SESSIONS_INSTRUCTIONS), in a session on a host, that you may have no
// terminal there (see HOST_INSTRUCTIONS), and in one on a task, to keep its status true (see
// TASK_INSTRUCTIONS).
//
// The server runs in the app rather than as a program of its own, as the Claude Agent SDK
// runs the tools an app gives Claude (its createSdkMcpServer): claude is started with the
// server declared as an "sdk" one (see args), and then hands the app each MCP message for
// it on its stdout, as a control_request of subtype mcp_message, and waits for the app's
// answer on its stdin, as it does for a permission request (see
// permissionRequests.main.ts in src/components/claude-input/lib/). So it needs no port,
// socket or program, and works the same for a session whose claude runs on a host, as the
// host server passes claude's input and output on as they are. While the app is closed, or
// can't reach the host, nothing answers there, so a call times out (see TIMEOUT_MS), and what
// it was to report, set or create still comes once the app is back. As it starts, claude asks
// the server what it is (initialize) and which tools it has (tools/list); it calls one
// (tools/call) when Claude does, by the server's name and its own, such as
// mcp__floqix__report_artifact.
//
// Every session's claude starts with one (see args, among ClaudeStart's in
// src/components/claude-input/lib/tab-claude/claude-start/claudeStart.main.ts), and TabClaude hands it
// each of its messages (see handles and answer). The Skills page lists the server as one
// that comes with the app, with what it's for (see DESCRIPTION), which is why it's here
// rather than with TabClaude.
import type { AllSessions } from '../allSessions.main.ts';
import type { Artifact, McpTool } from '../bridge.ts';
import type { McpMessageRequest } from '../claude-client/interfaces/McpMessageRequest.main.ts';
import type { SavedProjectAccess } from '../savedProjectAccess.main.ts';
import type { SavedTasks } from '../savedTasks.main.ts';
import type { SessionTask } from '../sessionTask.main.ts';
import type { AppMcpTool } from './interfaces/AppMcpTool.main.ts';
import { CreateTaskTool } from './createTaskTool.main.ts';
import { DeleteTasksTool } from './delete-tasks-tool/deleteTasksTool.main.ts';
import { GetTaskTool } from './getTaskTool.main.ts';
import { ListSessionsTool } from './list-sessions-tool/listSessionsTool.main.ts';
import { ListTasksTool } from './listTasksTool.main.ts';
import { McpErrorOutput } from './mcp-message-handlers/mcpErrorOutput.main.ts';
import { McpMessageHandlers } from './mcp-message-handlers/mcpMessageHandlers.main.ts';
import { McpMessageInput } from './mcp-message-handlers/mcpMessageInput.main.ts';
import { ReadSessionTool } from './read-session-tool/readSessionTool.main.ts';
import { ReportArtifactTool } from './report-artifact-tool/reportArtifactTool.main.ts';
import { RequestAccessTool } from './request-access-tool/requestAccessTool.main.ts';
import { SetTaskStatusTool } from './setTaskStatusTool.main.ts';
import { UpdateTaskTool } from './update-task-tool/updateTaskTool.main.ts';

export class AppMcpServer {
  // The server's name, as claude knows it, which comes before its tools' names for Claude
  // and in claude's permission rules (see args).
  static readonly NAME = 'floqix';

  // What the server is for, as the Skills page says it under its name, where it lists the
  // app's own MCP servers (see SystemMcpServers in skills-page's
  // lib/systemMcpServers.main.ts), with the tools it gives Claude.
  static readonly DESCRIPTION =
    "Lets Claude show you what it made in a session, in the side panel beside the chat: each commit it makes, each pull request it opens, and each page it makes for you to look at, such as a mockup. It also lets Claude list your sessions, wherever they run, and read what was said in those in its own project, and once you've allowed it, in another. And it lets Claude list the tasks on your Tasks page, read and change each one, set its status, and create new ones, which wait there until you start them. It asks you before Claude deletes any.";
  static readonly TOOLS: McpTool[] = [
    { name: ReportArtifactTool.NAME, description: ReportArtifactTool.DESCRIPTION },
    { name: ListSessionsTool.NAME, description: ListSessionsTool.DESCRIPTION },
    { name: ReadSessionTool.NAME, description: ReadSessionTool.DESCRIPTION },
    { name: RequestAccessTool.NAME, description: RequestAccessTool.DESCRIPTION },
    { name: ListTasksTool.NAME, description: ListTasksTool.DESCRIPTION },
    { name: GetTaskTool.NAME, description: GetTaskTool.DESCRIPTION },
    { name: SetTaskStatusTool.NAME, description: SetTaskStatusTool.DESCRIPTION_ON_NO_TASK },
    { name: CreateTaskTool.NAME, description: CreateTaskTool.DESCRIPTION },
    { name: UpdateTaskTool.NAME, description: UpdateTaskTool.DESCRIPTION },
    { name: DeleteTasksTool.NAME, description: DeleteTasksTool.DESCRIPTION },
  ];

  // What the server tells every session's Claude, as claude starts: that the app doesn't
  // tell you that Claude needs you while a command or subagent works on in the background
  // (see "Notifications when Claude is done" in src/components/sidebar/CLAUDE.md), so to
  // end those first, or when one has to go on, such as a sign-in that ends only once you
  // approve it, to ask you with a question, which the app tells you of whatever else runs.
  // The app's harness skill says so at more length, but only once Claude reads it, and
  // Claude on a host, which had no skill to read then, ended its turn on such a sign-in,
  // which left you with a spinner.
  private static readonly ATTENTION_INSTRUCTIONS =
    'Floqix, the app you run in, tells the user when you end a turn, but not while a command or subagent you started in the background is still running, as the session then counts as still at work. So when you need something from the user, first stop what you no longer need, and wait for what will end by itself. When something has to keep running meanwhile, such as a sign-in that waits for them or a dev server they asked for, ask with AskUserQuestion, which reaches them all the same.';

  // What the server tells every session's Claude next: that it can list your sessions, as a
  // Claude in a container or on an SSH host would otherwise take those that Claude Code's
  // own ListAgents finds on its machine for all there are, or say it can't see any, and that
  // it can read them. The tools aren't loaded from the start (see ListSessionsTool), so this
  // is where Claude hears of them. The one that asks you for access, the one that reads names.
  private static readonly SESSIONS_INSTRUCTIONS = `${ListSessionsTool.NAME} lists the user's sessions in Floqix wherever they run: on their local machine, in containers and on SSH hosts. ListAgents lists only those on the machine you run on. ${ReadSessionTool.NAME} reads what was said in one.`;

  // What the server tells the Claude of a session that works on a task as well: that it
  // does, and to keep the task's status true, unless you ask otherwise (see "What the app
  // tells Claude" in CLAUDE.md in the app's folder). Which status the task is at isn't in
  // it, as that changes.
  private static readonly TASK_INSTRUCTIONS = `This session works on a task from the user's Tasks page in Floqix, the app you run in. The user follows their tasks there by status, often without opening the session, so unless they ask otherwise, keep the status true: call ${SetTaskStatusTool.NAME} whenever where the task stands changes, and before you end a turn, such as with Review once you've finished, or User input when you need an answer. ${GetTaskTool.NAME} reads the task as it is now.`;

  // What the server tells the Claude of a session on a host as well: that you may have no
  // terminal there, so unless you ask otherwise, it runs commands itself, and gives you the
  // URL of what only you can do, to open in your browser; and what a tool of the server's
  // that times out means, as only a session on a host goes on while the app is closed. claude
  // cuts a server's instructions off at 4,096 characters, but before version 2.1.296, which
  // an SSH host may still have, at 2,048, so all of them stay under that together.
  private static readonly HOST_INSTRUCTIONS =
    "This session is remote: you run on a host, and the user, usually at another machine, may have no terminal there and can't open its localhost URLs. So unless they ask otherwise, run commands yourself rather than ask them to. When a step needs them, such as a sign-in or a setting on a website, give them the full URL to open in their browser, and any code to enter there. For a sign-in, run the command yourself in the background, in a form that prints its URL, such as gh auth login --web or gh auth refresh, each with --hostname. If one of Floqix's own tools times out, the app is closed or out of reach: go on without it. What you reported, set or created still arrives once it's back.";

  // The server's own version, which it gives with its name as it starts (initialize).
  private static readonly VERSION = '1.0.0';

  // How long claude waits for a tool's answer, in ms. The app answers at once, so one that
  // takes this long isn't coming, as while the app is closed and Claude works on in a
  // container or on an SSH host. Without it, claude would wait for its own limit, about 28
  // hours, and Claude's turn with it. How long you take to allow a call doesn't count.
  private static readonly TIMEOUT_MS = 10_000;

  private readonly tools: AppMcpTool[];
  private readonly messages: McpMessageHandlers;

  // The server for the session whose ID is tabId, among all of sessions, which hands report
  // each artifact Claude reports in it, lets Claude read the sessions that it may (access), and
  // gives Claude the tools for the tasks on the Tasks page (tasks), which are for the one the
  // session works on (task) unless Claude names another, and the instructions for that one, when
  // it works on one, and for a session on a host, when it's on one (onHost).
  constructor(
    report: (artifact: Artifact) => void,
    {
      tabId,
      sessions,
      access,
      tasks,
      task,
      onHost = false,
    }: { tabId: number; sessions: AllSessions; access: SavedProjectAccess; tasks: SavedTasks; task?: SessionTask; onHost?: boolean },
  ) {
    this.tools = [
      new ReportArtifactTool(report),
      new ListSessionsTool(sessions, tabId),
      new ReadSessionTool(sessions, access, tabId),
      new RequestAccessTool(sessions, access, tabId),
      new ListTasksTool(tasks),
      new GetTaskTool(tasks, task),
      new SetTaskStatusTool(tasks, task),
      new CreateTaskTool(tasks, sessions, tabId),
      new UpdateTaskTool(tasks, sessions, tabId, task),
      new DeleteTasksTool(tasks),
    ];
    const instructions = [
      AppMcpServer.ATTENTION_INSTRUCTIONS,
      AppMcpServer.SESSIONS_INSTRUCTIONS,
      ...(onHost ? [AppMcpServer.HOST_INSTRUCTIONS] : []),
      ...(task ? [AppMcpServer.TASK_INSTRUCTIONS] : []),
    ].join('\n\n');
    this.messages = new McpMessageHandlers({ name: AppMcpServer.NAME, version: AppMcpServer.VERSION }, instructions, this.tools);
  }

  // Whether request, one that claude made of the app, is an MCP message for a server the
  // app runs, which answer answers.
  static handles(request: { subtype?: string } | undefined): request is McpMessageRequest {
    return request?.subtype === 'mcp_message';
  }

  // claude's arguments that start it with the server, declared as the Claude Agent SDK
  // declares one it runs itself, so claude hands the app the server's messages (see
  // answer), with how long a call may take (see TIMEOUT_MS), and with its tools allowed, so
  // Claude calls them without asking you, as they change nothing that Claude works on, but for
  // those that need your permission each time (see toolThatAsks). claude adds the tools a
  // later --allowedTools names to these, as for the rules you've allowed for a session (see
  // SessionGrants.grantArgs).
  args() {
    return [
      '--mcp-config',
      JSON.stringify({ mcpServers: { [AppMcpServer.NAME]: { type: 'sdk', name: AppMcpServer.NAME, timeout: AppMcpServer.TIMEOUT_MS } } }),
      '--allowedTools',
      ...this.tools.filter((tool) => !tool.asks).map(AppMcpServer.nameToClaude),
    ];
  }

  // The tool of the server's that claude asks to use by the name it knows it by (name), when
  // it's one that needs your permission each time, and says what the chat asks you (see asks
  // in AppMcpTool), or undefined for any other, which the chat asks about in claude's words.
  toolThatAsks(name: string | undefined) {
    return this.tools.find((tool) => tool.asks && AppMcpServer.nameToClaude(tool) === name);
  }

  // claude's line answering its request with the ID id, an MCP message for a server the
  // app runs (request; see handles), with what the server answers the message. A message
  // for a server the app doesn't run is answered with an error, as the Agent SDK answers
  // one, so claude doesn't wait on it for ever.
  answer(id: string, request: McpMessageRequest) {
    const message = request.message ?? {};
    const { reply } =
      request.server_name === AppMcpServer.NAME
        ? this.messages.handle(new McpMessageInput(message))
        : new McpErrorOutput(message.id, -32601, `The app runs no MCP server named ${String(request.server_name)}.`);
    return `${JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: id, response: { mcp_response: reply } } })}\n`;
  }

  // The name claude knows a tool of the server's by, such as mcp__floqix__report_artifact.
  private static nameToClaude(tool: AppMcpTool) {
    return `mcp__${AppMcpServer.NAME}__${tool.name}`;
  }
}
