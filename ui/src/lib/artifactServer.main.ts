// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's own MCP server, which gives Claude a tool to report what it has
// made in a chat, an artifact, for the chat's side panel to show: a commit it made, a
// pull request it opened, or a preview, a page it wrote for you to look at (see Artifact
// in src/lib/bridge.ts).
//
// The server runs in the app rather than as a program of its own, as the Claude Agent
// SDK runs the tools an app gives Claude (its createSdkMcpServer): claude is started with
// the server declared as an "sdk" one (see args), and then hands the app each MCP message
// for it on its stdout, as a control_request of subtype mcp_message, and waits for the
// app's answer on its stdin, as it does for a permission request (see
// claudePermissions.main.ts in src/components/claude-input/). So it needs no port, socket
// or program, and works the same
// for a chat whose claude runs on a host, as the host server passes claude's input and
// output on as they are. As it starts, claude asks the server what it is (initialize) and
// which tools it has (tools/list); it calls the tool (tools/call) when Claude does, as
// mcp__floqix__report_artifact.
//
// Every chat's claude starts with the server (see args, among TabClaude's in
// src/components/claude-input/lib/tab-claude/tabClaude.main.ts), and TabClaude hands the
// server each of its messages (see handles and answer). Each artifact Claude reports goes
// to the chat's page as a run event of type artifact, with when (see RunEvent in
// bridge.ts), which the chat keeps with its conversation and its side panel shows, and is
// kept for a chat that starts over (see ReportedArtifacts in claude-input's
// lib/reportedArtifacts.main.ts). The app's own skill, harness, tells Claude when to
// report (see plugin/CLAUDE.md in the app's folder). The Skills page lists the server as
// one that comes with the app, with what it's for (see DESCRIPTION), which is why it's
// here rather than with TabClaude.
import path from 'node:path';
import type { Artifact } from './bridge.ts';
import type { JsonRpcMessage } from './interfaces/JsonRpcMessage.main.ts';
import type { McpMessageRequest } from './interfaces/McpMessageRequest.main.ts';

// What the tool answers Claude (see call): what it says, and whether it's an error that
// Claude should fix and report again.
type ToolResult = { content: { type: 'text'; text: string }[]; isError?: boolean };

export class ArtifactServer {
  // The server's name, as claude knows it, which comes before its tool's name for Claude
  // and in claude's permission rules (see TOOL_NAME).
  static readonly NAME = 'floqix';

  // The tool, as the server names it, and as Claude and claude's permission rules do.
  static readonly TOOL = 'report_artifact';
  static readonly TOOL_NAME = `mcp__${ArtifactServer.NAME}__${ArtifactServer.TOOL}`;

  // What the server is for, as the Skills page says it under its name, where it lists the
  // app's own MCP servers (see SystemMcpServers in skills-page's
  // lib/systemMcpServers.main.ts).
  static readonly DESCRIPTION =
    "Lets Claude show you what it made in a chat, in the chat's side panel: each commit it makes, each pull request it opens, and each page it makes for you to look at, such as a mockup.";

  // What Claude reads of when and how to call the tool, which the Skills page shows too.
  static readonly TOOL_DESCRIPTION =
    "Shows the user something you made in this session, in the side panel beside the chat: a git commit you made, a pull request you opened, or a preview, a page you wrote as an HTML file for the user to look at, such as a mockup of a design. Call it once for each, right after git or gh says it's done, with the hash or the address it printed, or once you've written the page, with its file. To show the user a page, report it as a preview rather than opening it in a browser or a window yourself: they open it from the panel when they're ready. Calling it again for the same commit, pull request or file updates what the panel shows rather than adding another, and shows the page as the file now is. It changes nothing in the repository, on GitHub or in the file.";

  // The server's own version, which it gives with its name as it starts (initialize).
  private static readonly VERSION = '1.0.0';

  // The version of MCP the server speaks when claude doesn't say which it speaks. When it
  // does, the server answers in that one, as a server with only tools works the same in
  // each.
  private static readonly PROTOCOL_VERSION = '2025-06-18';

