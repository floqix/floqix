import type { HostClient } from '../../../../../lib/host-clients/host-client/hostClient.main.ts';

// Where a claude works: in the folder cwd, or the one the app started in when it's left out, on
// host, or on the local machine when that's left out.
export interface ClaudeWorkplace {
  cwd?: string;
  host?: HostClient;
}
