import type { McpServerStatus } from '@/lib/mcp-server-status/mcpServerStatus';
import { ConnectedMcpServerStatus } from '@/lib/mcp-server-status/connectedMcpServerStatus';
import { NeedsSignInMcpServerStatus } from '@/lib/mcp-server-status/needsSignInMcpServerStatus';
import { FailedMcpServerStatus } from '@/lib/mcp-server-status/failedMcpServerStatus';
import { ConnectingMcpServerStatus } from '@/lib/mcp-server-status/connectingMcpServerStatus';
import { DisabledMcpServerStatus } from '@/lib/mcp-server-status/disabledMcpServerStatus';
import { RemovedMcpServerStatus } from '@/lib/mcp-server-status/removedMcpServerStatus';

// Every McpServerStatus, in order, and the one an McpServer's status names.
export class McpServerStatuses {
  // What text that names none of them is taken as: connected, as the page took it.
  private static readonly FALLBACK = new ConnectedMcpServerStatus();

  // Every value, in order.
  static readonly ALL: McpServerStatus[] = [McpServerStatuses.FALLBACK, new NeedsSignInMcpServerStatus(), new FailedMcpServerStatus(), new ConnectingMcpServerStatus(), new DisabledMcpServerStatus(), new RemovedMcpServerStatus()];

  // The value whose text is text, or FALLBACK for text that names none.
  static of(text: string): McpServerStatus {
    return McpServerStatuses.ALL.find((each) => each.text === text) ?? McpServerStatuses.FALLBACK;
  }
}
