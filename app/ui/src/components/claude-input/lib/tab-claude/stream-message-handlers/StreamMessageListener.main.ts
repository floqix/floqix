import type { ControlResponse } from '../../interfaces/ControlResponse.main.ts';
import type { RateLimitInfo } from '../../interfaces/RateLimitInfo.main.ts';
import type { StreamMessage } from '../../interfaces/StreamMessage.main.ts';

// What hears of what claude prints, from the handlers of its messages (see
// StreamMessageHandlers): TabClaude. The methods that end in Earlier are for what claude
// printed before the app last quit, which the app reads again as it takes claude up.
export interface StreamMessageListener {
  // claude has started a turn, on the model it names, in the permission mode it says.
  turnStarted(model: string | undefined, permissionMode: string | undefined): void;
  turnStartedEarlier(model: string | undefined): void;
  permissionModeChanged(permissionMode: string | undefined): void;
  // The commands and subagents claude runs in the background have changed.
  backgroundTasksChanged(): void;
  titleChanged(title: string | undefined): void;
  commandsChanged(commands: unknown): void;
  // claude has said how much of your plan is used.
  usageReported(info: RateLimitInfo | undefined): void;
  usageReportedEarlier(info: RateLimitInfo | undefined): void;
  // claude has answered a control request of the app's.
  requestAnswered(response: ControlResponse | undefined): void;
  // claude has made a request of the app, with the ID id.
  requested(id: string | undefined, request: StreamMessage['request']): void;
  requestedEarlier(id: string | undefined, request: StreamMessage['request']): void;
  // claude no longer needs the answer to its request with the ID id.
  requestCancelled(id: string | undefined): void;
  // claude has taken in the message with the ID id.
  messageTaken(id: string | undefined): void;
  // Claude has written a message.
  claudeWrote(): void;
  // Nothing has come from the API for a request of claude's, and claude is to send it again.
  requestUnanswered(): void;
  // The API has answered a request of claude's with error, and claude is to send it again:
  // attempt says which retry of it this is, from 1.
  requestRejected(error: string | undefined, attempt: number): void;
  // A request of claude's to the API has failed for good, with error.
  requestFailed(error: string): void;
  // claude has ended its turn, with result.
  turnEnded(result: StreamMessage): void;
  turnEndedEarlier(result: StreamMessage): void;
}
