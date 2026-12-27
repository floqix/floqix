// Which of claude's sessions a chat's claude goes on in (see ClaudeSession.args): the session
// it resumes, the one of the chat's last answer, left out for a new one; and for the first
// message of a fork, where the fork starts from, left out otherwise.
import type { ForkPoint } from '../../../../lib/bridge.ts';

export interface ResumedSession {
  sessionId?: string;
  forkFrom?: ForkPoint;
}
