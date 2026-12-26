// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a call of one of the app's own MCP server's tools that need your permission each
// time (see asks in AppMcpTool), which Claude Code made without asking you, as one from before
// it knew requiresUserInteraction would where you've turned its permission prompts off. The
// call itself never does what you'd be asked about: your Allow does (see ToolPermission).
export class UnaskedCall {
  // What Claude is told of it.
  static readonly ANSWER = {
    text: "The user wasn't asked, so nothing has changed: Claude Code made this call without asking them, which an old version does in some permission modes. Tell the user, who can update Claude Code on this machine or switch this session to Manual mode.",
    isError: true,
  };
}
