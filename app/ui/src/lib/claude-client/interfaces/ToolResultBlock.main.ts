import type { ContentBlock } from './ContentBlock.main.ts';

// A tool's result, as a block of a message claude sends back to Claude (see ContentBlock):
// the ID of the call it answers (tool_use_id), what the tool gave back (content), as text
// or as blocks of text and images, and whether the call failed (is_error).
export interface ToolResultBlock extends ContentBlock {
  type: 'tool_result';
  tool_use_id: string;
  content?: unknown;
  is_error?: boolean;
}
