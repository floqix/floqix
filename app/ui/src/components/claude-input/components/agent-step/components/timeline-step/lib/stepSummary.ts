import type { ToolStep } from '@/lib/bridge';

// What came of a step, in the words the extension has under the step's title.
export class StepSummary {
  // How many files a search found, or how many lines it printed.
  static ofSearch(tool: string, result: string) {
    const lines = result.split(/\r?\n/).filter((line) => line.trim());
    if (tool === 'Glob') {
      const found = lines.length === 1 && lines[0].trim() === 'No files found' ? 0 : lines.length;
      return found === 0 ? 'No files found' : `Found ${found} ${found === 1 ? 'file' : 'files'}`;
    }
    if (lines.length === 0 || /^No matches found/.test(lines[0].trim())) return 'No matches found';
    return `${lines.length} ${lines.length === 1 ? 'line' : 'lines'} of output`;
  }

  // What a write did: how many lines a new file has, or how many an edit added or took away.
  static ofWrite(step: ToolStep) {
    const verb = step.tool === 'Write' ? 'Write' : 'Edit';
    if (step.status === 'failed') return `${verb} failed`;
    const additions = step.file?.additions ?? 0;
    if (step.tool === 'Write') return `${additions} ${additions === 1 ? 'line' : 'lines'}`;
    const change = additions - (step.file?.deletions ?? 0);
    if (change > 0) return `Added ${change} ${change === 1 ? 'line' : 'lines'}`;
    if (change < 0) return `Removed ${-change} ${change === -1 ? 'line' : 'lines'}`;
    return 'Modified';
  }
}
