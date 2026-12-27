// Adapted from the reference design's words for a run of tool calls; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for Claude Code's own tools
// and the steps this app keeps (see
// src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts).
import { StepLabels } from '@/components/claude-input/components/message-list/lib/step-labels/stepLabels';
import type { ToolStep } from '@/lib/bridge';

// What a call that only looks at things did.
type Exploration = 'read' | 'list' | 'search-pattern' | 'search' | 'find-pattern' | 'find' | 'web-search' | 'fetch';

// How a run of tool calls sums itself up on its one line (see StepRun).
export class RunSummary {
  // A tool call that only looks at things: a read, a search, a fetch. A run made only of
  // these says "Explored".
  private static readonly EXPLORING_TOOLS = new Set(['Read', 'Grep', 'Glob', 'LS', 'WebSearch', 'WebFetch']);

  // What a run of steps says: what each did when they all only looked at things ("Read 3
  // files · Searched for 2 patterns"), or else how many there were ("Explored 4 tool
  // calls", "Ran 5 tool calls"), with "updated todos" when Claude updated its todos among
  // them.
  static of(steps: ToolStep[]) {
    const calls = steps.filter((step) => step.tool !== 'TodoWrite');
    const updatedTodos = calls.length < steps.length;
    if (calls.length === 0) return 'Updated todos';
    if (!updatedTodos) {
      const explored = RunSummary.ofExplorations(calls);
      if (explored) return explored;
    }
    const exploring = calls.every((step) => RunSummary.EXPLORING_TOOLS.has(step.tool));
    const label = `${exploring ? 'Explored' : 'Ran'} ${calls.length} ${calls.length === 1 ? 'tool call' : 'tool calls'}`;
    return updatedTodos ? `${label} · updated todos` : label;
  }

  // What a run of calls that only looked at things says, by what each did, in the order
  // each kind first came. Undefined when one of them is something else.
  private static ofExplorations(steps: ToolStep[]) {
    const kinds: Exploration[] = [];
    for (const step of steps) {
      const kind = RunSummary.explorationOf(step);
      if (!kind) return undefined;
      kinds.push(kind);
    }
    return [...new Set(kinds)].map((kind) => RunSummary.words(kind, kinds.filter((each) => each === kind).length)).join(' · ');
  }

  // What a call looked at, or undefined for one that did something else.
  private static explorationOf(step: ToolStep): Exploration | undefined {
    const label = step.kind === 'tool' ? StepLabels.stepLabel(step) : undefined;
    switch (label?.done) {
      case 'Read':
      case 'Read file':
        return 'read';
      case 'Listed':
      case 'Listed files':
        return 'list';
      case 'Searched for':
        return 'search-pattern';
      case 'Searched files':
        return 'search';
      case 'Found files':
        return label.target ? 'find-pattern' : 'find';
      case 'Searched the web':
      case 'Searched the web for':
        return 'web-search';
      case 'Fetched':
        return 'fetch';
      default:
        return undefined;
    }
  }

  // What count calls of one kind say together.
  private static words(kind: Exploration, count: number) {
    switch (kind) {
      case 'read':
        return `Read ${RunSummary.counted(count, 'file', 'files')}`;
      case 'list':
        return count === 1 ? 'Listed files' : `Listed files ${count} times`;
      case 'search-pattern':
        return `Searched for ${RunSummary.counted(count, 'pattern', 'patterns')}`;
      case 'search':
        return count === 1 ? 'Searched files' : `Searched files ${count} times`;
      case 'find-pattern':
        return `Found files matching ${RunSummary.counted(count, 'pattern', 'patterns')}`;
      case 'find':
        return count === 1 ? 'Found files' : `Found files ${count} times`;
      case 'web-search':
        return count === 1 ? 'Searched the web' : `Searched the web ${count} times`;
      case 'fetch':
        return `Fetched ${RunSummary.counted(count, 'page', 'pages')}`;
    }
  }

  private static counted(count: number, one: string, many: string) {
    return `${count} ${count === 1 ? one : many}`;
  }
}
