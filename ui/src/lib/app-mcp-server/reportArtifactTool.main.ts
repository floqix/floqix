// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that Claude reports what it has made in a session with, an
// artifact, for the side panel to show: a commit it made, a pull request it opened, or a
// preview, a page it wrote for you to look at (see Artifact in src/lib/bridge.ts).
//
// Each artifact Claude reports goes to the chat's page as a run event of type artifact,
// with when (see RunEvent in bridge.ts), which the chat keeps with its conversation and
// its side panel shows, and is kept for a chat that starts over (see ReportedArtifacts in
// claude-input's lib/reportedArtifacts.main.ts). The app's own skill, harness, tells
// Claude when to report (see plugin/CLAUDE.md in the app's folder).
import path from 'node:path';
import type { Artifact } from '../bridge.ts';
import type { AppMcpTool } from './interfaces/AppMcpTool.main.ts';

export class ReportArtifactTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'report_artifact';

  // What Claude reads of when and how to call the tool, which the Skills page shows too:
  // the standard way, which what you prefer comes before (see "What the app tells Claude"
  // in CLAUDE.md in the app's folder). A session on a host has it without the harness
  // skill, so it says so itself. It has Claude keep its pages where you can still open
  // them when all else is done (see "What Claude made: artifacts" in claude-input's
  // CLAUDE.md).
  static readonly DESCRIPTION =
    "Shows the user something you made in this session, in the side panel beside the chat: a git commit, a pull request, or a preview, a page you made as an HTML file for them to look at, such as a mockup of a design. It's the standard way to show these in Floqix, the app you run in: the user opens a page from the panel when they're ready, so there's no need to open it in a browser or a window. It's for them to review your work when all else is done, so a page has to outlast the code, the branch and the worktree you made it in: keep it in an artifacts folder at the root of the project, out of git, with a name that says what it shows and tells it from the others there. When they prefer another way, do it their way. Report each as soon as git or gh has printed its hash or URL, or you've written the page; reporting it again updates what the panel shows. It changes nothing in the repository, on GitHub or in the file.";

  // The tool, as the server gives it to claude: its name, what Claude reads of when and
  // how to call it (description), and what it takes (inputSchema), in JSON Schema. Only
  // kind is required by the schema, as which other field is depends on it; call checks
  // the rest, and tells Claude what's missing. Its annotations say, in MCP's words, that
  // it changes nothing in the world Claude works in, and that a second call with the same
  // report changes nothing more. claude would otherwise hold back an MCP tool until Claude
  // searches for it, so _meta asks claude to load it from the start, as Claude Code's
  // documentation says, so that Claude knows it's there whenever it commits.
  private static readonly DEFINITION = {
    name: ReportArtifactTool.NAME,
    annotations: { title: 'Report an artifact', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description: ReportArtifactTool.DESCRIPTION,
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
          description: 'For a commit: its hash, as git printed it, in full or abbreviated to 7 characters or more.',
        },
        url: {
          type: 'string',
          description: 'For a pull request: its URL, as gh printed it, such as https://github.com/owner/repo/pull/42.',
        },
        file: {
          type: 'string',
          description:
            "For a preview: the page's HTML file, as an absolute path, such as /home/me/project/artifacts/pricing-page-three-layouts.html. In a git worktree, copy the page to the main checkout's artifacts folder with a shell command and give the copy, as the worktree goes once its work is merged. The panel shows that file alone, not the files beside it, so keep its styles, scripts and images in it, or take them from the web.",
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
          description:
            "For a commit or a pull request: the repository's folder, as an absolute path, when it isn't the folder you work in. In a git worktree, give the main checkout, which has the commit too and outlasts the worktree.",
        },
      },
      required: ['kind'],
    },
  };

  // What the tool tells Claude once it has the artifact. It says no more than that it's
  // listed, as a preview's page is read only once you look, and may not be there to show.
  private static readonly SHOWN = 'Done: it is listed in the side panel beside the chat.';

  // What a report that can't be shown is missing, or has wrong, for Claude to fix.
  private static readonly NOT_AN_OBJECT = 'Report what you made as an object, with its kind.';
  private static readonly NO_KIND = "kind must be 'commit', 'pull_request' or 'preview'.";
  private static readonly NO_SHA =
    'A commit needs its sha: its hash, as git printed it, in full or abbreviated to 7 characters or more, such as 3f2a9c1.';
  private static readonly NO_URL =
    'A pull request needs its url, as gh printed it, such as https://github.com/owner/repo/pull/42.';
  private static readonly NO_FILE =
    "A preview needs its file: the page's HTML file, ending in .html or .htm, as an absolute path, such as /home/me/project/artifacts/pricing-page-three-layouts.html.";
  private static readonly NOT_A_FOLDER = "folder must be the repository's folder as an absolute path, such as /home/me/project.";

  // The end of a page's file's name: .html or .htm, in any case.
  private static readonly PAGE = /\.html?$/i;

  // A commit's hash, in full (40 characters, or 64 in a repository that uses SHA-256) or
  // abbreviated to 7 or more, as git prints it.
  private static readonly SHA = /^[0-9a-f]{7,64}$/;

  // The number in a pull request's URL: after pull/ on GitHub, merge_requests/ on
  // GitLab, pull-requests/ on Bitbucket and pullrequest/ on Azure DevOps.
  private static readonly NUMBER = /\/(?:pull|merge_requests|pull-requests|pullrequest)\/(\d+)(?:\/|$)/i;

  // The longest a title, a branch's name or a path to a folder or a file may be, in
  // characters. A longer title is truncated with an ellipsis; a branch's name is never as
  // long, as git takes at most 255 bytes, nor is a path, as no system takes one so long.
  private static readonly TITLE_MAX = 300;
  private static readonly NAME_MAX = 255;
  private static readonly PATH_MAX = 4096;

  // The control characters claude may leave in what Claude wrote, which never belong in
  // a line of text.
  private static readonly CONTROL = /[\u0000-\u001f\u007f-\u009f]/g;

  readonly name = ReportArtifactTool.NAME;
  readonly definition = ReportArtifactTool.DEFINITION;
  private readonly report: (artifact: Artifact) => void;

  // The tool for a session, which hands report each artifact Claude reports in it.
  constructor(report: (artifact: Artifact) => void) {
    this.report = report;
  }

  // The tool's answer to a call with input, its arguments: the artifact goes to report,
  // and Claude is told it's listed; or, when it can't be shown, Claude is told why, to fix
  // it and report it again.
  call(input: unknown) {
    const artifact = ReportArtifactTool.artifactOf(input);
    if (typeof artifact === 'string') return { text: artifact, isError: true };
    this.report(artifact);
    return { text: ReportArtifactTool.SHOWN };
  }

  // The artifact Claude reported (input), checked and tidied: a hash in lower case, a
  // title on one line, a pull request's number read from its URL, and a preview's file as
  // an absolute path to a page. Or what's wrong with it, in words for Claude. Fields that
  // don't go with its kind are left out.
  private static artifactOf(input: unknown): Artifact | string {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) return ReportArtifactTool.NOT_AN_OBJECT;
    // The tool's arguments, as Claude wrote them: each field is checked below before use.
    const fields = input as Record<string, unknown>;
    const title = ReportArtifactTool.line(fields.title, ReportArtifactTool.TITLE_MAX);
    const branch = ReportArtifactTool.line(fields.branch, ReportArtifactTool.NAME_MAX);
    const folder = ReportArtifactTool.absolutePath(fields.folder);
    if (fields.folder !== undefined && folder === undefined) return ReportArtifactTool.NOT_A_FOLDER;

    if (fields.kind === 'commit') {
      const sha = typeof fields.sha === 'string' ? fields.sha.trim().toLowerCase() : '';
      if (!ReportArtifactTool.SHA.test(sha)) return ReportArtifactTool.NO_SHA;
      return { kind: 'commit', sha, ...(title && { title }), ...(branch && { branch }), ...(folder && { folder }) };
    }
    if (fields.kind === 'pull_request') {
      const url = ReportArtifactTool.webUrl(fields.url);
      if (!url) return ReportArtifactTool.NO_URL;
      const number = ReportArtifactTool.numberOf(url);
      const base = ReportArtifactTool.line(fields.base, ReportArtifactTool.NAME_MAX);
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
      const file = ReportArtifactTool.pageOf(fields.file);
      if (!file) return ReportArtifactTool.NO_FILE;
      return { kind: 'preview', file, ...(title && { title }) };
    }
    return ReportArtifactTool.NO_KIND;
  }

  // value's first line, without control characters or the spaces around it, truncated to
  // max characters with an ellipsis, counting an emoji as one; or undefined when it isn't
  // text, or nothing's left.
  private static line(value: unknown, max: number) {
    if (typeof value !== 'string') return undefined;
    const first = (value.split(/\r?\n/, 1)[0] ?? '').replace(ReportArtifactTool.CONTROL, '').trim();
    if (!first) return undefined;
    const characters = Array.from(first);
    return characters.length > max ? `${characters.slice(0, max - 1).join('').trimEnd()}…` : first;
  }

  // value as an absolute path to a page, an HTML file, by the end of its name (see PAGE),
  // or undefined when it isn't one (see absolutePath).
  private static pageOf(value: unknown) {
    const file = ReportArtifactTool.absolutePath(value);
    return file && ReportArtifactTool.PAGE.test(file) ? file : undefined;
  }

  // value as an absolute path, without the spaces around it, or undefined when it isn't
  // one. A path is taken as Linux, macOS and Windows write one, whatever the system the app
  // runs on, as claude may work on a host that runs another.
  private static absolutePath(value: unknown) {
    if (typeof value !== 'string') return undefined;
    const file = value.trim();
    // replace, unlike test, starts afresh each time with CONTROL, which is global.
    if (!file || file.length > ReportArtifactTool.PATH_MAX || file.replace(ReportArtifactTool.CONTROL, '') !== file) return undefined;
    return path.posix.isAbsolute(file) || path.win32.isAbsolute(file) ? file : undefined;
  }

  // value as a web page's URL, http or https, or undefined when it isn't one.
  private static webUrl(value: unknown) {
    if (typeof value !== 'string') return undefined;
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' || url.protocol === 'http:' ? url : undefined;
    } catch {
      return undefined;
    }
  }

  // A pull request's number, read from its URL (url; see NUMBER), or undefined when the
  // URL has none.
  private static numberOf(url: URL) {
    const digits = ReportArtifactTool.NUMBER.exec(url.pathname)?.[1];
    const number = digits === undefined ? NaN : Number(digits);
    return Number.isSafeInteger(number) && number > 0 ? number : undefined;
  }
}
