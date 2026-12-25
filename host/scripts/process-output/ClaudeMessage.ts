// A line of JSON that claude prints in stream-json, with only what the check reads of it
// (see ProcessOutput.messages).
export interface ClaudeMessage {
  type?: string;
  subtype?: string;
  message?: { content?: unknown };
}
