// Keeps an agent's description and the first StepPayloads.MAX_PAYLOAD characters of its
// prompt, with promptCut when that's not all.
import { StepPayloads } from '../../../../stepPayloads.main.ts';
import { ToolCallHandler } from '../toolCallHandler.main.ts';
import type { ToolCallInput } from '../toolCallInput.main.ts';
import { ToolCallOutput } from '../toolCallOutput.main.ts';
import { AgentToolCallInput } from './agentToolCallInput.main.ts';

export class AgentToolCallHandler extends ToolCallHandler {
  isMatch(given: ToolCallInput) {
    return given.kind === 'agent';
  }

  handle(given: ToolCallInput) {
    const { description, prompt } = new AgentToolCallInput(given);
    return new ToolCallOutput({
      ...(description !== undefined && { description }),
      prompt: prompt.slice(0, StepPayloads.MAX_PAYLOAD),
      ...(prompt.length > StepPayloads.MAX_PAYLOAD && { promptCut: true }),
    });
  }
}
