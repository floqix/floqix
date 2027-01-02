import type { WrittenStep } from '@/lib/bridge';
import { ReplyMarkdown } from '@/components/reply-markdown/ReplyMarkdown';
import { ThinkingTone } from '@/components/reply-markdown/lib/thinkingTone';
import { ThinkingStep } from './components/thinking-step/ThinkingStep';

// The tone of a summary of Claude's thinking.
const THINKING = new ThinkingTone();

// Text Claude wrote between its steps, or a summary of its thinking (step), drawn as a
// reply is, with its links to files from the folder Claude works in (cwd), the thinking
// in its frame. A subagent's are drawn the same way (see AgentStep), in the
// conversation and in the chat's map of its subagents (see AgentMap). In the conversation, a
// click on an image opens it large, through onOpenImage (see ReplyMarkdown).
interface StepTextProps {
  step: WrittenStep;
  cwd?: string;
  onOpenImage?: (name: string, url: string) => void;
}

export function StepText({ step, cwd, onOpenImage }: StepTextProps) {
  if (step.type === 'thinking') {
    return (
      <ThinkingStep>
        <ReplyMarkdown text={step.text} cwd={cwd} tone={THINKING} onOpenImage={onOpenImage} />
      </ThinkingStep>
    );
  }
  return <ReplyMarkdown text={step.text} cwd={cwd} onOpenImage={onOpenImage} />;
}
