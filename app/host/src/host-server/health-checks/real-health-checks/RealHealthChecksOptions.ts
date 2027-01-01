import type { ClaudeCli } from '../../../claude-cli/claudeCli.ts';

// What the health checks try on this host (see RealHealthChecks).
export interface RealHealthChecksOptions {
  // The folder the server keeps its records in, unless that's in the temporary folder, which
  // they check anyway.
  dataDir?: string;
  // Whether they check the memory too (see MemoryCheck).
  memory: boolean;
  // The claude they check, unless the app gives one: what ClaudeCliProvider gives, unless a test
  // gives a mock of its own.
  claude?: ClaudeCli;
}
