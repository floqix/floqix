import { useState } from 'react';
import { ChevronRight } from '@mynaui/icons-react';
import type { AnswerSheet } from '@/pages/claude-question-review/lib/answerSheet';

// What stays in the conversation once Claude's questions in sheet (see AnswerSheet) have
// ended, drawn as a run of Claude's tool calls is: a grey line, "Answered 3 questions",
// or "Skipped 3 questions", with a chevron, that opens onto each question's header with
// your answer beside it; or, when you answered in your own words in the text box, a grey
// line that says so, as your message follows it.
interface AnsweredRowProps {
  sheet: AnswerSheet;
}

export function AnsweredRow({ sheet }: AnsweredRowProps) {
  const [open, setOpen] = useState(false);
  const count = sheet.questions.length;
  const skipped = sheet.ended() === 'skipped';
  const summary = `${skipped ? 'Skipped' : 'Answered'} ${count} ${count === 1 ? 'question' : 'questions'}`;

  if (sheet.ended() === 'wrote') return <p className="py-0.5 text-small text-chat-muted">Answered in your own words</p>;

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-fit cursor-pointer items-center gap-2 py-0.5 pr-1 text-left text-chat-muted outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="text-small">{summary}</span>
        <ChevronRight
          size={12}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
        />
      </button>
      {open && (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 pl-0.5">
          {sheet.questions.map((asked, index) => (
            <div key={asked.header} className="contents">
              <dt className="text-small font-medium text-chat-muted">{asked.header}</dt>
              <dd className="text-small text-foreground">{skipped ? 'Not answered' : sheet.answerShownOf(index)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
