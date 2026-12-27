// Adapted from the reference design's words for a run of tool calls; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for Claude Code's own tools
// and the steps this app keeps (see
// src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts).
import { StepLabels } from '@/components/claude-input/components/message-list/lib/step-labels/stepLabels';
import type { ToolStep } from '@/lib/bridge';
import type { Exploration } from './exploration';
import { FetchExploration } from './fetchExploration';
import { FindExploration } from './findExploration';
import { ListExploration } from './listExploration';
import { PatternFindExploration } from './patternFindExploration';
import { PatternSearchExploration } from './patternSearchExploration';
import { ReadExploration } from './readExploration';
import { SearchExploration } from './searchExploration';
import { WebSearchExploration } from './webSearchExploration';

// How a run of tool calls sums itself up on its one line (see StepRun).
export class RunSummary {
  // A tool call that only looks at things: a read, a search, a fetch. A run made only of
  // these says "Explored".
  private static readonly EXPLORING_TOOLS = new Set(['Read', 'Grep', 'Glob', 'LS', 'WebSearch', 'WebFetch']);

  // One of each kind of exploration, so the calls of a kind are counted together.
  private static readonly READ = new ReadExploration();
  private static readonly LIST = new ListExploration();
  private static readonly PATTERN_SEARCH = new PatternSearchExploration();
  private static readonly SEARCH = new SearchExploration();
  private static readonly PATTERN_FIND = new PatternFindExploration();
  private static readonly FIND = new FindExploration();
  private static readonly WEB_SEARCH = new WebSearchExploration();
  private static readonly FETCH = new FetchExploration();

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
    return [...new Set(kinds)].map((kind) => kind.words(kinds.filter((each) => each === kind).length)).join(' · ');
  }

  // What a call looked at, or undefined for one that did something else.
  private static explorationOf(step: ToolStep) {
    const label = step.kind === 'tool' ? StepLabels.stepLabel(step) : undefined;
    switch (label?.done) {
      case 'Read':
      case 'Read file':
        return RunSummary.READ;
      case 'Listed':
      case 'Listed files':
        return RunSummary.LIST;
      case 'Searched for':
        return RunSummary.PATTERN_SEARCH;
      case 'Searched files':
        return RunSummary.SEARCH;
      case 'Found files':
        return label.target ? RunSummary.PATTERN_FIND : RunSummary.FIND;
      case 'Searched the web':
      case 'Searched the web for':
        return RunSummary.WEB_SEARCH;
      case 'Fetched':
        return RunSummary.FETCH;
      default:
        return undefined;
    }
  }
}
