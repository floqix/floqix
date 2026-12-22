import { Check } from '@mynaui/icons-react';
import { ChoiceList } from '@/pages/claude-question-review/components/choice-list/ChoiceList';
import type { AnswerSheet } from '@/pages/claude-question-review/lib/answerSheet';
import { QuestionButtons } from '@/pages/claude-question-review/lib/questionButtons';

// Claude's questions (sheet; see AnswerSheet), all at once, in the conversation where
// Claude asked them, as a white card: each question under its header, with its options
// to pick from (ChoiceList), a grey line between one question and the next. At its foot,
// how many have an answer, Skip, which tells Claude you'd rather not answer and stops it,
// and Send answers, once each has one.
//
// It stays where it is once the questions have ended, folded to what came of them: each
// header with your answer beside it; or that you answered in your own words, in the text
// box, or skipped them.
interface QuestionFormProps {
  sheet: AnswerSheet;
}

export function QuestionForm({ sheet }: QuestionFormProps) {
  const ended = sheet.ended();
  const count = sheet.questions.length;
  const answered = sheet.questions.filter((_question, index) => sheet.isAnswered(index)).length;

  if (ended) {
    return (
      <div className="rounded-2xl border bg-card px-4 py-3">
        <p className="flex items-center gap-1.5 text-small font-medium text-chat-muted">
          {ended === 'sent' && <Check size={12} stroke={2.5} aria-hidden="true" />}
          {ended === 'sent' && `Answered ${count} questions`}
          {ended === 'wrote' && 'Answered in your own words'}
          {ended === 'skipped' && `Skipped ${count} questions`}
        </p>
        {ended === 'sent' && (
          <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
            {sheet.questions.map((asked, index) => (
              <div key={asked.header} className="contents">
                <dt className="text-small font-medium text-chat-muted">{asked.header}</dt>
                <dd className="text-small text-foreground">{sheet.answerShownOf(index)}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    );
  }

  return (
    <div role="group" aria-label="Claude's questions" className="rounded-2xl border bg-card px-4 py-3.5">
      {sheet.questions.map((asked, index) => (
        <section key={asked.header} className={index > 0 ? 'mt-3.5 border-t border-divider pt-3.5' : ''}>
          <p className="text-small font-medium text-chat-muted">{asked.header}</p>
          <p className="mt-0.5 text-label break-words text-foreground">{asked.question}</p>
          {asked.multiSelect && <p className="mt-0.5 text-small-relaxed text-chat-muted">Pick as many as you like.</p>}
          <div className="-mx-3 mt-2">
            <ChoiceList sheet={sheet} question={index} />
          </div>
        </section>
      ))}
      <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5">
        <span className="mr-auto text-caption tabular-nums text-chat-muted">
          {answered} of {count} answered
        </span>
        <button type="button" onClick={() => sheet.skip()} className={QuestionButtons.SKIP}>
          Skip
        </button>
        <button type="button" disabled={!sheet.allAnswered()} onClick={() => sheet.send()} className={QuestionButtons.GO_ON}>
          Send answers
        </button>
      </div>
    </div>
  );
}
