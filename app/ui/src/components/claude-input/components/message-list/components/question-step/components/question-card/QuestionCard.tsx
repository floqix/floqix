import { useRef, useState, type KeyboardEvent } from 'react';
import { Check } from '@mynaui/icons-react';
import { StopKeys } from '@/components/claude-input/lib/stopKeys';
import type { AskedQuestion, PermissionAnswer, PermissionRequest, QuestionsAnswer, RequestAnswer, SendResult } from '@/lib/bridge';
import { ChoiceList } from './components/choice-list/ChoiceList';
import { AnswerSheet } from './lib/answerSheet';

// What the buttons share, as a permission prompt's (see PermissionButtons): 28px tall
// pills, 10px in at the sides, 12px text, a fill (--button-color) with a 1px edge 13%
// darker and the filled buttons' bevel. Pointing at one darkens the fill and its edge, and
// pressing it darkens them more; keyboard focus shows a 2px grey outline 2px out. While an
// answer is on its way, or before the question has one, they fade to half and take no
// clicks.
const BUTTON =
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-button-edge bg-button bg-clip-padding px-2.5 text-small font-normal whitespace-nowrap shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none hover:border-button-hover-edge hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-pressed:border-button-active-edge data-pressed:bg-button-active data-pressed:transition-[color,box-shadow,opacity] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none';

// Skip: the grey of a permission prompt's Deny, with black text.
const SKIP = `${BUTTON} [--button-color:var(--color-secondary)] text-on-light`;

// Next and Send answers: the accent blue of Allow once, with white text.
const GO_ON = `${BUTTON} [--button-color:var(--color-accent-blue)] text-on-dark`;

// A question's chip, as Add a host's tabs, smaller: 24px tall, 12px medium text, grey and
// darkening as you point at it, until it's the one shown, which is white, with a 1px
// shadow under it and near-black text. One with an answer has a tick before its header.
const CHIP =
  'inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 text-small font-medium outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none';

interface QuestionCardProps {
  runId: string;
  request: PermissionRequest;
  questions: AskedQuestion[];
  onAnswer: (answer: RequestAnswer) => Promise<SendResult>;
}

// The questions Claude asks you (questions, of request, in the run with the ID runId), in
// a card in the conversation where Claude asked them, one at a time, as the user picked
// in a design review. The text box stays as it is under the conversation, and what you
// send from it answers them in your own words (see ClaudeInput).
//
// Across its top, when there's more than one, each question's header as a chip, the one
// shown picked and those with an answer ticked, and a click on one shows it; at the
// right, which it is, "1 of 3". Then the question, in near-black 14px, "Pick as many as
// you like." under it where you may pick more than one, and its options to pick from
// (ChoiceList), with a preview beside them, or under them in a narrow card, when they come
// with one. Under them, at the right, Skip, which tells Claude you'd rather not answer and
// stops it, as Deny does on a permission prompt; and Next, or Send answers on the last
// question, once the question has an answer.
//
// Once you've clicked into it, a number key picks that option, the one after the last
// picking Other, Enter goes on, as Next does, and Escape or Ctrl+C skips. Your answers go
// to onAnswer, and Skip as a denial, and the card goes once claude has them, or once they
// wait for the session's turn to run (see giveAnswer in ClaudeInput.tsx); if they can't go, as
// when claude no longer waits on them, onAnswer resolves with the reason, which shows in
// red over the buttons.
//
// Its look is a permission prompt's: the text box's own white box, its text 16px in from
// its sides and 14px from its top and bottom.
export function QuestionCard({ runId, request, questions, onAnswer }: QuestionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheet = AnswerSheet.useAnswerSheet(questions);
  // Whether an answer is on its way, and why the last one couldn't go.
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const shown = sheet.shown();
  const asked = questions[shown];
  const answered = sheet.isAnswered(shown);

  // Your answer: a denial when you skip the questions, or else your answers to them.
  function answerOf(skip: boolean): RequestAnswer {
    const ids = { runId, requestId: request.id };
    if (skip) {
      const denial: PermissionAnswer = { ...ids, decision: 'deny' };
      return denial;
    }
    const given: QuestionsAnswer = { ...ids, answers: sheet.answers() };
    return given;
  }

  // Hands on your answers, or skips the questions (skip), and keeps the card busy until it
  // goes (see above).
  async function answer(skip: boolean) {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    const result = await onAnswer(answerOf(skip));
    if (result.error) {
      setError(result.error);
      setBusy(false);
    }
  }

  // Goes on to the next question once the one shown has an answer, or sends the answers
  // after the last. The focus goes to the card, as the row it was on goes with its
  // question, so the keys still reach it.
  function goOn() {
    if (!answered || busy) return;
    if (sheet.showsLast()) {
      void answer(false);
      return;
    }
    sheet.showNext();
    cardRef.current?.focus({ preventScroll: true });
  }

  // A number key picks that option, the one after the last picking Other; Enter goes on,
  // as Next does; Escape or Ctrl+C skips, and is the card's alone, so the chat doesn't
  // also stop Claude with it. Enter on one of the card's buttons, such as Skip or a
  // question's chip, presses it instead; on a radio button or a checkbox, which turn it
  // down, as such buttons do, it goes on. While you type in Other's field, only Enter and
  // the stop keys count.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!asked) return;
    if (StopKeys.isStopKey(event.nativeEvent)) {
      event.preventDefault();
      void answer(true);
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

  return (
    <div
      ref={cardRef}
      role="group"
      aria-label="Questions from Claude"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="rounded-2xl border bg-card px-4 py-3.5 outline-none"
    >
      {questions.length > 1 && (
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap gap-0.5 rounded-lg bg-secondary p-0.5">
            {questions.map((each, index) => (
              <button
                key={each.question}
                type="button"
                aria-current={index === shown ? 'step' : undefined}
                onClick={() => sheet.show(index)}
                className={`${CHIP} ${index === shown ? 'bg-card text-foreground shadow-elevation-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {sheet.isAnswered(index) && <Check size={12} stroke={2.5} aria-label="Answered" />}
                {each.header || `Question ${index + 1}`}
              </button>
            ))}
          </div>
          <span className="shrink-0 text-caption tabular-nums text-chat-muted">
            {shown + 1} of {questions.length}
          </span>
        </div>
      )}
      <p className="text-label break-words text-foreground">{asked.question}</p>
      {asked.multiSelect && <p className="mt-0.5 text-small-relaxed text-chat-muted">Pick as many as you like.</p>}
      <div className="-mx-3 mt-2">
        <ChoiceList key={shown} sheet={sheet} question={shown} />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-small text-destructive">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        <button type="button" disabled={busy} onClick={() => void answer(true)} className={SKIP}>
          Skip
          <kbd className="rounded-full bg-key-hint px-1.5 font-sans text-caption text-chat-muted">Esc</kbd>
        </button>
        <button type="button" disabled={busy || !answered} onClick={goOn} className={GO_ON}>
          {sheet.showsLast() ? 'Send answers' : 'Next'}
        </button>
      </div>
    </div>
  );
}
