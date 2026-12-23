// Tokens by kind, as claude's result reports them: new input (input), what was written to
// the cache (cacheWrite) and read from it (cacheRead), and what Claude wrote (output).
export interface TokenCounts {
  input: number;
  cacheWrite: number;
  cacheRead: number;
  output: number;
}
