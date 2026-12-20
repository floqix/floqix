// A line of JSON that claude prints in stream-json, with only what the check reads of it
// (see messages in check.ts).
export interface ClaudeMessage {
  type?: string;
  subtype?: string;
  message?: { content?: unknown };
}
