// What the chat asks you before one of the app's own tools does what needs your permission
// (see asks in AppMcpTool), in the app's own words, as claude sends no more of the call than
// the tool's name and what Claude called it with: the question; what allowing it comes to,
// which shows under the question (reason); what Claude wrote, which shows apart from the
// app's words (subject); and what the button that allows it says, where Allow once wouldn't be
// true (allowLabel). allowed does what you've allowed, as you allow it, rather than the tool's
// call, so that a call Claude Code made without asking you does nothing.
export interface ToolPermission {
  readonly question: string;
  readonly reason: string;
  readonly subject: string;
  readonly allowLabel?: string;
  allowed(): void;
}
