import type { Artifact, ToolStep } from '@/lib/bridge';

// A step Claude takes in the made-up chat, at (ms) after you sent the message, with the
// commit or pull request it reports (artifact), for a step that reports one.
export type StoryBeat = { at: number; step: ToolStep; artifact?: Artifact };

// The made-up chat every demo plays: you ask Claude to fix where signing in takes you,
// and over about six seconds it reads, edits, tests, commits twice, pushes and opens a
// pull request, reporting each commit and the pull request as it makes them, then
// answers. The steps are the app's own (see ToolStep), so the demos draw them with the
// conversation's own rows.
export class DemoStory {
  static readonly MESSAGE =
    "After signing in, people land on the home page instead of the page they were on. Fix it, and open a pull request.";

  static readonly REPLY =
    'Fixed: signing in now takes you back to the page you were on, and a new test checks it. I committed the fix and the test, and opened pull request #57.';

  // How long Claude worked, for "Worked for", as a real turn like this would take.
  static readonly WORKED_MS = 72_000;

  // When the reply comes, after the last step.
  static readonly REPLY_AT = 6_000;

  private static readonly BRANCH = 'fix-sign-in-redirect';

  private static readonly FIX: Artifact = {
    kind: 'commit',
    sha: '3f2a9c1e5b7d4a6f8c0e2b4d6f8a0c2e4b6d8f0a',
    title: 'Return to the page you were on after signing in',
    branch: DemoStory.BRANCH,
  };

  private static readonly TEST: Artifact = {
    kind: 'commit',
    sha: 'b71e04d9a3c5e7f1b3d5f7a9c1e3b5d7f9a1c3e5',
    title: 'Test the way back after signing in',
    branch: DemoStory.BRANCH,
  };

  private static readonly PULL_REQUEST: Artifact = {
    kind: 'pull_request',
    url: 'https://github.com/example/pantry/pull/57',
    number: 57,
    title: 'Return to the page you were on after signing in',
    branch: DemoStory.BRANCH,
    base: 'main',
  };

  static readonly BEATS: StoryBeat[] = [
    { at: 300, step: DemoStory.read('s1', 'src/auth/session.ts') },
    { at: 900, step: DemoStory.edit('s2', 'src/auth/redirect.ts', 14, 3, false) },
    { at: 1_500, step: DemoStory.run('s3', 'npm test') },
    { at: 2_100, step: DemoStory.report('s4', DemoStory.FIX), artifact: DemoStory.FIX },
    { at: 2_800, step: DemoStory.edit('s5', 'src/auth/redirect.test.ts', 31, 0, true) },
    { at: 3_500, step: DemoStory.report('s6', DemoStory.TEST), artifact: DemoStory.TEST },
    { at: 4_200, step: DemoStory.run('s7', 'gh pr create --fill') },
    { at: 5_000, step: DemoStory.report('s8', DemoStory.PULL_REQUEST), artifact: DemoStory.PULL_REQUEST },
  ];

  // A Read of file, as claude reports one.
  private static read(id: string, file: string): ToolStep {
    return { id, type: 'tool', tool: 'Read', kind: 'tool', status: 'done', input: { file_path: file }, result: '' };
  }

  // An edit of file that added and deleted lines, or created it (created), drawn without
  // its diff, to keep the demo short.
  private static edit(id: string, file: string, additions: number, deletions: number, created: boolean): ToolStep {
    return {
      id,
      type: 'tool',
      tool: created ? 'Write' : 'Edit',
      kind: 'write',
      status: 'done',
      input: { file_path: file },
      file: { path: file, added: created, additions, deletions, patch: '', patchCut: false },
    };
  }

  // A shell command that ran and exited 0.
  private static run(id: string, command: string): ToolStep {
    return { id, type: 'tool', tool: 'Bash', kind: 'command', status: 'done', input: { command }, output: '' };
  }

  // The call to report_artifact that tells the app of artifact, as the conversation gets
  // it today: a tool from the app's own MCP server, floqix.
  private static report(id: string, artifact: Artifact): ToolStep {
    return {
      id,
      type: 'tool',
      tool: 'mcp__floqix__report_artifact',
      kind: 'tool',
      status: 'done',
      input: { ...artifact },
      result: 'Reported. It shows in the side panel.',
    };
  }
}