  // The tool, as tools/list gives it to claude: its name, what Claude reads of when and
  // how to call it (description), and what it takes (inputSchema), in JSON Schema. Only
  // kind is required by the schema, as which other field is depends on it; call checks
  // the rest, and tells Claude what's missing. Its annotations say, in MCP's words, that
  // it changes nothing in the world Claude works in, and that a second call with the same
  // report changes nothing more. claude would otherwise hold back an MCP tool until Claude
  // searches for it, so _meta asks claude to load it from the start, as Claude Code's
  // documentation says, so that Claude knows it's there whenever it commits.
  private static readonly DEFINITION = {
    name: ArtifactServer.TOOL,
    annotations: { title: 'Report an artifact', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description: ArtifactServer.TOOL_DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        kind: {
          type: 'string',
          enum: ['commit', 'pull_request', 'preview'],
          description: "What you made: 'commit' for a git commit, 'pull_request' for a pull request, 'preview' for a page you wrote for the user to look at.",
        },
        sha: {
          type: 'string',
          description: 'For a commit: its hash, as git printed it, in full or its first 7 characters or more.',
        },
        url: {
          type: 'string',
          description: 'For a pull request: its web address, as gh printed it, such as https://github.com/owner/repo/pull/42.',
        },
        file: {
          type: 'string',
          description:
            "For a preview: the page's HTML file, as a whole path, such as /home/me/project/mockups/pricing.html. The panel shows that file alone, not the files beside it, so keep its styles, scripts and pictures in it, or take them from the web.",
        },
        title: {
          type: 'string',
          description: "The commit message's first line, the pull request's title, or what the preview shows, such as 'Pricing page, three layouts'.",
        },
        branch: {
          type: 'string',
          description: 'For a commit or a pull request: the branch the commit is on, or the branch the pull request merges from.',
        },
        base: {
          type: 'string',
          description: 'For a pull request: the branch it merges into, such as main.',
        },
        draft: {
          type: 'boolean',
          description: 'For a pull request: true when you opened it as a draft.',
        },
        folder: {
          type: 'string',
          description: "For a commit or a pull request: the repository's folder, as a whole path, when it isn't the folder you work in.",
        },
      },
      required: ['kind'],
    },
  };

  // What the tool tells Claude once it has the artifact.
  private static readonly SHOWN = 'Done: it shows in the side panel beside the chat.';

  // What a report that can't be shown is missing, or has wrong, for Claude to fix.
  private static readonly NOT_AN_OBJECT = 'Report what you made as an object, with its kind.';
  private static readonly NO_KIND = "kind must be 'commit', 'pull_request' or 'preview'.";
  private static readonly NO_SHA =
    'A commit needs its sha: its hash, as git printed it, in full or its first 7 characters or more, such as 3f2a9c1.';
  private static readonly NO_URL =
    'A pull request needs its url: its web address, as gh printed it, such as https://github.com/owner/repo/pull/42.';
  private static readonly NO_FILE =
    "A preview needs its file: the page's HTML file, ending in .html or .htm, as a whole path, such as /home/me/project/mockups/pricing.html.";
  private static readonly NOT_A_FOLDER = "folder must be the repository's folder as a whole path, such as /home/me/project.";

  // The end of a page's file's name: .html or .htm, in any case.
  private static readonly PAGE = /\.html?$/i;

  // A commit's hash, in full (40 characters, or 64 in a repository that uses SHA-256) or
  // cut short to 7 or more, as git prints it.
  private static readonly SHA = /^[0-9a-f]{7,64}$/;

  // The number in a pull request's address: after pull/ on GitHub, merge_requests/ on
  // GitLab, pull-requests/ on Bitbucket and pullrequest/ on Azure DevOps.
  private static readonly NUMBER = /\/(?:pull|merge_requests|pull-requests|pullrequest)\/(\d+)(?:\/|$)/i;

  // The longest a title, a branch's name or a path to a folder or a file may be, in
  // characters. A longer title is cut short with an ellipsis; a branch's name is never as
  // long, as git takes at most 255 bytes, nor is a path, as no system takes one so long.
  private static readonly TITLE_MAX = 300;
  private static readonly NAME_MAX = 255;
  private static readonly PATH_MAX = 4096;

  // The control characters claude may leave in what Claude wrote, which never belong in
  // a line of text.
  private static readonly CONTROL = /[\u0000-\u001f\u007f-\u009f]/g;

  // claude's arguments that start it with the server, declared as the Claude Agent SDK
  // declares one it runs itself, so claude hands the app the server's messages (see
  // answer), and with its tool allowed, so Claude calls it without asking you, as it
  // changes nothing. claude adds the tools a later --allowedTools names to these, as for
  // the rules you've allowed for a chat's session (see ClaudePermissions.grantArgs).
  static args() {
    return [
      '--mcp-config',
      JSON.stringify({ mcpServers: { [ArtifactServer.NAME]: { type: 'sdk', name: ArtifactServer.NAME } } }),
      '--allowedTools',
      ArtifactServer.TOOL_NAME,
    ];
  }

  // Whether request, one that claude made of the app, is an MCP message for a server the
  // app runs, which answer answers.
  static handles(request: { subtype?: string } | undefined): request is McpMessageRequest {
    return request?.subtype === 'mcp_message';
  }

  // claude's line answering its request with the ID id, an MCP message for a server the
  // app runs (request; see handles), with what the server answers the message. A call of
  // the tool hands report the artifact Claude reported, once it's checked. A message for
  // a server the app doesn't run is answered with an error, as the Agent SDK answers
  // one, so claude doesn't wait on it for ever.
  static answer(id: string, request: McpMessageRequest, report: (artifact: Artifact) => void) {
    const message = request.message ?? {};
    const reply =
      request.server_name === ArtifactServer.NAME
        ? ArtifactServer.reply(message, report)
        : ArtifactServer.error(message.id, -32601, `The app runs no MCP server named ${String(request.server_name)}.`);
    return `${JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id: id, response: { mcp_response: reply } } })}\n`;
  }

  // The server's answer to message, in JSON-RPC: who it is, for initialize; its tool, for
  // tools/list; the tool's answer, for tools/call; and nothing, for ping. A notification,
  // which waits for no answer, still gets an empty one, as claude waits for one to its
  // request; and anything else the server doesn't do is an error.
  private static reply(message: JsonRpcMessage, report: (artifact: Artifact) => void) {
    const { id, method, params } = message;
    if (method === 'initialize') {
      const asked = params?.protocolVersion;
      return ArtifactServer.result(id, {
        protocolVersion: typeof asked === 'string' && asked ? asked : ArtifactServer.PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: ArtifactServer.NAME, version: ArtifactServer.VERSION },
      });
    }
    if (method === 'tools/list') return ArtifactServer.result(id, { tools: [ArtifactServer.DEFINITION] });
    if (method === 'tools/call') {
      if (params?.name !== ArtifactServer.TOOL) return ArtifactServer.error(id, -32602, `The server has no tool named ${String(params?.name)}.`);
      return ArtifactServer.result(id, ArtifactServer.call(params.arguments, report));
    }
    if (method === 'ping') return ArtifactServer.result(id, {});
    if (id === undefined || id === null) return { jsonrpc: '2.0', result: {} };
    return ArtifactServer.error(id, -32601, `The server doesn't do ${String(method)}.`);
  }

  // The tool's answer to a call with input, its arguments: the artifact goes to report,
  // and Claude is told it shows; or, when it can't be shown, Claude is told why, to fix
  // it and report it again.
  private static call(input: unknown, report: (artifact: Artifact) => void): ToolResult {
    const artifact = ArtifactServer.artifactOf(input);
    if (typeof artifact === 'string') return { content: [{ type: 'text', text: artifact }], isError: true };
    report(artifact);
    return { content: [{ type: 'text', text: ArtifactServer.SHOWN }] };
  }

  // The artifact Claude reported (input), checked and tidied: a hash in lower case, a
  // title on one line, a pull request's number read from its address, and a preview's
  // file as a whole path to a page. Or what's wrong with it, in words for Claude. Fields
  // that don't go with its kind are left out.
  private static artifactOf(input: unknown): Artifact | string {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) return ArtifactServer.NOT_AN_OBJECT;
    // The tool's arguments, as Claude wrote them: each field is checked below before use.
    const fields = input as Record<string, unknown>;
    const title = ArtifactServer.line(fields.title, ArtifactServer.TITLE_MAX);
    const branch = ArtifactServer.line(fields.branch, ArtifactServer.NAME_MAX);
    const folder = ArtifactServer.wholePath(fields.folder);
    if (fields.folder !== undefined && folder === undefined) return ArtifactServer.NOT_A_FOLDER;

    if (fields.kind === 'commit') {
      const sha = typeof fields.sha === 'string' ? fields.sha.trim().toLowerCase() : '';
      if (!ArtifactServer.SHA.test(sha)) return ArtifactServer.NO_SHA;
      return { kind: 'commit', sha, ...(title && { title }), ...(branch && { branch }), ...(folder && { folder }) };
    }
    if (fields.kind === 'pull_request') {
      const url = ArtifactServer.webAddress(fields.url);
      if (!url) return ArtifactServer.NO_URL;
      const number = ArtifactServer.numberOf(url);
      const base = ArtifactServer.line(fields.base, ArtifactServer.NAME_MAX);
      return {
        kind: 'pull_request',
        url: url.href,
        ...(number !== undefined && { number }),
        ...(title && { title }),
        ...(branch && { branch }),
        ...(base && { base }),
        ...(typeof fields.draft === 'boolean' && { draft: fields.draft }),
        ...(folder && { folder }),
      };
    }
    if (fields.kind === 'preview') {
      const file = ArtifactServer.pageOf(fields.file);
      if (!file) return ArtifactServer.NO_FILE;
      return { kind: 'preview', file, ...(title && { title }) };
    }
    return ArtifactServer.NO_KIND;
  }

  // value's first line, without control characters or the spaces around it, cut short to
  // max characters with an ellipsis, counting an emoji as one; or undefined when it isn't
  // text, or nothing's left.
  private static line(value: unknown, max: number) {
    if (typeof value !== 'string') return undefined;
    const first = (value.split(/\r?\n/, 1)[0] ?? '').replace(ArtifactServer.CONTROL, '').trim();
    if (!first) return undefined;
    const characters = Array.from(first);
    return characters.length > max ? `${characters.slice(0, max - 1).join('').trimEnd()}…` : first;
  }

  // value as a whole path to a page, an HTML file, by the end of its name (see PAGE), or
  // undefined when it isn't one (see wholePath).
  private static pageOf(value: unknown) {
    const file = ArtifactServer.wholePath(value);
    return file && ArtifactServer.PAGE.test(file) ? file : undefined;
  }

  // value as a whole path, without the spaces around it, or undefined when it isn't one.
  // A path is taken as Linux, macOS and Windows write one, whatever the system the app
  // runs on, as claude may work on a host that runs another.
  private static wholePath(value: unknown) {
    if (typeof value !== 'string') return undefined;
    const whole = value.trim();
    // replace, unlike test, starts afresh each time with CONTROL, which is global.
    if (!whole || whole.length > ArtifactServer.PATH_MAX || whole.replace(ArtifactServer.CONTROL, '') !== whole) return undefined;
    return path.posix.isAbsolute(whole) || path.win32.isAbsolute(whole) ? whole : undefined;
  }

  // value as a web address, http or https, or undefined when it isn't one.
  private static webAddress(value: unknown) {
    if (typeof value !== 'string') return undefined;
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' || url.protocol === 'http:' ? url : undefined;
    } catch {
      return undefined;
    }
  }

  // A pull request's number, read from its address (url; see NUMBER), or undefined when
  // the address has none.
  private static numberOf(url: URL) {
    const digits = ArtifactServer.NUMBER.exec(url.pathname)?.[1];
    const number = digits === undefined ? NaN : Number(digits);
    return Number.isSafeInteger(number) && number > 0 ? number : undefined;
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
