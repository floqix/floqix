import type { TextStep, ThinkingStep as ThinkingStepData } from '@/lib/bridge';
import { ReplyMarkdown } from '../message-list/components/reply-markdown/ReplyMarkdown';
import { ThinkingStep } from './components/thinking-step/ThinkingStep';

// Text Claude wrote between its steps, or a summary of its thinking (step), drawn as a
// reply is, with its links to files from the folder Claude works in (cwd), the thinking
// in its frame. A subagent's are drawn the same way (see AgentStep), in the
// conversation and in the chat's map of its subagents (see AgentMap).
interface StepTextProps {
  step: TextStep | ThinkingStepData;
  cwd: string | undefined;
}

export function StepText({ step, cwd }: StepTextProps) {
  if (step.type === 'thinking') {
    return (
      <ThinkingStep>
        <ReplyMarkdown text={step.text} cwd={cwd} tone="thinking" />
      </ThinkingStep>
    );
  }
  return <ReplyMarkdown text={step.text} cwd={cwd} />;
}
