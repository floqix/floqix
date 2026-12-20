import type { PermissionDecision, PermissionRequest } from '@/lib/bridge';

// Which of the two asks a demo shows (see DemoAsks).
export type AskKind = 'edit' | 'command';

// What the demos ask you to allow, as claude would ask it (see PermissionRequest in
// src/lib/bridge.ts). An edit to CLAUDE.md that an ask rule in the project's settings
// holds, which makes a tall card, with its diff, and can be allowed for the rest of the
// session. And a command, which makes a short card, and can be allowed for the session or
// from now on in the project.
export class DemoAsks {
  static readonly EDIT: PermissionRequest = {
    id: 'edit',
    tool: 'Edit',
    question: 'Do you want to make this edit to CLAUDE.md?',
    reason: "An ask rule in the project's .claude/settings.json asks before this.",
    patch: [
      ' ## Commits and pushes',
      ' ',
      ' - Commit each time you finish a meaningful unit of work.',
      '-- Push every commit to `origin` right after you make it.',
      '+- Push every commit to `origin` right after you make it, once `npm test` passes.',
      '+- Run `npm test` in `ui/` before you merge, and fix what fails first.',
    ].join('\n'),
    sessionAllow: 'Allow edits to CLAUDE.md this session',
  };

  static readonly COMMAND: PermissionRequest = {
    id: 'command',
    tool: 'Bash',
    question: 'Do you want to run this command?',
    subject: 'npm test -- --test-reporter=spec',
    sessionAllow: 'Allow this command this session',
    alwaysAllow: 'Always allow Bash(npm test:*) in this project',
  };

  // The ask of that kind.
  static of(kind: AskKind) {
    return kind === 'edit' ? DemoAsks.EDIT : DemoAsks.COMMAND;
  }

  // What came of answering request with decision, in words, for the line that takes the
  // card's place.
  static outcome(request: PermissionRequest, decision: PermissionDecision) {
    if (decision === 'deny') return 'Denied. Claude stops and waits for you.';
    if (decision === 'allow-session') return `You chose "${request.sessionAllow ?? 'Allow this session'}". Claude goes on.`;
    if (decision === 'allow-always') return `You chose "${request.alwaysAllow ?? 'Always allow'}". Claude goes on.`;
    return 'Allowed once. Claude goes on, and will ask again next time.';
  }
}
