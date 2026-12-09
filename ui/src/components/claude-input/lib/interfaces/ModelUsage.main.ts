// What a turn used of one model, by the model's ID in claude's result (modelUsage), with
// the size of the model's context window.
export interface ModelUsage {
  inputTokens?: number;
  cacheReadInputTokens?: number;
  cacheCreationInputTokens?: number;
  contextWindow?: number;
}
