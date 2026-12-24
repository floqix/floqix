import type { ToolStep } from '@/lib/bridge';

// The steps Claude takes in the demos' conversation, as claude would report them. Each is
// named by its id, which no other step in the conversation has.
export class SampleSteps {
  static read(id: string, path: string): ToolStep {
    return { id, type: 'tool', tool: 'Read', kind: 'tool', status: 'done', input: { file_path: path } };
  }

  static search(id: string, pattern: string): ToolStep {
    return { id, type: 'tool', tool: 'Grep', kind: 'tool', status: 'done', input: { pattern } };
  }

  // A command, by what Claude says it's for (description), with what it printed.
  static run(id: string, description: string, command: string, output: string): ToolStep {
    return { id, type: 'tool', tool: 'Bash', kind: 'command', status: 'done', input: { command, description }, output };
  }

  // A change to a file, as the lines of its diff (patch).
  static edit(id: string, path: string, patch: string): ToolStep {
    return SampleSteps.write(id, 'Edit', path, patch, false);
  }

  // A file Claude wrote anew, as the lines of its diff, each added.
  static create(id: string, path: string, patch: string): ToolStep {
    return SampleSteps.write(id, 'Write', path, patch, true);
  }

  // The same step while Claude is still on it.
  static underWay(step: ToolStep): ToolStep {
    return { id: step.id, type: 'tool', tool: step.tool, kind: step.kind, status: 'running', input: step.input };
  }

  private static write(id: string, tool: string, path: string, patch: string, added: boolean): ToolStep {
    const lines = patch.split('\n');
    const additions = lines.filter((line) => line.startsWith('+')).length;
    const deletions = lines.filter((line) => line.startsWith('-')).length;
    const file = { path, added, additions, deletions, patch, patchCut: false };
    return { id, type: 'tool', tool, kind: 'write', status: 'done', input: { file_path: path }, file };
  }
}
