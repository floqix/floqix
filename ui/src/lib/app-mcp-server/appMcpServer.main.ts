// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's own MCP server, one for each session's claude, which gives Claude a
// tool to report what it has made in the session, for the side panel to show (see
// ReportArtifactTool in reportArtifactTool.main.ts); and in a session that works on a
// task, tools to read the task and to set its status, for the Tasks page to show (see
// GetTaskTool and SetTaskStatusTool, beside it). The server's instructions, which claude
// tells Claude from the start, say what those are for (see TASK_INSTRUCTIONS), and in a
// session on a host, that it's on one (see HOST_INSTRUCTIONS).
//
// The server runs in the app rather than as a program of its own, as the Claude Agent
// SDK runs the tools an app gives Claude (its createSdkMcpServer): claude is started with
// the server declared as an "sdk" one (see args), and then hands the app each MCP message
// for it on its stdout, as a control_request of subtype mcp_message, and waits for the
// app's answer on its stdin, as it does for a permission request (see
// claudePermissions.main.ts in src/components/claude-input/). So it needs no port, socket
// or program, and works the same for a session whose claude runs on a host, as the host
// server passes claude's input and output on as they are. As it starts, claude asks the
// server what it is (initialize) and which tools it has (tools/list); it calls one
// (tools/call) when Claude does, by the server's name and its own, such as
// mcp__floqix__report_artifact.
//
// Every session's claude starts with one (see args, among TabClaude's in
// src/components/claude-input/lib/tab-claude/tabClaude.main.ts), and TabClaude hands it
// each of its messages (see handles and answer). The Skills page lists the server as one
// that comes with the app, with what it's for (see DESCRIPTION), which is why it's here
// rather than with TabClaude.
import type { Artifact, McpTool } from '../bridge.ts';
import type { JsonRpcMessage } from '../interfaces/JsonRpcMessage.main.ts';
import type { McpMessageRequest } from '../interfaces/McpMessageRequest.main.ts';
import type { SessionTask } from '../sessionTask.main.ts';
import type { AppMcpTool } from './AppMcpTool.main.ts';
import { GetTaskTool } from './getTaskTool.main.ts';
import { ReportArtifactTool } from './reportArtifactTool.main.ts';
import { SetTaskStatusTool } from './setTaskStatusTool.main.ts';

export class AppMcpServer {
  // The server's name, as claude knows it, which comes before its tools' names for Claude
  // and in claude's permission rules (see args).
  static readonly NAME = 'floqix';

  // What the server is for, as the Skills page says it under its name, where it lists the
  // app's own MCP servers (see SystemMcpServers in skills-page's
  // lib/systemMcpServers.main.ts), with the tools it gives Claude in every session. Those
  // for a task aren't among them, as tasks are still in development (see
  // FeaturesInDevelopment in src/services/features-in-development/).
  static readonly DESCRIPTION =
    "Lets Claude show you what it made in a session, in the side panel beside the chat: each commit it makes, each pull request it opens, and each page it makes for you to look at, such as a mockup.";
  static readonly TOOLS: McpTool[] = [{ name: ReportArtifactTool.NAME, description: ReportArtifactTool.DESCRIPTION }];

  // What the server tells the Claude of a session that works on a task, as claude starts:
  // that it does, and to keep the task's status true. Which status the task is at isn't in
  // it, as that changes.
  private static readonly TASK_INSTRUCTIONS = `This session works on a task from the user's Tasks page in Floqix, the app you run in. The user follows their tasks there by status, often without opening the session, so keep the status true: call ${SetTaskStatusTool.NAME} whenever where the task stands changes, and before you end a turn, such as with Review once you've finished, or User input when you need an answer. ${GetTaskTool.NAME} reads the task as it is now.`;

  // What the server tells the Claude of a session on a host, as claude starts: that the
  // user may have no terminal there, so Claude runs what it can itself, and gives them the
  // URL of what only they can do, to open in their browser. claude cuts a server's
  // instructions off at 2,048 characters, so these and TASK_INSTRUCTIONS stay under that
  // together.
  private static readonly HOST_INSTRUCTIONS = `This session is remote: you run on a host, in a container or on a machine reached over SSH, while the user follows the session in Floqix, usually from another machine. They may have no terminal on the host, and no way to open its files or its localhost URLs.
- Don't ask the user to run a command when you can run it yourself: run it here, and let the permission prompt ask them when it needs their approval.
- When a step needs the user, such as a sign-in or approving access, find a way that needs only their browser. Start the command yourself in the background, in the form that prints a URL or a one-time code, such as gh's device flow (gh auth login --web, or gh auth refresh, each with --hostname), and write the full URL and any code in your message. Then ask with AskUserQuestion whether they've finished, as Floqix doesn't notify them of a turn that ends while a background command runs.
- For a setting on a website, give the URL of the exact page and say what to change there.
- Never ask for a password or a token in the chat. If only a terminal will do, say that the command has to run on the host, and why you can't run it.`;

