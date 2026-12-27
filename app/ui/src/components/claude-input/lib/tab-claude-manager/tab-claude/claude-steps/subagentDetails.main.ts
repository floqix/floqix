// Runs in the main process (see the top of main.ts): the details of an agent call's
// subagent (see AgentDetails) as its call starts and ends. ClaudeSteps keeps them as
// claude says how the subagent works.
import type { AgentDetails, ToolStep } from '../../../../../../lib/bridge.ts';
import { ModelName } from '../../../modelName.main.ts';
import type { ToolUseResult } from '../../../../../../lib/claude-client/interfaces/ToolUseResult.main.ts';
import { StepPayloads } from '../../stepPayloads.main.ts';
import type { ToolInput } from '../../../../../../lib/interfaces/ToolInput.ts';

export class SubagentDetails {
  // What an agent call says of its subagent as it starts (input: what Claude called it
  // with): its type and model, when Claude names them, and whether it runs in the
  // background. claude says the rest as the subagent works (see readTask).
  static atStart(input: ToolInput = {}): AgentDetails {
    const type = StepPayloads.textField(input.subagent_type);
    const model = StepPayloads.textField(input.model);
    return {
      startedAt: Date.now(),
      ...(type && { type }),
      ...(model && { model: ModelName.of(model) }),
      background: input.run_in_background === true,
    };
  }

  // The details of an agent call's subagent (call.agent) once the call's result comes,
  // with what claude reports beside it (details): its tokens and tool calls in all, and,
  // for a subagent that worked in the foreground, its end, as the call's. A subagent in
  // the background works on after its call, which only started it.
  static atEnd(call: ToolStep, background: boolean, details?: ToolUseResult): AgentDetails | undefined {
    if (!call.agent) return undefined;
    const agent = { ...call.agent };
    if (typeof details?.totalTokens === 'number') agent.tokens = details.totalTokens;
    if (typeof details?.totalToolUseCount === 'number') agent.toolUses = details.totalToolUseCount;
    if (!background && agent.state !== 'stopped') {
      agent.endedAt ??= Date.now();
      agent.state = call.status === 'done' ? 'finished' : 'failed';
      delete agent.activity;
    }
    return agent;
  }
}
