// The tokens a turn's request to the model used, as claude's result reports them: its
// new input and what it wrote to and read from the cache, and its output, with each request
// of the turn (iterations) when it made more than one.
export interface TurnUsage {
  input_tokens?: number;
  cache_creation_input_tokens?: number;
  cache_read_input_tokens?: number;
  output_tokens?: number;
  iterations?: TurnUsage[];
}
