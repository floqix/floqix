import type { PermissionRequest } from '@/lib/bridge';
import { TrustDemo } from './trustDemo';

// The requests a demo's session makes as it asks to make a worktree of a repository it
// isn't trusted for, in the words Claude Code asks them in.
export class TrustRequests {
  private static readonly BASE: PermissionRequest = {
    id: 'trust-demo',
    tool: 'EnterWorktree',
    question: 'Do you want to allow EnterWorktree?',
    reason: `You haven't trusted the repository at /workspace/${TrustDemo.REPOSITORY}. Using a worktree of it lets its settings, hooks and git config run commands.`,
    subject: `EnterWorktree: /workspace/${TrustDemo.REPOSITORY}`,
  };

  // The request as the app asks it today, with Allow once alone.
  static readonly TODAY: PermissionRequest = TrustRequests.BASE;

  // The request with trusting the repository from now on in Allow once's menu.
  static readonly WITH_TRUST: PermissionRequest = {
    ...TrustRequests.BASE,
    alwaysAllowLabel: `Trust ${TrustDemo.REPOSITORY} on this container`,
  };
}
