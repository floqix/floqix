import type { McpServer } from '@/lib/bridge';

// Whether Claude Code connects to an MCP server, as the Skills page reads an McpServer's
// status (see McpServer): connected (ConnectedMcpServerStatus); waiting for you to sign in
// (NeedsSignInMcpServerStatus); failed (FailedMcpServerStatus); still connecting when the
// app stopped waiting for it (ConnectingMcpServerStatus); disabled in Claude Code's
// settings (DisabledMcpServerStatus); or removed on the page, which Claude Code's settings
// now block (RemovedMcpServerStatus). McpServerStatuses turns a status's text into its
// value.
export abstract class McpServerStatus {
  // The status as an McpServer's status has it, such as needs-sign-in.
  abstract readonly text: string;

  // The colour of what a server's row says at its right (see label): light grey for how
  // many tools it gives Claude, as the time at the end of a sidebar row, or that it's
  // still connecting, disabled or removed; and, in medium, the orange of what needs a look
  // while it waits for you to sign in, or the red of what failed once it failed to
  // connect. Kept whole for Tailwind to find.
  abstract readonly tone: string;

  // Whether a server's details offer Check again, for a server that a new check may find
  // connected: one that failed, waits for you to sign in, or was still connecting.
  abstract readonly offersCheckAgain: boolean;

  // What server's row says at its right: how many tools it gives Claude once connected,
  // or what stops it.
  abstract label(server: McpServer): string;

  // What server's state means, as its details say it.
  abstract meaning(server: McpServer): string;

  // How many tools a server gives Claude (count), such as "8 tools".
  protected static toolCount(count: number) {
    return count === 1 ? '1 tool' : `${count} tools`;
  }
}
