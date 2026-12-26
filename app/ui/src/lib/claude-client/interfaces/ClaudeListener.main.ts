import type { JsonRpcMessage } from './JsonRpcMessage.main.ts';
import type { RateLimitInfo } from './RateLimitInfo.main.ts';
import type { StreamMessage } from './StreamMessage.main.ts';
import type { ToolPermissionAsk } from './ToolPermissionAsk.main.ts';

// What hears of what a claude does, from its ClaudeClient, as claude prints it: such as
// TabClaude, for a chat's. The methods that end in Earlier are for what claude printed before
// the app last quit, which the client reads again when the app takes claude up (see takenUp in
// ClaudeClient).
export interface ClaudeListener {
  // claude works on a turn, as it has printed a message that it only prints while it does: the
  // turn's start, one of Claude's messages, or a call that waits on you. It comes before what
  // that message says, and again with each such message.
  turnUnderWay(): void;
  // claude has printed message. It comes for every message, before what the message says comes
  // through one of the methods below, for what reads more of it than they give.
  messageRead(message: StreamMessage): void;
  messageReadEarlier(message: StreamMessage): void;
  // All that has come from claude so far has been read.
  allRead(): void;
  // All that claude had printed before the app last quit has been read again.
  caughtUp(): void;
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
  // claude asks to use a tool (ask), in its request with the ID id, and waits for the answer (see
  // ClaudeClient.answerPermission).
  permissionAsked(id: string, ask: ToolPermissionAsk): void;
  permissionAskedEarlier(id: string, ask: ToolPermissionAsk): void;
  // claude no longer needs the answer to its request with the ID id.
  requestCancelled(id: string | undefined): void;
  // claude sends the MCP server that the app runs under the name server a message, and gets
  // back what the server answers.
  mcpMessage(server: string | undefined, message: JsonRpcMessage): object;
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
