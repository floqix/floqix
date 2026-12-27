import type { HostInput } from './HostInput.main.ts';

// Text written to claude on a host (data), with whether it's a message to Claude (message), as
// the host server's write takes it.
export interface WriteHostInput extends HostInput {
  data: string;
  message?: true;
}
