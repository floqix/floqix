import { useState } from 'react';
import { ChevronRight } from '@mynaui/icons-react';
import { OptionLabel } from '@/components/claude-input/components/message-list/components/question-step/lib/optionLabel';
import { QuestionCall } from '@/components/claude-input/components/message-list/components/question-step/lib/questionCall';
import type { ToolStep } from '@/lib/bridge';

// What stays in the conversation once the questions Claude asked in a call (step) are
// over, drawn as a run of its tool calls is: a grey line, "Answered 3 questions", or
// "Skipped 3 questions" when you skipped them or stopped Claude, with a chevron that turns
// down as the line opens onto each question's header with your answer beside it, or "Not
// answered". When you answered in your own words, from the text box, it's a grey line that
// says so, with what you wrote under it as a message of yours, a grey bubble at the
// conversation's right.
interface AnsweredQuestionsProps {
  step: ToolStep;
}

export function AnsweredQuestions({ step }: AnsweredQuestionsProps) {
  const [open, setOpen] = useState(false);
  const questions = QuestionCall.questionsOf(step);
  const answered = QuestionCall.isAnswered(step);

  if (answered && step.reply !== undefined) {
    return (
      <div className="flex flex-col gap-2.5">
        <p className="py-0.5 text-small text-chat-muted">Answered in your own words</p>
        <div className="flex justify-end">
          <p className="max-w-[min(78%,560px)] rounded-[10px] bg-secondary px-3 py-2.5 text-reply whitespace-pre-wrap wrap-break-word text-foreground">
            {step.reply}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-fit cursor-pointer items-center gap-2 py-0.5 pr-1 text-left text-chat-muted outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="text-small">{QuestionCall.summaryOf(step)}</span>
        <ChevronRight
          size={12}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
        />
      </button>
      {open && (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
          {questions.map((asked) => {
            const answer = answered ? step.answers?.[asked.question] : undefined;
            return (
              <div key={asked.question} className="contents">
                <dt className="text-small font-medium text-chat-muted">{asked.header || asked.question}</dt>
                <dd className={`text-small break-words ${answer ? 'text-foreground' : 'text-chat-muted'}`}>
                  {answer ? OptionLabel.answerShown(answer) : 'Not answered'}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}
