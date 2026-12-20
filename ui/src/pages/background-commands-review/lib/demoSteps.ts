import type { AgentCall } from '@/components/claude-input/subagents';
import { Subagents } from '@/components/claude-input/subagents';
import type { Subagent } from '@/components/claude-input/lib/interfaces/Subagent';
import type { SubagentSummary } from '@/components/claude-input/lib/interfaces/SubagentSummary';
import type { ToolStep } from '@/lib/bridge';
import type { DemoCommand } from './interfaces/DemoCommand';
import type { DemoRun } from './interfaces/DemoRun';

// The demos' script (see BackgroundDemo) as the steps the chat keeps (see
// src/components/claude-input/claudeSteps.main.ts), for the demos to draw it with the
// chat's own parts: each command's step, as claude answers a command started in the
// background, and the subagent's call, with what claude says of it as it works.
export class DemoSteps {
  // What the subagent is doing, as claude says it, from the time it has worked.
  private static readonly ACTIVITIES: [number, string][] = [
    [0, 'Reading src/api/recipes.ts'],
    [5000, 'Running npm run lint:api'],
    [10_000, 'Comparing the routes with the tests'],
    [18_000, 'Writing its report'],
  ];

  // A command's step in the conversation: the call that started it in the background,
  // done at once, with claude's answer to it as its output.
  static commandStep(command: DemoCommand): ToolStep {
    return {
      id: `step-${command.id}`,
      type: 'tool',
      tool: 'Bash',
      kind: 'command',
      status: 'done',
      input: { command: command.command, description: command.description, run_in_background: true },
      output: `Command running in background with ID: b${command.id}7k2q. Output is being written to: /tmp/claude/pantry/tasks/b${command.id}7k2q.output`,
    };
  }

  // The call that started the subagent, as claude has said of it so far (run).
  static agentCall(run: DemoRun): AgentCall {
    const { agent, startedAt } = run;
    const activity = DemoSteps.ACTIVITIES.findLast(([at]) => at <= agent.workedMs)?.[1];
    return {
      id: 'step-agent',
      type: 'tool',
      tool: 'Agent',
      kind: 'agent',
      status: 'done',
      input: {
        description: agent.name,
        prompt: 'Read the handlers in src/api/recipes.ts and check each route against its tests. Run the API lint and report anything that fails.',
        subagent_type: 'general-purpose',
        run_in_background: true,
      },
      result: 'Async agent launched successfully.',
      agent: {
        taskId: 'a5f2c81d',
        type: 'general-purpose',
        model: 'Sonnet 5.5',
        background: true,
        startedAt,
        ...(agent.working ? { activity } : { endedAt: startedAt + agent.workedMs }),
        tokens: Math.round(1800 + agent.workedMs * 1.6),
        toolUses: Math.floor(agent.workedMs / 2500),
        state: agent.working ? 'working' : 'finished',
      },
    };
  }

  // The chat's subagents, for its agent map.
  static subagents(run: DemoRun): Subagent[] {
    const call = DemoSteps.agentCall(run);
    return [{ call, steps: [], parent: null, live: false, state: Subagents.agentState(call, false) }];
  }

  // How many subagents are at work, and their state as a whole, for the agents pill.
  static summary(run: DemoRun): SubagentSummary {
    return { working: run.agent.working ? 1 : 0, state: run.agent.working ? 'running' : 'idle' };
  }
}
