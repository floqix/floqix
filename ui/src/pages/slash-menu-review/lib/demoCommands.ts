import type { DemoCommand } from './interfaces/DemoCommand';

// The commands every demo starts from: some of Claude Code's own, as they'd show once
// those a GUI can't run are left out, a personal skill, the project's skills, one
// installed in this session, two plugins' skills and an MCP server's prompt. The Skills
// page's skills not installed in the session are apart, as only option B lists them.
export class DemoCommands {
  static readonly ALL: DemoCommand[] = [
    { name: 'compact', description: 'Clear the conversation but keep a summary of it in context', argumentHint: '[instructions]', kind: 'builtin' },
    { name: 'context', description: 'Show how much of the context window is used', kind: 'builtin' },
    { name: 'model', description: 'Set the model for this session', argumentHint: '[model]', kind: 'builtin' },
    { name: 'usage', description: "Show your plan's usage limits", aliases: ['cost', 'stats'], kind: 'builtin' },
    { name: 'rename', description: 'Rename the session', argumentHint: '[name]', kind: 'builtin' },
    { name: 'add-dir', description: 'Add a working directory for this session', argumentHint: '<path>', kind: 'builtin' },
    { name: 'init', description: 'Write a CLAUDE.md for this codebase', kind: 'builtin' },
    { name: 'review', description: 'Review a pull request', argumentHint: '[pr-number]', kind: 'builtin' },
    { name: 'security-review', description: 'Review the changes on this branch for security problems', kind: 'builtin' },
    { name: 'memory', description: "Edit Claude's memory files", kind: 'builtin' },
    { name: 'write-tests', description: 'Write unit tests for the file you name, in the style of its neighbours', argumentHint: '<file>', kind: 'skill', place: 'personal' },
    { name: 'release-notes', description: 'Draft release notes from the pull requests merged since the last tag', kind: 'skill', place: 'project' },
    { name: 'coding-style', description: 'How code in this repository is written', kind: 'skill', place: 'project' },
    { name: 'api-docs', description: 'Update the API reference from the route handlers', argumentHint: '[route]', kind: 'skill', place: 'session' },
    { name: 'github:open-pr', description: 'Open a pull request for the current branch', argumentHint: '[title]', kind: 'plugin' },
    { name: 'design-kit:review-ui', description: 'Check a screen against the design system', argumentHint: '<file>', kind: 'plugin' },
    { name: 'issues:create-issue', description: 'File an issue in the tracker from what you describe', argumentHint: '<summary>', kind: 'mcp' },
  ];

  static readonly NOT_INSTALLED: DemoCommand[] = [
    { name: 'deploy-preview', description: 'Deploy this branch to a preview URL and post the link', kind: 'skill', place: 'notInstalled' },
    { name: 'changelog', description: 'Add an entry to CHANGELOG.md for what changed', kind: 'skill', place: 'notInstalled' },
    { name: 'db-migration', description: 'Write a database migration and its rollback', argumentHint: '<change>', kind: 'skill', place: 'notInstalled' },
  ];

  // The commands typed lately, most recent first, which option B lists first.
  static readonly RECENT = ['write-tests', 'compact'];
}
