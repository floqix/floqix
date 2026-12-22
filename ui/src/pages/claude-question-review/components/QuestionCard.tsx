import { useRef, type KeyboardEvent } from 'react';
import { Check } from '@mynaui/icons-react';
import { StopKeys } from '@/components/claude-input/stopKeys';
import { ChoiceList } from '@/pages/claude-question-review/components/choice-list/ChoiceList';
import type { AnswerSheet } from '@/pages/claude-question-review/lib/answerSheet';
import { QuestionButtons } from '@/pages/claude-question-review/lib/questionButtons';

// A question's chip, as Add a host's tabs, smaller: 24px tall, 12px medium text, grey and
// darkening as you point at it, until it's the one shown, which is white, with a 1px
// shadow under it and near-black text. One with an answer has a tick before its header.
const CHIP =
  'inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 text-small font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none';

// Claude's questions (sheet; see AnswerSheet), asked one at a time in a card, which one
// demo puts in the text box's place, as a permission request comes, and another in the
// conversation, where Claude asked them.
//
// Across its top, each question's header as a chip, the one shown picked and those with
// an answer ticked, and a click on one shows it; at the right, which it is, "1 of 3".
// Then the question, in near-black 14px, and its options to pick from (ChoiceList), the
// number keys picking them, with a preview beside them when they come with one. Under
// them, at the right, Skip, which tells Claude you'd rather not answer and stops it, as
// denying what it asks does, as Escape or Ctrl+C anywhere on the card do; and Next, or
// Send answers on the last question, which goes on once the question has an answer, as
// Enter does.
//
// Its look is a permission request's: the text box's own white box, its text 16px in from
// its sides and 14px from its top and bottom. In the app it would take the focus as it
// comes, as a permission request does; in the review, where every demo's card shows at
// once, it takes it only as you go from one question to the next.
interface QuestionCardProps {
  sheet: AnswerSheet;
}

export function QuestionCard({ sheet }: QuestionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shown = sheet.shown();
  const asked = sheet.questions[shown];
  const answered = sheet.isAnswered(shown);

  // Goes on to the next question, or sends the answers after the last (see
  // AnswerSheet.goOn). The focus goes to the card, as the row it was on goes with its
  // question, so the keys still reach it.
  function goOn() {
    sheet.goOn();
    cardRef.current?.focus({ preventScroll: true });
  }

  // A number key picks that option, the one after the last picking Other; Enter goes on,
  // as Next does; Escape or Ctrl+C skips. Enter on one of the card's buttons, such as Skip
  // or a question's chip, presses it instead; on a radio button or a checkbox, which turn
  // it down, as such buttons do, it goes on. While you type in Other's field, only Enter
  // and the stop keys count.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!asked) return;
    if (StopKeys.isStopKey(event)) {
      event.preventDefault();
      sheet.skip();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (event.key === 'Enter') {
      if (target?.closest('button:not([role="radio"]):not([role="checkbox"])')) return;
      event.preventDefault();
      goOn();
      return;
    }
    if (event.defaultPrevented || target instanceof HTMLInputElement) return;
    const number = Number(event.key);
    if (!Number.isInteger(number) || number < 1 || number > asked.options.length + 1) return;
    event.preventDefault();
    const option = asked.options[number - 1];
    if (option) sheet.pick(shown, option.label);
    else sheet.pickOther(shown);
  }

  if (!asked) return null;
  const count = sheet.questions.length;

  return (
    <div
      ref={cardRef}
      role="group"
      aria-label="Claude's questions"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="rounded-2xl border bg-card px-4 py-3.5 outline-none"
    >
      {count > 1 && (
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <div className="flex gap-0.5 rounded-lg bg-secondary p-0.5">
            {sheet.questions.map((each, index) => (
              <button
                key={each.header}
                type="button"
                aria-current={index === shown ? 'step' : undefined}
                onClick={() => sheet.show(index)}
                className={`${CHIP} ${
                  index === shown ? 'bg-card text-foreground shadow-elevation-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {sheet.isAnswered(index) && <Check size={12} stroke={2.5} aria-label="Answered" />}
                {each.header}
              </button>
            ))}
          </div>
          <span className="text-caption tabular-nums text-chat-muted">
            {shown + 1} of {count}
          </span>
        </div>
      )}
      <p className="text-label break-words text-foreground">{asked.question}</p>
      {asked.multiSelect && <p className="mt-0.5 text-small-relaxed text-chat-muted">Pick as many as you like.</p>}
      <div className="-mx-3 mt-2">
        <ChoiceList key={shown} sheet={sheet} question={shown} keys />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        <button type="button" onClick={() => sheet.skip()} className={QuestionButtons.SKIP}>
          Skip
          <kbd className={QuestionButtons.KEY}>Esc</kbd>
        </button>
        <button type="button" disabled={!answered} onClick={goOn} className={QuestionButtons.GO_ON}>
          {sheet.showsLast() ? 'Send answers' : 'Next'}
        </button>
      </div>
    </div>
  );
}
