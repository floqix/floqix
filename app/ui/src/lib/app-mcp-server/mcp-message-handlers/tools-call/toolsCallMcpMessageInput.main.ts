// The name of the tool to call, and what Claude calls it with (toolInput), which the tool
// checks.
import { McpMessageInput } from '../mcpMessageInput.main.ts';

export class ToolsCallMcpMessageInput extends McpMessageInput {
  readonly name: unknown;
  readonly toolInput: unknown;

  constructor(given: McpMessageInput) {
    super(given);
    this.name = given.params?.name;
    this.toolInput = given.params?.arguments;
  }
}
