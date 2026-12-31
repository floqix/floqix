import type { FolderCopy } from '../../../../../../host/src/protocol/interfaces/FolderCopy.ts';
import type { McpServerCopy } from '../../../../../../host/src/protocol/interfaces/McpServerCopy.ts';

// A request the app sends a mock host server (see MockHostServer), with what the requests
// it answers take, as Requests in app/host/src/protocol/interfaces/ has them.

export interface MockRequest {
  id: string;
  method: string;
  params: {
    process?: string;
    args?: string[];
    links?: boolean;
    data?: string;
    url?: string;
    file?: string;
    folder?: string;
    ids?: string[];
    now?: boolean;
    limit?: number;
    seen?: string;
    skills?: FolderCopy[];
    plugins?: FolderCopy[];
    mcpServers?: McpServerCopy[];
  };
}
