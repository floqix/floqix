import type { ContextReading } from './ContextReading.ts';
import type { PlanUsage } from './PlanUsage.ts';
import type { Step } from '../bridge.ts';
import type { ForkPoint } from './ForkPoint.ts';

// What an answer of claude's says besides its reply or error: claude's ID for the
// conversation (sessionId), how full its context window is (context), how much of your
// plan is used, as claude last reported it (usage), the session's name when claude gave
// one (title), the steps Claude took on the way, and for a reply Claude wrote, a turn you
// stopped or one that went wrong after claude took in its message, where the
// conversation can be forked at it (forkPoint). One that isn't the run's last also has
// untaken, the IDs of the messages steered into the run that it came before.
export interface AnswerDetails {
  sessionId?: string;
  context?: ContextReading;
  usage?: PlanUsage;
  title?: string;
  steps?: Step[];
  forkPoint?: ForkPoint;
  untaken?: string[];
}
