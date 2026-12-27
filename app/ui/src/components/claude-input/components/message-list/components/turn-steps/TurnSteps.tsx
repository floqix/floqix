import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { AgentStep } from '@/components/claude-input/components/agent-step/AgentStep';
import type { Asking } from '@/components/claude-input/components/message-list/lib/Asking';
import { AgentTurnItem } from '@/components/claude-input/components/message-list/lib/turn-items/agentTurnItem';
import { BackgroundCommandTurnItem } from '@/components/claude-input/components/message-list/lib/turn-items/backgroundCommandTurnItem';
import { QuestionTurnItem } from '@/components/claude-input/components/message-list/lib/turn-items/questionTurnItem';
import { RunTurnItem } from '@/components/claude-input/components/message-list/lib/turn-items/runTurnItem';
import { TextTurnItem } from '@/components/claude-input/components/message-list/lib/turn-items/textTurnItem';
import type { TurnItem } from '@/components/claude-input/components/message-list/lib/turn-items/turnItem';
import type { TextOrThinking } from '@/components/claude-input/components/message-list/lib/turn-items/turnItems';
import { WriteTurnItem } from '@/components/claude-input/components/message-list/lib/turn-items/writeTurnItem';
import type { ToolStep } from '@/lib/bridge';
import { QuestionStep } from '../question-step/QuestionStep';
import { BackgroundCommandStep } from './components/BackgroundCommandStep';
import { StepRun } from './components/step-run/StepRun';
import { WriteStep } from './components/WriteStep';

// A turn's steps as the conversation draws them (items; see TurnItems.of), 10px apart like
// the rest of the turn, or 8px in the fold. A file Claude changed is named by its path
// from the folder Claude works in (cwd), and text Claude wrote is drawn by renderText
// (see StepText). enter fades in a run as it forms, while Claude works, and a
// subagent's steps as they come. The step the live row names (liveRowStep, see
// LiveStep.useLiveStep) is left out until it moves up from there. A command in the
// background opens its card through onOpenCommand, given its step's ID. A call that asks
// you questions asks them while claude waits on your answer (asking, for the turn under
// way; see QuestionStep).
interface TurnStepsProps {
  items: TurnItem[];
  cwd?: string;
  enter: boolean;
  renderText: (step: TextOrThinking) => ReactNode;
  onOpenCommand?: (id: string) => void;
  liveRowStep?: ToolStep;
  asking?: Asking;
}

export function TurnSteps({ items, cwd, enter, renderText, onOpenCommand, liveRowStep, asking }: TurnStepsProps) {
  return items.map((item) => {
    if (item instanceof RunTurnItem) {
      const shown = item.steps.filter((step) => step !== liveRowStep);
      return shown.length > 0 && <StepRun key={item.key} steps={shown} enter={enter} />;
    }
    if (item instanceof WriteTurnItem) return item.step !== liveRowStep && <WriteStep key={item.key} step={item.step} cwd={cwd} />;
    if (item instanceof QuestionTurnItem) {
      const request = asking?.requests.find((each) => each.toolUseId === item.step.id);
      return <QuestionStep key={item.key} step={item.step} request={request} runId={asking?.runId} onAnswer={asking?.onAnswer} />;
    }
    if (item instanceof BackgroundCommandTurnItem) {
      const { id } = item.step;
      return item.step !== liveRowStep && <BackgroundCommandStep key={item.key} step={item.step} onOpen={onOpenCommand ? () => onOpenCommand(id) : undefined} />;
    }
    if (item instanceof AgentTurnItem) {
      return <AgentStep key={item.key} step={item.step} steps={item.steps} live={enter} renderText={renderText} />;
    }
    if (item instanceof TextTurnItem) return <Fragment key={item.key}>{renderText(item.step)}</Fragment>;
    return null;
  });
}
