// Runs in the main process (see the top of main.ts): which of claude's sessions the claude
// a chat works with goes on in (see ClaudeStarter). Where its answers can be forked is
// ForkPoints's, beside TabClaude (forkPoints.main.ts). It needs nothing of Electron's, so
// the tests beside it can load it.
import type { ResumedSession } from '../../interfaces/ResumedSession.main.ts';

export class ClaudeSession {
  // The arguments that tell claude which conversation a prompt goes on in: the session
  // sessionId, the chat's own; or, for a chat forked from another that has no session of
  // its own yet, a new one copied from forkFrom's session as it was at the entry
  // forkFrom.at, which leaves that session as it was (see ForkPoint); or else none, for a
  // new conversation. claude's answers then name the fork's own session, which later
  // prompts continue.
  static args({ sessionId, forkFrom }: ResumedSession) {
    if (sessionId) return ['--resume', sessionId];
    if (forkFrom) return ['--resume', forkFrom.sessionId, '--fork-session', '--resume-session-at', forkFrom.at];
    return [];
  }
}
