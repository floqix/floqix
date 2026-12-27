// Runs in the main process (see the top of main.ts): the diff the chat shows for a file
// Claude changes, from what claude called the tool with and what it reports of the result.
import type { FileChange } from '../../../../lib/bridge.ts';
import type { ToolUseResult } from '../../../../lib/claude-client/interfaces/ToolUseResult.main.ts';
import { StepPayloads } from './stepPayloads.main.ts';
import type { ToolInput } from '../../../../lib/interfaces/ToolInput.ts';
import type { JsonObject } from '../../../../lib/interfaces/JsonObject.ts';

export class WriteDiff {
  // How much of a file's diff is kept, in characters: its first 16K (see
  // StepPayloads.MAX_PAYLOAD).
  static readonly MAX_PATCH = 16 * 1024;

  // The diff a write made, as unified-diff hunks (@@ -1,3 +1,3 @@ and their lines), from
  // what claude reports with its result (result: its tool_use_result): the hunks of the
  // change, or for a file it created, every line as added. A result that comes without
  // them, as a subagent's does, has the change its call asked for (call, see
  // callPatchLines).
  static of(input: ToolInput, result?: ToolUseResult, call?: ToolInput): { file: FileChange } {
    const hunks = Array.isArray(result?.structuredPatch) ? result.structuredPatch : [];
    let lines: string[];
    if (hunks.length > 0) {
      lines = hunks.flatMap((hunk) => [
        `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`,
        ...(hunk.lines ?? []),
      ]);
    } else if (typeof result?.content === 'string') {
      lines = WriteDiff.diffLines(result.content, '+');
    } else {
      lines = WriteDiff.callPatchLines(call);
    }
    const changes = lines.filter((line) => !line.startsWith('@@'));
    const patch = lines.join('\n');
    return {
      file: {
        path: result?.filePath ?? StepPayloads.textField(input.file_path),
        added: result?.type === 'create',
        additions: changes.filter((line) => line.startsWith('+')).length,
        deletions: changes.filter((line) => line.startsWith('-')).length,
        patch: patch.slice(0, WriteDiff.MAX_PATCH),
        patchCut: patch.length > WriteDiff.MAX_PATCH,
      },
    };
  }

  // The change a write's input asks for (call: what Claude called it with), as a diff's
  // lines: each edit's old text as removed lines and its new text as added ones, and a
  // whole file's content, or a notebook cell's, as added lines. Unlike the result's
  // hunks, these have no line numbers and no unchanged lines around them. A permission
  // request for a write shows the change it asks for this way only when that can't be
  // compared with the file (see ProposedChanges).
  static callPatchLines(call: ToolInput = {}) {
    const edit = (each: unknown) => {
      // An object from claude's JSON, each of whose fields is checked before use.
      const fields = each && typeof each === 'object' ? (each as JsonObject) : {};
      return [...WriteDiff.diffLines(fields.old_string, '-'), ...WriteDiff.diffLines(fields.new_string, '+')];
    };
    if (Array.isArray(call.edits)) return call.edits.flatMap(edit);
    if (typeof call.content === 'string') return WriteDiff.diffLines(call.content, '+');
    if (typeof call.new_source === 'string') return WriteDiff.diffLines(call.new_source, '+');
    return edit(call);
  }

  // text's lines, each after indicator ('+' or '-'), as a diff has them. None for no
  // text.
  private static diffLines(text: unknown, indicator: string) {
    if (typeof text !== 'string' || text === '') return [];
    return text.replace(/\r?\n$/, '').split(/\r?\n/).map((line) => `${indicator}${line}`);
  }
}
