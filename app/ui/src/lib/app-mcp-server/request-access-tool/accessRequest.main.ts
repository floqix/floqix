// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the chat asks you when Claude asks for access to another project's sessions
// (see RequestAccessTool), and what your Allow does. It's about the two projects it was made
// with, whatever they're called by the time you answer.
import type { ProjectAccess } from '../../bridge.ts';
import type { ProjectAccessWords } from '../../projectAccessWords.ts';
import type { SavedProjectAccess } from '../../../services/session-store/savedProjectAccess.main.ts';
import type { ToolPermission } from '../interfaces/ToolPermission.main.ts';

export class AccessRequest implements ToolPermission {
  readonly question: string;
  readonly reason: string;
  readonly subject: string;
  // Not Allow once, as it holds until you revoke it.
  readonly allowLabel = 'Allow';
  private readonly wanted: ProjectAccess;
  private readonly access: SavedProjectAccess;

  // The request for the access wanted, in words, for the reason Claude gave (claudesReason),
  // which is marked as Claude's, as anything Claude has read may be behind it. What you allow
  // is added to access.
  constructor(wanted: ProjectAccess, words: ProjectAccessWords, claudesReason: string, access: SavedProjectAccess) {
    this.question = words.question();
    this.reason = `${words.whereItGoes()} This holds until you revoke it in Settings.`;
    this.subject = `Claude's reason: ${claudesReason}`;
    this.wanted = wanted;
    this.access = access;
  }

  allowed() {
    this.access.allow(this.wanted.readerId, this.wanted.projectId);
  }
}
