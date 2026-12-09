// The chat's subagents as its map draws them (see AgentMap): each under the subagent that
// started it, in the order the Claude Code extension for VS Code puts them in, as the
// user asked. The types come by their path rather than through @/, so the tests beside
// this file, which Node runs, can check them too.
import type { Subagent } from '../../lib/interfaces/Subagent.ts';
import type { AgentNode } from './lib/interfaces/AgentNode.ts';

export class AgentTree {
  // The map's tree of the chat's subagents (see Subagents.ofChat): those Claude started,
  // in order, each with those it started under it, in order. One whose parent isn't among
  // them goes with those Claude started.
  static of(subagents: Subagent[]): AgentNode[] {
    const nodes = [...subagents].sort(AgentTree.compare).map((subagent): AgentNode => ({ subagent, children: [] }));
    const byCall = new Map(nodes.map((node) => [node.subagent.call.id, node]));
    const roots: AgentNode[] = [];
    for (const node of nodes) {
      const parent = node.subagent.parent === null ? undefined : byCall.get(node.subagent.parent);
      if (parent && parent !== node) parent.children.push(node);
      else roots.push(node);
    }
    return roots;
  }

  // Which group a subagent comes in: those at work, then those that failed, then the rest.
  private static group(subagent: Subagent) {
    if (subagent.state === 'working') return 0;
    return subagent.state === 'failed' ? 1 : 2;
  }

  // The extension's order: those at work first, the first started first, and then those
  // that failed, and then the rest, in each the last to end first, and after them those
  // whose end isn't known, the last started first. Subagents saved before the app kept
  // their times stay in the order they started.
  private static compare(a: Subagent, b: Subagent) {
    const byGroup = AgentTree.group(a) - AgentTree.group(b);
    if (byGroup !== 0) return byGroup;
    const aStart = a.call.agent?.startedAt ?? 0;
    const bStart = b.call.agent?.startedAt ?? 0;
    if (AgentTree.group(a) === 0) return aStart - bStart;
    const aEnd = a.call.agent?.endedAt;
    const bEnd = b.call.agent?.endedAt;
    if (aEnd === undefined || bEnd === undefined) {
      if (aEnd !== bEnd) return aEnd === undefined ? 1 : -1;
      return bStart - aStart;
    }
    return bEnd - aEnd || bStart - aStart;
  }
}
