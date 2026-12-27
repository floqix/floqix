// Keeps a write's file, as its diff comes with the result (see WriteDiff).
import { ToolCallHandler } from '../toolCallHandler.main.ts';
import type { ToolCallInput } from '../toolCallInput.main.ts';
import { ToolCallOutput } from '../toolCallOutput.main.ts';
import { WriteToolCallInput } from './writeToolCallInput.main.ts';

export class WriteToolCallHandler extends ToolCallHandler {
  isMatch(given: ToolCallInput) {
    return given.kind === 'write';
  }

  handle(given: ToolCallInput) {
    return new ToolCallOutput({ file_path: new WriteToolCallInput(given).path });
  }
}
