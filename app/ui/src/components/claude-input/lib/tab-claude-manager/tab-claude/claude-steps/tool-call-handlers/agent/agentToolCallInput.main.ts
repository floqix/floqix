// The subagent's description, if Claude gave one, and its prompt.
import { StepPayloads } from '../../../../stepPayloads.main.ts';
import { ToolCallInput } from '../toolCallInput.main.ts';

export class AgentToolCallInput extends ToolCallInput {
  readonly description: string | undefined;
  readonly prompt: string;

  constructor(given: ToolCallInput) {
    super(given.kind, given.input);
    this.description = StepPayloads.textField(given.input.description);
    this.prompt = StepPayloads.textField(given.input.prompt) ?? '';
  }
}
