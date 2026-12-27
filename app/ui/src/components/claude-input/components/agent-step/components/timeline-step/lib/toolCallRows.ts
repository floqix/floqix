import { CutPayloadNote } from '@/components/claude-input/lib/cutPayloadNote';
import { CutPayloads } from '@/components/claude-input/lib/cutPayloads';
import { TerminalText } from '@/components/claude-input/lib/terminalText';
import type { ToolStep } from '@/lib/bridge';

// What the box under a tool call's title (see ToolCallBox) says it was given (IN) and
// answered (OUT), each as a list of the box's rows: one row, or none when there's nothing
// to say.
export class ToolCallRows {
  // What a call was given, as JSON, for a tool the extension has no drawing of its own for.
  static input(step: ToolStep) {
    const { cut, size, ...fields } = step.input ?? {};
    if (cut && typeof size === 'number') return [{ label: 'IN', text: CutPayloadNote.of('input', size) }];
    return Object.keys(fields).length > 0 ? [{ label: 'IN', text: JSON.stringify(fields, null, 2) }] : [];
  }

  // What a call answered, or why it failed.
  static output(step: ToolStep) {
    const result = step.result;
    if (CutPayloads.isCut(result)) return [{ label: 'OUT', text: CutPayloadNote.of('answer', result.size) }];
    return typeof result === 'string' && result.trim() ? [{ label: 'OUT', text: result, error: step.status === 'failed' }] : [];
  }

  // What came of a command, once it has ended, as claude gave it: its exit code first when
  // it exited non-zero, then what it printed.
  static commandOutput(step: ToolStep) {
    if (step.status === 'running') return [];
    const printed = TerminalText.plain(step.output ?? '');
    const text = step.exitCode ? `Exit code ${step.exitCode}\n${printed}` : printed;
    return text.trim() ? [{ label: 'OUT', text, error: step.status === 'failed' }] : [];
  }
}
