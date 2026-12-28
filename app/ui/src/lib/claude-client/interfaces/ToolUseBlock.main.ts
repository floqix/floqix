import type { ToolInput } from '../../interfaces/ToolInput.ts';
import type { ContentBlock } from './ContentBlock.main.ts';

// A tool call, as a block of one of Claude's messages (see ContentBlock): the call's ID, the
// tool's name, and what Claude called it with (input).
export interface ToolUseBlock extends ContentBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input?: ToolInput;
}
