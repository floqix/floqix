// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the blocks of a message's content, as claude's stream-json has them, in what
// claude prints and in what the app sends it (see ContentBlock), told apart by their kinds.
import type { ContentBlock } from '../../../lib/claude-client/interfaces/ContentBlock.main.ts';
import type { TextBlock } from '../../../lib/claude-client/interfaces/TextBlock.main.ts';
import type { ThinkingBlock } from '../../../lib/claude-client/interfaces/ThinkingBlock.main.ts';
import type { ToolResultBlock } from '../../../lib/claude-client/interfaces/ToolResultBlock.main.ts';
import type { ToolUseBlock } from '../../../lib/claude-client/interfaces/ToolUseBlock.main.ts';

export class ContentBlocks {
  // The blocks of content, a message's or a tool's result's, which is text or blocks: none
  // when it's text, or there's none.
  static of(content: unknown) {
    // Blocks come as an array of objects, each with its kind (type), which what reads one
    // checks first.
    return Array.isArray(content) ? (content as ContentBlock[]) : [];
  }

  // Whether block is text, what Claude wrote or what's sent to it.
  static isText(block: ContentBlock): block is TextBlock {
    return block.type === 'text';
  }

  // Whether block is the summary of Claude's thinking.
  static isThinking(block: ContentBlock): block is ThinkingBlock {
    return block.type === 'thinking';
  }

  // Whether block is a tool call.
  static isToolUse(block: ContentBlock): block is ToolUseBlock {
    return block.type === 'tool_use';
  }

  // Whether block is a tool's result.
  static isToolResult(block: ContentBlock): block is ToolResultBlock {
    return block.type === 'tool_result';
  }
}
