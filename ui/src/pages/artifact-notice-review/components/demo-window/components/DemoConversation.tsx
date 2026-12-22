import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { WorkedFor } from '@/components/claude-input/components/message-list/components/WorkedFor';
import { WriteStep } from '@/components/claude-input/components/message-list/components/WriteStep';
import { StepRow } from '@/components/claude-input/components/message-list/components/step-run/components/step-row/StepRow';
import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import { StepLabels } from '@/components/claude-input/components/message-list/stepLabels';
import type { ReportedArtifact, ToolStep } from '@/lib/bridge';
import type { DemoChat } from '../../../lib/demoChat';
import { DemoStory } from '../../../lib/demoStory';

// The demo chat's conversation, drawn with the conversation's own rows: your message,
// then while Claude works, each step it has taken (StepRow, and WriteStep for a file it
// changed) and the thinking row, which names the step under way (ThinkingRow); once it
// has answered, "Worked for", which folds the steps away (WorkedFor), the files it
// changed, which stay in view under it, and the reply. Its end stays in view, as the
// conversation follows what comes in, and what's above it goes out of sight at the top.
//
// A step that reports a commit or pull request shows as the app shows it today, a tool
// it doesn't know, report_artifact from floqix, which folds away; or, when the demo
// gives one, as its own line (reportLine), which then stays in view, as a changed file
// does.
interface DemoConversationProps {
  chat: DemoChat;
  reportLine?: (artifact: ReportedArtifact) => ReactNode;
}

export function DemoConversation({ chat, reportLine }: DemoConversationProps) {
  const steps = chat.steps();
  const done = steps.filter((step) => step.status !== 'running');
  const running = steps.find((step) => step.status === 'running');

  function stays(step: ToolStep) {
    return step.kind === 'write' || (reportLine !== undefined && chat.reportedBy(step.id) !== undefined);
  }

  function row(step: ToolStep) {
    const reported = chat.reportedBy(step.id);
    if (reported && reportLine) return <Fragment key={step.id}>{reportLine(reported)}</Fragment>;
    if (step.kind === 'write') return <WriteStep key={step.id} step={step} />;
    return <StepRow key={step.id} step={step} />;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-3 px-6 pt-12 pb-4">
        <p className="max-w-[85%] self-end rounded-2xl bg-secondary px-3.5 py-2 text-reply">{DemoStory.MESSAGE}</p>
        {chat.isWorking() ? (
          <div className="flex flex-col gap-1">
            {done.map(row)}
            <ThinkingRow
              startedAt={chat.startedAt()}
              stepText={running ? StepLabels.liveStepText(running, undefined) : undefined}
              wraps={running?.kind === 'write'}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            <WorkedFor durationMs={DemoStory.WORKED_MS}>{steps.filter((step) => !stays(step)).map(row)}</WorkedFor>
            {steps.filter(stays).map(row)}
            <p className="pt-2 text-reply">{DemoStory.REPLY}</p>
          </div>
        )}
      </div>
    </div>
  );
}
