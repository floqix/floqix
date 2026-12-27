// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that Claude reports what it has made in a session with, an
// artifact, for the side panel to show: a commit it made, a pull request it opened, or a
// preview, a page it wrote for you to look at (see Artifact in src/lib/bridge.ts).
//
// Each artifact Claude reports goes to the chat's page as a run event of type artifact,
// with when (see RunEvent in bridge.ts), which the chat keeps with its conversation and
// its side panel shows, and is kept for a chat that starts over (see ReportedArtifacts in
// claude-input's lib/tab-claude-manager/tab-claude/). The app's own skill, harness, tells Claude when to report
// (see plugin/CLAUDE.md in the app's folder).
import type { Artifact } from '../../bridge.ts';
import type { AppMcpTool } from '../interfaces/AppMcpTool.main.ts';
import { ArtifactReport } from './artifactReport.main.ts';

export class ReportArtifactTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'report_artifact';

  // What Claude reads of when and how to call the tool, which the Skills page shows too:
  // the standard way, which what you prefer comes before (see "What the app tells Claude"
  // in CLAUDE.md in the app's folder). Claude has it from the start, and the harness
  // skill's text only once it reads that, so it says so itself. It has Claude keep its
  // pages where you can still open them when all else is done (see "What Claude made:
  // artifacts" in claude-input's CLAUDE.md).
  static readonly DESCRIPTION =
    "Shows the user something you made in this session, in the side panel beside the chat: a git commit, a pull request, or a preview, a page you made as an HTML file for them to look at, such as a mockup of a design. It's the standard way to show these in Floqix, the app you run in: the user opens a page from the panel when they're ready, so there's no need to open it in a browser or a window. It's for them to review your work when all else is done, so a page has to outlast the code, the branch and the worktree you made it in: keep it in a .artifacts folder at the root of the project, out of git, with a name that says what it shows and tells it from the others there. When they prefer another way, do it their way. Report each as soon as git or gh has printed its hash or URL, or you've written the page; reporting it again updates what the panel shows. It changes nothing in the repository, on GitHub or in the file.";

  // The tool, as the server gives it to claude: its name, what Claude reads of when and
  // how to call it (description), and what it takes (inputSchema), in JSON Schema. Only
  // kind is required by the schema, as which other field is depends on it; ArtifactReport
  // checks the rest, and tells Claude what's missing. Its annotations say, in MCP's words, that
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
            "For a preview: the page's HTML file, as an absolute path, such as /home/me/project/.artifacts/pricing-page-three-layouts.html. In a git worktree, copy the page to the main checkout's .artifacts folder with a shell command and give the copy, as the worktree goes once its work is merged. The panel shows that file alone, not the files beside it, so keep its styles, scripts and images in it, or take them from the web.",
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
    const { artifact, problem } = ArtifactReport.read(input);
    if (problem !== undefined) return { text: problem, isError: true };
    if (artifact) this.report(artifact);
    return { text: ReportArtifactTool.SHOWN };
  }
}
