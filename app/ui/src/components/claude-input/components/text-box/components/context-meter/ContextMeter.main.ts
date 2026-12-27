// Runs in the main process (see the top of main.ts): what the context meter beside it
// (ContextMeter.tsx) shows, read from claude's output by each run (see TabClaude in
// src/components/claude-input/lib/tab-claude-manager/tab-claude/tabClaude.main.ts).
import type { ContextReading } from '../../../../../../lib/bridge.ts';
import type { TurnUsage } from '../../../../../../lib/claude-client/interfaces/TurnUsage.main.ts';
import type { ModelUsage } from '../../../../../../lib/claude-client/interfaces/ModelUsage.main.ts';
import type { ModelUsages } from '../../../../../../lib/claude-client/interfaces/ModelUsages.main.ts';

// How full the conversation's context window is after a turn, from claude's result
// (result) and the model it ran on (model, from its first message): { used, window } in
// tokens, or undefined when it doesn't say. Used is what the turn's last request to the
// model sent it: its new input and what it read from and wrote to the cache, as Claude
// Code counts it. The window is that model's; when the model isn't named, the one that
// read the most, as the conversation's model outweighs any small helper model.
export function contextOf(
  result: { usage?: TurnUsage; modelUsage?: ModelUsages },
  model?: string,
) {
  const requests = result.usage?.iterations;
  const last = requests?.length ? requests.at(-1) : result.usage;
  const models = Object.values(result.modelUsage ?? {});
  const read = (usage: ModelUsage) =>
    (usage.inputTokens ?? 0) + (usage.cacheReadInputTokens ?? 0) + (usage.cacheCreationInputTokens ?? 0);
  const main = (model === undefined ? undefined : result.modelUsage?.[model]) ?? models.sort((a, b) => read(b) - read(a))[0];
  if (!last || !main?.contextWindow) return undefined;
  const used = (last.input_tokens ?? 0) + (last.cache_creation_input_tokens ?? 0) + (last.cache_read_input_tokens ?? 0);
  const reading: ContextReading = { used, window: main.contextWindow };
  return reading;
}
