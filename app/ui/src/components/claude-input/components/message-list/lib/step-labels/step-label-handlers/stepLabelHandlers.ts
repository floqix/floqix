// The names of the calls of Claude Code's own tools (see StepLabels.stepLabel), each tool's
// given by a handler of its own. Adapted, with the handlers, from the reference design's names
// for an agent's steps; see THIRD_PARTY_NOTICES.md, and stepLabels.ts for what's modified.
import { AgentStepLabelHandler } from './agent/agentStepLabelHandler.ts';
import { CommandStepLabelHandler } from './command/commandStepLabelHandler.ts';
import { GlobStepLabelHandler } from './glob/globStepLabelHandler.ts';
import { GrepStepLabelHandler } from './grep/grepStepLabelHandler.ts';
import { ListStepLabelHandler } from './list/listStepLabelHandler.ts';
import { ReadStepLabelHandler } from './read/readStepLabelHandler.ts';
import type { StepLabel } from './stepLabel.ts';
import type { StepLabelHandler } from './stepLabelHandler.ts';
import type { StepLabelInput } from './stepLabelInput.ts';
import { TodoWriteStepLabelHandler } from './todo-write/todoWriteStepLabelHandler.ts';
import { ToolSearchStepLabelHandler } from './tool-search/toolSearchStepLabelHandler.ts';
import { WebFetchStepLabelHandler } from './web-fetch/webFetchStepLabelHandler.ts';
import { WebSearchStepLabelHandler } from './web-search/webSearchStepLabelHandler.ts';
import { WriteStepLabelHandler } from './write/writeStepLabelHandler.ts';

export class StepLabelHandlers {
  private static readonly HANDLERS: StepLabelHandler[] = [
    new CommandStepLabelHandler(),
    new WriteStepLabelHandler(),
    new ReadStepLabelHandler(),
    new GrepStepLabelHandler(),
    new GlobStepLabelHandler(),
    new ListStepLabelHandler(),
    new WebSearchStepLabelHandler(),
    new WebFetchStepLabelHandler(),
    new ToolSearchStepLabelHandler(),
    new TodoWriteStepLabelHandler(),
    new AgentStepLabelHandler(),
  ];

  // The name of the call, from the handler of its tool, or undefined for a tool none knows.
  static handle(given: StepLabelInput): StepLabel | undefined {
    for (const handler of StepLabelHandlers.HANDLERS) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    return undefined;
  }
}
