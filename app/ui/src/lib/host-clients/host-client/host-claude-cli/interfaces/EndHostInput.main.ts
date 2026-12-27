import type { HostInput } from './HostInput.main.ts';

// The end of what's written to claude on a host, as the host server's end takes it.
export interface EndHostInput extends HostInput {
  end: true;
}