  // The server's own version, which it gives with its name as it starts (initialize).
  private static readonly VERSION = '1.0.0';

  // The version of MCP the server speaks when claude doesn't say which it speaks. When it
  // does, the server answers in that one, as a server with only tools works the same in
  // each.
  private static readonly PROTOCOL_VERSION = '2025-06-18';

  private readonly tools: AppMcpTool[];
  private readonly instructions: string | undefined;

  // The server for a session, which hands report each artifact Claude reports in it, gives
  // Claude the tools for the task the session works on (task), when it works on one, and
  // tells Claude when the session is on a host (onHost).
  constructor(report: (artifact: Artifact) => void, { task, onHost = false }: { task?: SessionTask; onHost?: boolean } = {}) {
    this.tools = [new ReportArtifactTool(report), ...(task ? [new GetTaskTool(task), new SetTaskStatusTool(task)] : [])];
    const instructions = [...(onHost ? [AppMcpServer.HOST_INSTRUCTIONS] : []), ...(task ? [AppMcpServer.TASK_INSTRUCTIONS] : [])];
    this.instructions = instructions.join('\n\n') || undefined;
  }

  // Whether request, one that claude made of the app, is an MCP message for a server the
  // app runs, which answer answers.
  static handles(request: { subtype?: string } | undefined): request is McpMessageRequest {
    return request?.subtype === 'mcp_message';
  }

  // claude's arguments that start it with the server, declared as the Claude Agent SDK
  // declares one it runs itself, so claude hands the app the server's messages (see
  // answer), and with its tools allowed, so Claude calls them without asking you, as they
  // change nothing that Claude works on. claude adds the tools a later --allowedTools
  // names to these, as for the rules you've allowed for a session (see
  // ClaudePermissions.grantArgs).
  args() {
    return [
      '--mcp-config',
      JSON.stringify({ mcpServers: { [AppMcpServer.NAME]: { type: 'sdk', name: AppMcpServer.NAME } } }),
      '--allowedTools',
      ...this.tools.map((tool) => `mcp__${AppMcpServer.NAME}__${tool.name}`),
    ];
  }

  // claude's line answering its request with the ID id, an MCP message for a server the
  // app runs (request; see handles), with what the server answers the message. A message
  // for a server the app doesn't run is answered with an error, as the Agent SDK answers
  // one, so claude doesn't wait on it for ever.
  answer(id: string, request: McpMessageRequest) {
    const message = request.message ?? {};
    const reply =
      request.server_name === AppMcpServer.NAME
        ? this.reply(message)
        : AppMcpServer.error(message.id, -32601, `The app runs no MCP server named ${String(request.server_name)}.`);
    return `${JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: id, response: { mcp_response: reply } } })}\n`;
  }

  // The server's answer to message, in JSON-RPC: who it is, for initialize; its tools, for
  // tools/list; what a tool answers, for tools/call; and nothing, for ping. A notification,
  // which waits for no answer, still gets an empty one, as claude waits for one to its
  // request; and anything else the server doesn't do is an error.
  private reply(message: JsonRpcMessage) {
    const { id, method, params } = message;
    if (method === 'initialize') {
      const asked = params?.protocolVersion;
      return AppMcpServer.result(id, {
        protocolVersion: typeof asked === 'string' && asked ? asked : AppMcpServer.PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: AppMcpServer.NAME, version: AppMcpServer.VERSION },
        ...(this.instructions && { instructions: this.instructions }),
      });
    }
    if (method === 'tools/list') return AppMcpServer.result(id, { tools: this.tools.map((tool) => tool.definition) });
    if (method === 'tools/call') {
      const tool = this.tools.find((each) => each.name === params?.name);
      if (!tool) return AppMcpServer.error(id, -32602, `The server has no tool named ${String(params?.name)}.`);
      const { text, isError } = tool.call(params?.arguments);
      return AppMcpServer.result(id, { content: [{ type: 'text', text }], ...(isError && { isError }) });
    }
    if (method === 'ping') return AppMcpServer.result(id, {});
    if (id === undefined || id === null) return { jsonrpc: '2.0', result: {} };
    return AppMcpServer.error(id, -32601, `The server doesn't do ${String(method)}.`);
  }

  // A JSON-RPC answer to the request with the ID id: what it asked for (value), or an
  // error, by its JSON-RPC code, with what went wrong (message).
  private static result(id: JsonRpcMessage['id'], value: unknown) {
    return { jsonrpc: '2.0', id: id ?? null, result: value };
  }

  private static error(id: JsonRpcMessage['id'], code: number, message: string) {
    return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
  }
}
