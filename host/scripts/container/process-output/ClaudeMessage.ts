// A line of JSON that claude prints in stream-json, with only what the check reads of it
// (see ProcessOutput.messages).
export interface ClaudeMessage {
  type?: string;
  subtype?: string;
  message?: { content?: unknown };
  // What it says its session's state is, in session_state_changed.
  state?: string;
  // Its answer to a request, such as initialize, with the slash commands it has.
  response?: { response?: { commands?: { name?: string }[] } };
}
